"""Groups router."""
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from database import get_db
from auth.dependencies import get_current_user, require_role
import models
import schemas

router = APIRouter(prefix="/groups", tags=["Groups"])


@router.get("", response_model=list[schemas.GroupOut])
def list_groups(
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user),
):
    """
    Superadmin sees all groups.
    Starosta sees only their assigned groups.
    """
    if current_user.role == models.UserRole.superadmin:
        return db.query(models.Group).all()

    assigned_ids = [a.group_id for a in current_user.group_assignments]
    return db.query(models.Group).filter(models.Group.id.in_(assigned_ids)).all()


@router.post("", response_model=schemas.GroupOut, status_code=status.HTTP_201_CREATED)
def create_group(
    body: schemas.GroupCreate,
    db: Session = Depends(get_db),
    _: models.User = Depends(require_role("superadmin")),
):
    if db.query(models.Group).filter(models.Group.name == body.name).first():
        raise HTTPException(status_code=400, detail="Группа с таким именем уже существует")
    group = models.Group(name=body.name)
    db.add(group)
    db.commit()
    db.refresh(group)
    return group


@router.delete("/{group_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_group(
    group_id: int,
    db: Session = Depends(get_db),
    _: models.User = Depends(require_role("superadmin")),
):
    group = db.query(models.Group).filter(models.Group.id == group_id).first()
    if not group:
        raise HTTPException(status_code=404, detail="Группа не найдена")
    db.delete(group)
    db.commit()
