"""Attendance router: mark, query, statistics, and export."""
from datetime import date, timedelta
from io import BytesIO
from collections import defaultdict

from fastapi import APIRouter, Depends, HTTPException, Query, status
from fastapi.responses import StreamingResponse
from sqlalchemy.orm import Session
from sqlalchemy import and_
import openpyxl

from database import get_db
from auth.dependencies import get_current_user, require_role
import models
import schemas

router = APIRouter(prefix="/attendance", tags=["Attendance"])

DAY_NAMES_RU = ["Понедельник", "Вторник", "Среда", "Четверг", "Пятница", "Суббота", "Воскресенье"]


def _enrich_record(rec: models.Attendance) -> schemas.AttendanceOut:
    return schemas.AttendanceOut(
        id=rec.id,
        student_id=rec.student_id,
        student_name=rec.student.full_name if rec.student else None,
        subject_id=rec.subject_id,
        subject_name=rec.subject.name if rec.subject else None,
        date=rec.date,
        status=rec.status,
        reason=rec.reason,
    )


# ── Mark / upsert attendance ─────────────────────────────────────────────────

@router.post("", response_model=schemas.AttendanceOut, status_code=status.HTTP_201_CREATED)
def mark_attendance(
    body: schemas.AttendanceMarkRequest,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(require_role("starosta", "superadmin")),
):
    """Create or update an attendance record (upsert by student+subject+date)."""
    student = db.query(models.Student).filter(models.Student.id == body.student_id).first()
    if not student:
        raise HTTPException(status_code=404, detail="Студент не найден")

    # Starosta can only mark for their own groups
    if current_user.role == models.UserRole.starosta:
        assigned = [a.group_id for a in current_user.group_assignments]
        if student.group_id not in assigned:
            raise HTTPException(status_code=403, detail="Нет доступа к этой группе")

    existing = db.query(models.Attendance).filter(
        and_(
            models.Attendance.student_id == body.student_id,
            models.Attendance.subject_id == body.subject_id,
            models.Attendance.date == body.date,
        )
    ).first()

    if existing:
        existing.status = body.status
        existing.reason = body.reason
        existing.marked_by = current_user.id
        db.commit()
        db.refresh(existing)
        return _enrich_record(existing)

    record = models.Attendance(
        student_id=body.student_id,
        subject_id=body.subject_id,
        date=body.date,
        status=body.status,
        reason=body.reason,
        marked_by=current_user.id,
    )
    db.add(record)
    db.commit()
    db.refresh(record)
    return _enrich_record(record)


# ── List attendance for a group/date ─────────────────────────────────────────

@router.get("", response_model=list[schemas.AttendanceOut])
def list_attendance(
    group_id: int | None = None,
    subject_id: int | None = None,
    attendance_date: date | None = Query(default=None, alias="date"),
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user),
):
    """Returns attendance records for a group/date/subject, respecting role access."""
    query = db.query(models.Attendance)

    if group_id:
        query = query.join(models.Student).filter(models.Student.group_id == group_id)
    if subject_id:
        query = query.filter(models.Attendance.subject_id == subject_id)
    if attendance_date:
        query = query.filter(models.Attendance.date == attendance_date)

    # Starosta can only see their groups
    if current_user.role == models.UserRole.starosta:
        assigned = [a.group_id for a in current_user.group_assignments]
        query = query.join(models.Student, isouter=True).filter(
            models.Student.group_id.in_(assigned)
        )

    return [_enrich_record(r) for r in query.all()]


# ── My attendance (for student role) ─────────────────────────────────────────

@router.get("/my", response_model=list[schemas.AttendanceOut])
def my_attendance(
    date_from: date | None = None,
    date_to: date | None = None,
    subject_id: int | None = None,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(require_role("student")),
):
    student = db.query(models.Student).filter(
        models.Student.user_id == current_user.id
    ).first()
    if not student:
        raise HTTPException(status_code=404, detail="Профиль студента не найден")

    query = db.query(models.Attendance).filter(
        models.Attendance.student_id == student.id
    )
    if date_from:
        query = query.filter(models.Attendance.date >= date_from)
    if date_to:
        query = query.filter(models.Attendance.date <= date_to)
    if subject_id:
        query = query.filter(models.Attendance.subject_id == subject_id)

    return [_enrich_record(r) for r in query.order_by(models.Attendance.date.desc()).all()]


# ── Statistics ────────────────────────────────────────────────────────────────

