"""FastAPI application entry point."""
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from database import engine, Base
import models  # noqa: F401 — ensures models are registered before create_all

from routers import auth, groups, students, subjects, schedule, attendance, users, assignments

# Create all tables on startup (safe to call repeatedly)
Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="Starostats API",
    description="Backend for university attendance management system",
    version="1.0.0",
)

# Allow the Vite dev server (port 5173) and any future production domain
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Register all routers under /api prefix
PREFIX = "/api"
app.include_router(auth.router, prefix=PREFIX)
app.include_router(groups.router, prefix=PREFIX)
app.include_router(students.router, prefix=PREFIX)
app.include_router(subjects.router, prefix=PREFIX)
app.include_router(schedule.router, prefix=PREFIX)
app.include_router(attendance.router, prefix=PREFIX)
app.include_router(users.router, prefix=PREFIX)
app.include_router(assignments.router, prefix=PREFIX)


@app.get("/")
def health_check():
    return {"status": "ok", "project": "Starostats"}
