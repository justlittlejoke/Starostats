"""Students router."""
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from database import get_db
from auth.dependencies import get_current_user, require_role
import models
import schemas

router = APIRouter(prefix="/students", tags=["Students"])


def _enrich(student: models.Student) -> schemas.StudentOut:
    return schemas.StudentOut(
        id=student.id,
        full_name=student.full_name,
        group_id=student.group_id,
        group_name=student.group.name if student.group else None,
    )


@router.get("", response_model=list[schemas.StudentOut])
def list_students(
    group_id: int | None = None,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user),
):
    query = db.query(models.Student)

    if current_user.role == models.UserRole.superadmin:
        if group_id:
            query = query.filter(models.Student.group_id == group_id)
    elif current_user.role == models.UserRole.starosta:
        assigned = [a.group_id for a in current_user.group_assignments]
        if group_id and group_id in assigned:
            query = query.filter(models.Student.group_id == group_id)
        elif group_id:
            raise HTTPException(status_code=403, detail="Нет доступа к этой группе")
        else:
            query = query.filter(models.Student.group_id.in_(assigned))
    else:
        raise HTTPException(status_code=403, detail="Нет доступа")

    return [_enrich(s) for s in query.all()]


@router.get("/me", response_model=schemas.StudentOut)
def my_profile(
    db: Session = Depends(get_db),
    current_user: models.User = Depends(require_role("student")),
):
    """Returns the student profile linked to the logged-in student user."""
    student = db.query(models.Student).filter(
        models.Student.user_id == current_user.id
    ).first()
    if not student:
        raise HTTPException(status_code=404, detail="Профиль студента не найден")
    return _enrich(student)


@router.post("", response_model=schemas.StudentOut, status_code=status.HTTP_201_CREATED)
def create_student(
    body: schemas.StudentCreate,
    db: Session = Depends(get_db),
    _: models.User = Depends(require_role("superadmin")),
):
    group = db.query(models.Group).filter(models.Group.id == body.group_id).first()
    if not group:
        raise HTTPException(status_code=404, detail="Группа не найдена")
    student = models.Student(
        full_name=body.full_name,
        group_id=body.group_id,
        user_id=body.user_id,
    )
    db.add(student)
    db.commit()
    db.refresh(student)
    return _enrich(student)


@router.delete("/{student_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_student(
    student_id: int,
    db: Session = Depends(get_db),
    _: models.User = Depends(require_role("superadmin")),
):
    student = db.query(models.Student).filter(models.Student.id == student_id).first()
    if not student:
        raise HTTPException(status_code=404, detail="Студент не найден")
    db.delete(student)
    db.commit()
