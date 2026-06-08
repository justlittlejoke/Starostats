"""Pydantic schemas for request/response validation."""
from datetime import date, datetime
from typing import Optional
from pydantic import BaseModel

from models import UserRole, AttendanceStatus


# ─── Auth ────────────────────────────────────────────────────────────────────

class LoginRequest(BaseModel):
    username: str
    password: str


class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    role: UserRole
    username: str
    user_id: int


class MeResponse(BaseModel):
    id: int
    username: str
    role: UserRole
    student_id: Optional[int] = None  # populated for student role

    class Config:
        from_attributes = True


# ─── Groups ──────────────────────────────────────────────────────────────────

class GroupCreate(BaseModel):
    name: str


class GroupOut(BaseModel):
    id: int
    name: str

    class Config:
        from_attributes = True


# ─── Students ────────────────────────────────────────────────────────────────

class StudentCreate(BaseModel):
    full_name: str
    group_id: int
    user_id: Optional[int] = None


class StudentOut(BaseModel):
    id: int
    full_name: str
    group_id: int
    group_name: Optional[str] = None

    class Config:
        from_attributes = True


# ─── Subjects ────────────────────────────────────────────────────────────────

class SubjectCreate(BaseModel):
    name: str


class SubjectOut(BaseModel):
    id: int
    name: str

    class Config:
        from_attributes = True


# ─── Schedule ────────────────────────────────────────────────────────────────

class ScheduleCreate(BaseModel):
    group_id: int
    subject_id: int
    day_of_week: int  # 0=Mon … 6=Sun
    class_number: int


class ScheduleOut(BaseModel):
    id: int
    group_id: int
    group_name: Optional[str] = None
    subject_id: int
    subject_name: Optional[str] = None
    day_of_week: int
    class_number: int

    class Config:
        from_attributes = True


# ─── Attendance ───────────────────────────────────────────────────────────────

class AttendanceMarkRequest(BaseModel):
    student_id: int
    subject_id: int
    date: date
    status: AttendanceStatus
    reason: Optional[str] = None


class AttendanceOut(BaseModel):
    id: int
    student_id: int
    student_name: Optional[str] = None
    subject_id: int
    subject_name: Optional[str] = None
    date: date
    status: AttendanceStatus
    reason: Optional[str] = None

    class Config:
        from_attributes = True


class AttendanceStatEntry(BaseModel):
    date: date
    day_name: str
    present: int
    sick: int
    excused: int
    absent: int
    total: int


class AttendanceStats(BaseModel):
    attendance_rate: float
    total_classes: int
    attended_classes: int
    status_breakdown: dict
    by_date: list[AttendanceStatEntry]


# ─── Users ───────────────────────────────────────────────────────────────────

class UserCreate(BaseModel):
    username: str
    password: str
    role: UserRole


class UserUpdate(BaseModel):
    password: Optional[str] = None
    role: Optional[UserRole] = None


class UserOut(BaseModel):
    id: int
    username: str
    role: UserRole
    created_at: datetime

    class Config:
        from_attributes = True


# ─── Assignments ─────────────────────────────────────────────────────────────

class AssignmentCreate(BaseModel):
    user_id: int
    group_id: int


class AssignmentOut(BaseModel):
    user_id: int
    username: Optional[str] = None
    group_id: int
    group_name: Optional[str] = None

    class Config:
        from_attributes = True


# ─── Support ─────────────────────────────────────────────────────────────────

class TicketMessageCreate(BaseModel):
    text: str


class TicketMessageOut(BaseModel):
    id: int
    ticket_id: int
    text: str
    is_support: int
    created_at: datetime

    class Config:
        from_attributes = True


class TicketOut(BaseModel):
    id: int
    user_id: int
    user_name: Optional[str] = None
    user_group: Optional[str] = None
    is_closed: int
    created_at: datetime
    messages: list[TicketMessageOut] = []

    class Config:
        from_attributes = True
