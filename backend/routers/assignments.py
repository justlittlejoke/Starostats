"""Assignments router: map starostas to groups."""
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from database import get_db
from auth.dependencies import require_role
import models
import schemas

router = APIRouter(prefix="/assignments", tags=["Assignments"])


@router.get("", response_model=list[schemas.AssignmentOut])
def list_assignments(
    db: Session = Depends(get_db),
    _: models.User = Depends(require_role("superadmin")),
):
    items = db.query(models.UserGroupAssignment).all()
    return [
        schemas.AssignmentOut(
            user_id=a.user_id,
            username=a.user.username if a.user else None,
            group_id=a.group_id,
            group_name=a.group.name if a.group else None,
        )
        for a in items
    ]


@router.post("", response_model=schemas.AssignmentOut, status_code=status.HTTP_201_CREATED)
def create_assignment(
    body: schemas.AssignmentCreate,
    db: Session = Depends(get_db),
    _: models.User = Depends(require_role("superadmin")),
):
    user = db.query(models.User).filter(models.User.id == body.user_id).first()
    group = db.query(models.Group).filter(models.Group.id == body.group_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="Пользователь не найден")
    if not group:
        raise HTTPException(status_code=404, detail="Группа не найдена")

    existing = db.query(models.UserGroupAssignment).filter(
        models.UserGroupAssignment.user_id == body.user_id,
        models.UserGroupAssignment.group_id == body.group_id,
    ).first()
    if existing:
        raise HTTPException(status_code=400, detail="Назначение уже существует")

    assignment = models.UserGroupAssignment(user_id=body.user_id, group_id=body.group_id)
    db.add(assignment)
    db.commit()

    return schemas.AssignmentOut(
        user_id=body.user_id,
        username=user.username,
        group_id=body.group_id,
        group_name=group.name,
    )


@router.delete("", status_code=status.HTTP_204_NO_CONTENT)
def delete_assignment(
    user_id: int,
    group_id: int,
    db: Session = Depends(get_db),
    _: models.User = Depends(require_role("superadmin")),
):
    assignment = db.query(models.UserGroupAssignment).filter(
        models.UserGroupAssignment.user_id == user_id,
        models.UserGroupAssignment.group_id == group_id,
    ).first()
    if not assignment:
        raise HTTPException(status_code=404, detail="Назначение не найдено")
    db.delete(assignment)
    db.commit()
