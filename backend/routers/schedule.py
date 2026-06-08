"""Schedule router."""
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from database import get_db
from auth.dependencies import get_current_user, require_role
import models
import schemas

router = APIRouter(prefix="/schedule", tags=["Schedule"])

DAY_NAMES = ["Понедельник", "Вторник", "Среда", "Четверг", "Пятница", "Суббота", "Воскресенье"]


def _enrich(item: models.ScheduleItem) -> schemas.ScheduleOut:
    return schemas.ScheduleOut(
        id=item.id,
        group_id=item.group_id,
        group_name=item.group.name if item.group else None,
        subject_id=item.subject_id,
        subject_name=item.subject.name if item.subject else None,
        day_of_week=item.day_of_week,
        class_number=item.class_number,
    )


@router.get("", response_model=list[schemas.ScheduleOut])
def list_schedule(
    group_id: int | None = None,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user),
):
    query = db.query(models.ScheduleItem)
    if group_id:
        query = query.filter(models.ScheduleItem.group_id == group_id)
    elif current_user.role == models.UserRole.starosta:
        assigned = [a.group_id for a in current_user.group_assignments]
        query = query.filter(models.ScheduleItem.group_id.in_(assigned))
    return [_enrich(item) for item in query.all()]


@router.post("", response_model=schemas.ScheduleOut, status_code=status.HTTP_201_CREATED)
def create_schedule_item(
    body: schemas.ScheduleCreate,
    db: Session = Depends(get_db),
    _: models.User = Depends(require_role("superadmin")),
):
    group = db.query(models.Group).filter(models.Group.id == body.group_id).first()
    subject = db.query(models.Subject).filter(models.Subject.id == body.subject_id).first()
    if not group:
        raise HTTPException(status_code=404, detail="Группа не найдена")
    if not subject:
        raise HTTPException(status_code=404, detail="Предмет не найден")

    item = models.ScheduleItem(
        group_id=body.group_id,
        subject_id=body.subject_id,
        day_of_week=body.day_of_week,
        class_number=body.class_number,
    )
    db.add(item)
    db.commit()
    db.refresh(item)
    return _enrich(item)


@router.delete("/{item_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_schedule_item(
    item_id: int,
    db: Session = Depends(get_db),
    _: models.User = Depends(require_role("superadmin")),
):
    item = db.query(models.ScheduleItem).filter(models.ScheduleItem.id == item_id).first()
    if not item:
        raise HTTPException(status_code=404, detail="Запись расписания не найдена")
    db.delete(item)
    db.commit()
