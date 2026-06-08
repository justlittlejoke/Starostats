"""Subjects router."""
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from database import get_db
from auth.dependencies import get_current_user, require_role
import models
import schemas

router = APIRouter(prefix="/subjects", tags=["Subjects"])


@router.get("", response_model=list[schemas.SubjectOut])
def list_subjects(
    db: Session = Depends(get_db),
    _: models.User = Depends(get_current_user),
):
    return db.query(models.Subject).all()


@router.post("", response_model=schemas.SubjectOut, status_code=status.HTTP_201_CREATED)
def create_subject(
    body: schemas.SubjectCreate,
    db: Session = Depends(get_db),
    _: models.User = Depends(require_role("superadmin")),
):
    if db.query(models.Subject).filter(models.Subject.name == body.name).first():
        raise HTTPException(status_code=400, detail="Предмет уже существует")
    subject = models.Subject(name=body.name)
    db.add(subject)
    db.commit()
    db.refresh(subject)
    return subject


@router.delete("/{subject_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_subject(
    subject_id: int,
    db: Session = Depends(get_db),
    _: models.User = Depends(require_role("superadmin")),
):
    subject = db.query(models.Subject).filter(models.Subject.id == subject_id).first()
    if not subject:
        raise HTTPException(status_code=404, detail="Предмет не найден")
    db.delete(subject)
    db.commit()
