"""SQLAlchemy ORM models for Starostats."""
from datetime import datetime
from sqlalchemy import (
    Column, Integer, String, DateTime, ForeignKey, Date, Text, Enum
)
from sqlalchemy.orm import relationship
import enum

from database import Base


class UserRole(str, enum.Enum):
    superadmin = "superadmin"
    starosta = "starosta"
    student = "student"
    support = "support"


class AttendanceStatus(str, enum.Enum):
    present = "present"
    sick = "sick"
    excused = "excused"
    absent = "absent"


class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    username = Column(String(50), unique=True, nullable=False, index=True)
    password_hash = Column(String(128), nullable=False)
    role = Column(Enum(UserRole), nullable=False, default=UserRole.starosta)
    created_at = Column(DateTime, default=datetime.utcnow)

    # Relates to student profile (if role == student)
    student_profile = relationship("Student", back_populates="user", uselist=False)
    # Groups this starosta manages
    group_assignments = relationship("UserGroupAssignment", back_populates="user")
    # Attendance records marked by this user
    marked_attendances = relationship("Attendance", back_populates="marked_by_user")


class Group(Base):
    __tablename__ = "groups"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(50), unique=True, nullable=False)

    students = relationship("Student", back_populates="group")
    schedule_items = relationship("ScheduleItem", back_populates="group")
    assignments = relationship("UserGroupAssignment", back_populates="group")


class Student(Base):
    __tablename__ = "students"

    id = Column(Integer, primary_key=True, index=True)
    full_name = Column(String(150), nullable=False)
    group_id = Column(Integer, ForeignKey("groups.id"), nullable=False)
    # Optional link to a user account (for student portal)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=True, unique=True)

    group = relationship("Group", back_populates="students")
    user = relationship("User", back_populates="student_profile")
    attendances = relationship("Attendance", back_populates="student")


class Subject(Base):
    __tablename__ = "subjects"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(150), unique=True, nullable=False)

    schedule_items = relationship("ScheduleItem", back_populates="subject")
    attendances = relationship("Attendance", back_populates="subject")


class ScheduleItem(Base):
    __tablename__ = "schedule"

    id = Column(Integer, primary_key=True, index=True)
    group_id = Column(Integer, ForeignKey("groups.id"), nullable=False)
    subject_id = Column(Integer, ForeignKey("subjects.id"), nullable=False)
    # 0=Monday … 6=Sunday
    day_of_week = Column(Integer, nullable=False)
    class_number = Column(Integer, nullable=False)  # 1st, 2nd pair, etc.

    group = relationship("Group", back_populates="schedule_items")
    subject = relationship("Subject", back_populates="schedule_items")


class Attendance(Base):
    __tablename__ = "attendance"

    id = Column(Integer, primary_key=True, index=True)
    student_id = Column(Integer, ForeignKey("students.id"), nullable=False)
    subject_id = Column(Integer, ForeignKey("subjects.id"), nullable=False)
    date = Column(Date, nullable=False)
    status = Column(Enum(AttendanceStatus), nullable=False)
    reason = Column(Text, nullable=True)
    marked_by = Column(Integer, ForeignKey("users.id"), nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)

    student = relationship("Student", back_populates="attendances")
    subject = relationship("Subject", back_populates="attendances")
    marked_by_user = relationship("User", back_populates="marked_attendances")


class UserGroupAssignment(Base):
    """Maps a starosta (or any user) to the groups they manage."""
    __tablename__ = "user_group_assignments"

    user_id = Column(Integer, ForeignKey("users.id"), primary_key=True)
    group_id = Column(Integer, ForeignKey("groups.id"), primary_key=True)

    user = relationship("User", back_populates="group_assignments")
    group = relationship("Group", back_populates="assignments")


class Ticket(Base):
    __tablename__ = "tickets"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False, unique=True)  # One open ticket per user for simplicity
    created_at = Column(DateTime, default=datetime.utcnow)
    is_closed = Column(Integer, default=0)

    user = relationship("User", backref="ticket")
    messages = relationship("TicketMessage", back_populates="ticket", cascade="all, delete-orphan")


class TicketMessage(Base):
    __tablename__ = "ticket_messages"

    id = Column(Integer, primary_key=True, index=True)
    ticket_id = Column(Integer, ForeignKey("tickets.id"), nullable=False)
    text = Column(Text, nullable=False)
    is_support = Column(Integer, default=0)
    created_at = Column(DateTime, default=datetime.utcnow)

    ticket = relationship("Ticket", back_populates="messages")