@router.get("/statistics", response_model=schemas.AttendanceStats)
def attendance_statistics(
    group_id: int,
    date_from: date | None = None,
    date_to: date | None = None,
    subject_id: int | None = None,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(require_role("starosta", "superadmin")),
):
    if date_from is None:
        date_from = date.today() - timedelta(days=30)
    if date_to is None:
        date_to = date.today()

    students = db.query(models.Student).filter(models.Student.group_id == group_id).all()
    student_ids = [s.id for s in students]

    query = db.query(models.Attendance).filter(
        models.Attendance.student_id.in_(student_ids),
        models.Attendance.date >= date_from,
        models.Attendance.date <= date_to,
    )
    if subject_id:
        query = query.filter(models.Attendance.subject_id == subject_id)

    records = query.all()

    # Aggregate by date
    by_date_map: dict[date, dict] = defaultdict(lambda: {
        "present": 0, "sick": 0, "excused": 0, "absent": 0
    })
    for r in records:
        by_date_map[r.date][r.status.value] += 1

    by_date = [
        schemas.AttendanceStatEntry(
            date=d,
            day_name=DAY_NAMES_RU[d.weekday()],
            present=counts["present"],
            sick=counts["sick"],
            excused=counts["excused"],
            absent=counts["absent"],
            total=sum(counts.values()),
        )
        for d, counts in sorted(by_date_map.items())
    ]

    total = len(records)
    present_count = sum(1 for r in records if r.status == models.AttendanceStatus.present)
    rate = round(present_count / total * 100, 1) if total else 0.0

    status_breakdown = {
        "present": sum(1 for r in records if r.status == models.AttendanceStatus.present),
        "sick": sum(1 for r in records if r.status == models.AttendanceStatus.sick),
        "excused": sum(1 for r in records if r.status == models.AttendanceStatus.excused),
        "absent": sum(1 for r in records if r.status == models.AttendanceStatus.absent),
    }

    return schemas.AttendanceStats(
        attendance_rate=rate,
        total_classes=total,
        attended_classes=present_count,
        status_breakdown=status_breakdown,
        by_date=by_date,
    )


# ── Export to Excel ───────────────────────────────────────────────────────────

@router.get("/export/excel")
def export_excel(
    group_id: int,
    date_from: date | None = None,
    date_to: date | None = None,
    subject_id: int | None = None,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(require_role("starosta", "superadmin")),
):
    """Download attendance data as an .xlsx file."""
    if date_from is None:
        date_from = date.today() - timedelta(days=30)
    if date_to is None:
        date_to = date.today()

    group = db.query(models.Group).filter(models.Group.id == group_id).first()
    if not group:
        raise HTTPException(status_code=404, detail="Группа не найдена")

    students = db.query(models.Student).filter(models.Student.group_id == group_id).all()
    student_ids = [s.id for s in students]

    query = db.query(models.Attendance).filter(
        models.Attendance.student_id.in_(student_ids),
        models.Attendance.date >= date_from,
        models.Attendance.date <= date_to,
    )
    if subject_id:
        query = query.filter(models.Attendance.subject_id == subject_id)

    records = query.order_by(models.Attendance.date, models.Attendance.student_id).all()

    wb = openpyxl.Workbook()
    ws = wb.active
    ws.title = "Посещаемость"

    headers = ["ФИО", "Группа", "Предмет", "Дата", "День недели", "Статус", "Причина"]
    ws.append(headers)

    status_map = {
        "present": "Присутствовал",
        "sick": "Болел",
        "excused": "По уважительной",
        "absent": "Прогул",
    }

    for r in records:
        ws.append([
            r.student.full_name if r.student else "",
            r.student.group.name if r.student and r.student.group else "",
            r.subject.name if r.subject else "",
            r.date.strftime("%d.%m.%Y"),
            DAY_NAMES_RU[r.date.weekday()],
            status_map.get(r.status.value, r.status.value),
            r.reason or "",
        ])

    buffer = BytesIO()
    wb.save(buffer)
    buffer.seek(0)

    filename = f"attendance_{group.name}_{date_from}_{date_to}.xlsx"
    return StreamingResponse(
        buffer,
        media_type="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        headers={"Content-Disposition": f"attachment; filename={filename}"},
    )


# ── Export to CSV ─────────────────────────────────────────────────────────────

@router.get("/export/csv")
def export_csv(
    group_id: int,
    date_from: date | None = None,
    date_to: date | None = None,
    subject_id: int | None = None,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(require_role("starosta", "superadmin")),
):
    """Download attendance data as a UTF-8 CSV file."""
    import csv
    import io

    if date_from is None:
        date_from = date.today() - timedelta(days=30)
    if date_to is None:
        date_to = date.today()

    group = db.query(models.Group).filter(models.Group.id == group_id).first()
    if not group:
        raise HTTPException(status_code=404, detail="Группа не найдена")

    students = db.query(models.Student).filter(models.Student.group_id == group_id).all()
    student_ids = [s.id for s in students]

    query = db.query(models.Attendance).filter(
        models.Attendance.student_id.in_(student_ids),
        models.Attendance.date >= date_from,
        models.Attendance.date <= date_to,
    )
    if subject_id:
        query = query.filter(models.Attendance.subject_id == subject_id)

    records = query.order_by(models.Attendance.date, models.Attendance.student_id).all()

    status_map = {
        "present": "Присутствовал",
        "sick": "Болел",
        "excused": "По уважительной",
        "absent": "Прогул",
    }

    output = io.StringIO()
    writer = csv.writer(output)
    writer.writerow(["ФИО", "Группа", "Предмет", "Дата", "День недели", "Статус", "Причина"])
    for r in records:
        writer.writerow([
            r.student.full_name if r.student else "",
            r.student.group.name if r.student and r.student.group else "",
            r.subject.name if r.subject else "",
            r.date.strftime("%d.%m.%Y"),
            DAY_NAMES_RU[r.date.weekday()],
            status_map.get(r.status.value, r.status.value),
            r.reason or "",
        ])

    filename = f"attendance_{group.name}_{date_from}_{date_to}.csv"
    return StreamingResponse(
        iter([output.getvalue()]),
        media_type="text/csv; charset=utf-8",
        headers={"Content-Disposition": f"attachment; filename={filename}"},
    )
