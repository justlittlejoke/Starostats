"""Seed script — populates the DB with demo data.

Run once:  python seed.py
"""
from datetime import date, timedelta
import random

from database import SessionLocal, engine, Base
import models
from auth.passwords import hash_password

Base.metadata.create_all(bind=engine)
db = SessionLocal()


def _get_or_create(model, **kwargs):
    obj = db.query(model).filter_by(**kwargs).first()
    if not obj:
        obj = model(**kwargs)
        db.add(obj)
        db.flush()
    return obj


# ── Users ─────────────────────────────────────────────────────────────────────
admin = _get_or_create(models.User,
    username="admin",
    password_hash=hash_password("admin123"),
    role=models.UserRole.superadmin,
)
starosta1 = _get_or_create(models.User,
    username="starosta1",
    password_hash=hash_password("pass123"),
    role=models.UserRole.starosta,
)
starosta2 = _get_or_create(models.User,
    username="starosta2",
    password_hash=hash_password("pass123"),
    role=models.UserRole.starosta,
)
student_user = _get_or_create(models.User,
    username="student1",
    password_hash=hash_password("pass123"),
    role=models.UserRole.student,
)
support_user = _get_or_create(models.User,
    username="support1",
    password_hash=hash_password("pass123"),
    role=models.UserRole.support,
)

# ── Groups ────────────────────────────────────────────────────────────────────
g1 = _get_or_create(models.Group, name="НКНбд-01-22")
g2 = _get_or_create(models.Group, name="НКНбд-02-22")
g3 = _get_or_create(models.Group, name="НКНбд-03-22")

# ── Subjects ──────────────────────────────────────────────────────────────────
math = _get_or_create(models.Subject, name="Математический анализ")
prog = _get_or_create(models.Subject, name="Программирование")
phys = _get_or_create(models.Subject, name="Физика")
eng = _get_or_create(models.Subject, name="Английский язык")

# ── Schedule ──────────────────────────────────────────────────────────────────
schedule_data = [
    (g1.id, math.id, 0, 1),  # Monday, 1st pair
    (g1.id, prog.id, 0, 2),
    (g1.id, phys.id, 2, 1),  # Wednesday
    (g1.id, eng.id,  4, 3),  # Friday
    (g2.id, math.id, 1, 1),
    (g2.id, prog.id, 3, 2),
]
for gid, sid, day, cls in schedule_data:
    existing = db.query(models.ScheduleItem).filter_by(
        group_id=gid, subject_id=sid, day_of_week=day, class_number=cls
    ).first()
    if not existing:
        db.add(models.ScheduleItem(
            group_id=gid, subject_id=sid, day_of_week=day, class_number=cls
        ))

# ── Assignments ───────────────────────────────────────────────────────────────
for uid, gid in [(starosta1.id, g1.id), (starosta2.id, g2.id)]:
    if not db.query(models.UserGroupAssignment).filter_by(user_id=uid, group_id=gid).first():
        db.add(models.UserGroupAssignment(user_id=uid, group_id=gid))

# ── Students ──────────────────────────────────────────────────────────────────
NAMES_G1 = [
    "Аббасов Тимур Сулеймонович",
    "Абросов Роман Александрович",
    "Алексеев Иван Петрович",
    "Борисова Мария Сергеевна",
    "Волков Дмитрий Андреевич",
    "Громова Анна Владимировна",
    "Дементьев Артём Олегович",
    "Ерёмин Павел Николаевич",
]

NAMES_G2 = [
    "Захарова Екатерина Ивановна",
    "Иванов Сергей Петрович",
    "Ковалёва Юлия Александровна",
    "Лебедев Андрей Сергеевич",
    "Морозова Алина Владимировна",
]

students_g1 = []
for i, name in enumerate(NAMES_G1):
    uid = student_user.id if i == 0 else None
    s = db.query(models.Student).filter_by(full_name=name, group_id=g1.id).first()
    if not s:
        s = models.Student(full_name=name, group_id=g1.id, user_id=uid)
        db.add(s)
        db.flush()
    students_g1.append(s)

students_g2 = []
for name in NAMES_G2:
    s = db.query(models.Student).filter_by(full_name=name, group_id=g2.id).first()
    if not s:
        s = models.Student(full_name=name, group_id=g2.id)
        db.add(s)
        db.flush()
    students_g2.append(s)

# ── Attendance records (last 30 days for g1, math subject) ───────────────────
STATUSES = [
    models.AttendanceStatus.present,
    models.AttendanceStatus.present,
    models.AttendanceStatus.present,
    models.AttendanceStatus.sick,
    models.AttendanceStatus.excused,
    models.AttendanceStatus.absent,
]

today = date.today()
for delta in range(30, 0, -1):
    day = today - timedelta(days=delta)
    if day.weekday() not in (0, 2, 4):  # only Mon/Wed/Fri
        continue
    subject = math if day.weekday() in (0, 2) else eng
    for student in students_g1:
        exists = db.query(models.Attendance).filter_by(
            student_id=student.id, subject_id=subject.id, date=day
        ).first()
        if not exists:
            status = random.choice(STATUSES)
            db.add(models.Attendance(
                student_id=student.id,
                subject_id=subject.id,
                date=day,
                status=status,
                reason="Болезнь" if status == models.AttendanceStatus.sick else None,
                marked_by=starosta1.id,
            ))

db.commit()
db.close()
print("[OK] Seed completed successfully!")
print("   Credentials:")
print("   admin / admin123  (superadmin)")
print("   starosta1 / pass123  (starosta, group NKNbd-01-22)")
print("   starosta2 / pass123  (starosta, group NKNbd-02-22)")
print("   student1 / pass123  (student)")
print("   support1 / pass123  (support)")
