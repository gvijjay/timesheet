import os
from contextlib import asynccontextmanager
from datetime import date, datetime, timedelta, timezone
from typing import Optional
from zoneinfo import ZoneInfo

from fastapi import Depends, FastAPI, HTTPException, Query, status
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy import func, text
from sqlalchemy.orm import Session

from auth import (
    create_access_token,
    get_current_user,
    hash_password,
    require_admin,
    require_user,
    verify_password,
)
from database import Base, SessionLocal, engine, get_db
from models import Project, TimeEntry, User
from schemas import (
    LoginRequest,
    LoginResponse,
    ProjectCreate,
    RegisterRequest,
    ReviewRequest,
    TimeEntryCreate,
)

SEED_PROJECTS = [
    "Client Portal",
    "Mobile App",
    "Internal",
    "Training",
    "Support",
]


def seed_projects():
    db = SessionLocal()
    try:
        if db.query(Project).count() == 0:
            for name in SEED_PROJECTS:
                db.add(Project(name=name))
            db.commit()
    finally:
        db.close()


def seed_demo_users():
    db = SessionLocal()
    try:
        demo_users = [
            ("Demo User", "user@company.com", "User@123", False),
            ("Demo Admin", "admin@company.com", "Admin@123", True),
        ]
        for name, email, password, is_admin in demo_users:
            if not db.query(User).filter(User.email == email).first():
                db.add(
                    User(
                        name=name,
                        email=email,
                        password_hash=hash_password(password),
                        is_admin=is_admin,
                    )
                )
        db.commit()
    finally:
        db.close()


@asynccontextmanager
async def lifespan(app: FastAPI):
    Base.metadata.create_all(bind=engine)
    seed_projects()
    seed_demo_users()
    yield


app = FastAPI(title="TimeTrack API", lifespan=lifespan)

cors_origins = [
    origin.strip()
    for origin in os.getenv("CORS_ORIGINS", "http://localhost:5173,http://127.0.0.1:5173").split(",")
    if origin.strip()
]
app.add_middleware(
    CORSMiddleware,
    allow_origins=cors_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/health")
def health_check(db: Session = Depends(get_db)):
    db.execute(text("SELECT 1"))
    return {"status": "ok", "database": "connected"}


@app.post("/api/register", status_code=status.HTTP_201_CREATED)
def register(data: RegisterRequest, db: Session = Depends(get_db)):
    email = data.email.lower().strip()
    if db.query(User).filter(User.email == email).first():
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Email already registered",
        )
    user = User(
        name=data.name.strip(),
        email=email,
        password_hash=hash_password(data.password),
        is_admin=False,
    )
    db.add(user)
    db.commit()
    return {"message": "Registered successfully"}


@app.post("/api/login", response_model=LoginResponse)
def login(data: LoginRequest, db: Session = Depends(get_db)):
    email = data.email.lower().strip()
    user = db.query(User).filter(User.email == email).first()
    if not user or not verify_password(data.password, user.password_hash):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password",
        )
    token = create_access_token(user)
    return LoginResponse(access_token=token, name=user.name, is_admin=user.is_admin)


IST = ZoneInfo("Asia/Kolkata")


def today_ist() -> date:
    return datetime.now(IST).date()


def get_week_bounds(target_date: date) -> tuple[date, date]:
    start = target_date - timedelta(days=target_date.weekday())
    end = start + timedelta(days=6)
    return start, end


def format_week_label(start: date, end: date) -> str:
    if start.year != end.year:
        return f"{start.day} {start.strftime('%b %Y')} - {end.day} {end.strftime('%b %Y')}"
    if start.month != end.month:
        return f"{start.day} {start.strftime('%b')} - {end.day} {end.strftime('%b %Y')}"
    return f"{start.day} - {end.day} {end.strftime('%b %Y')}"


@app.get("/api/projects")
def list_projects(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    projects = db.query(Project).order_by(Project.name.asc()).all()
    if not current_user.is_admin:
        return [{"id": p.id, "name": p.name} for p in projects]

    counts = dict(
        db.query(TimeEntry.project_id, func.count(TimeEntry.id))
        .group_by(TimeEntry.project_id)
        .all()
    )
    return [
        {"id": p.id, "name": p.name, "entry_count": counts.get(p.id, 0)}
        for p in projects
    ]


@app.post("/api/projects", status_code=status.HTTP_201_CREATED)
def create_project(
    data: ProjectCreate,
    _: User = Depends(require_admin),
    db: Session = Depends(get_db),
):
    name = data.name.strip()
    if len(name) < 2 or len(name) > 40:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Project name must be 2 to 40 characters",
        )
    if db.query(Project).filter(func.lower(Project.name) == name.lower()).first():
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Project already exists",
        )
    project = Project(name=name)
    db.add(project)
    db.commit()
    db.refresh(project)
    return {"id": project.id, "name": project.name, "entry_count": 0}


@app.post("/api/time-entries", status_code=status.HTTP_201_CREATED)
def create_time_entry(
    data: TimeEntryCreate,
    current_user: User = Depends(require_user),
    db: Session = Depends(get_db),
):
    project = db.query(Project).filter(Project.id == data.project_id).first()
    if not project:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Unknown project",
        )

    if data.hours < 0.5 or data.hours > 12 or round(data.hours * 2) != data.hours * 2:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Hours must be 0.5 to 12 in steps of 0.5",
        )

    today = today_ist()
    if data.work_date > today:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Date cannot be in the future",
        )
    if data.work_date < today - timedelta(days=14):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Date cannot be older than 14 days",
        )

    desc = data.description.strip()
    if len(desc) < 3 or len(desc) > 200:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Description must be 3 to 200 characters",
        )

    existing_hours = (
        db.query(func.coalesce(func.sum(TimeEntry.hours), 0))
        .filter(
            TimeEntry.user_id == current_user.id,
            TimeEntry.work_date == data.work_date,
            TimeEntry.status.in_(["Pending", "Approved"]),
        )
        .scalar()
    )
    if float(existing_hours) + data.hours > 12:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Daily total cannot exceed 12 hours",
        )

    entry = TimeEntry(
        user_id=current_user.id,
        project_id=project.id,
        work_date=data.work_date,
        hours=round(data.hours, 1),
        description=desc,
        status="Pending",
    )
    db.add(entry)
    db.commit()
    db.refresh(entry)
    return {"id": entry.id, "status": entry.status}


@app.delete("/api/time-entries/{entry_id}")
def delete_time_entry(
    entry_id: int,
    current_user: User = Depends(require_user),
    db: Session = Depends(get_db),
):
    entry = (
        db.query(TimeEntry)
        .filter(TimeEntry.id == entry_id, TimeEntry.user_id == current_user.id)
        .first()
    )
    if not entry:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Time entry not found",
        )
    if entry.status != "Pending":
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Only Pending entries can be deleted",
        )
    db.delete(entry)
    db.commit()
    return {"message": "Deleted"}


@app.get("/api/time-entries")
def get_weekly_time_entries(
    week: Optional[date] = Query(default=None),
    status_filter: Optional[str] = Query(default=None, alias="status"),
    current_user: User = Depends(require_user),
    db: Session = Depends(get_db),
):
    target = week or today_ist()
    week_start, week_end = get_week_bounds(target)

    rows = (
        db.query(TimeEntry, Project.name)
        .join(Project, TimeEntry.project_id == Project.id)
        .filter(
            TimeEntry.user_id == current_user.id,
            TimeEntry.work_date >= week_start,
            TimeEntry.work_date <= week_end,
        )
        .order_by(TimeEntry.work_date.desc(), TimeEntry.id.desc())
        .all()
    )

    summary = {
        "total": 0.0,
        "Pending": {"hours": 0.0, "count": 0},
        "Approved": {"hours": 0.0, "count": 0},
        "Rejected": {"hours": 0.0, "count": 0},
    }
    day_totals = {week_start + timedelta(days=i): 0.0 for i in range(7)}
    project_totals: dict[str, float] = {}
    items = []

    for entry, project_name in rows:
        hrs = float(entry.hours)
        if entry.status in summary:
            summary[entry.status]["hours"] = round(summary[entry.status]["hours"] + hrs, 1)
            summary[entry.status]["count"] += 1
        if entry.status in ("Pending", "Approved"):
            summary["total"] = round(summary["total"] + hrs, 1)
            day_totals[entry.work_date] = round(day_totals[entry.work_date] + hrs, 1)
            project_totals[project_name] = round(project_totals.get(project_name, 0.0) + hrs, 1)

        if not status_filter or entry.status == status_filter:
            items.append(
                {
                    "id": entry.id,
                    "work_date": entry.work_date.isoformat(),
                    "project_id": entry.project_id,
                    "project_name": project_name,
                    "hours": hrs,
                    "description": entry.description,
                    "status": entry.status,
                    "admin_comment": entry.admin_comment,
                }
            )

    by_day = [
        {"date": d.isoformat(), "day": d.strftime("%a"), "hours": day_totals[d]}
        for d in sorted(day_totals.keys())
    ]
    by_project = [
        {"project_name": name, "hours": hrs}
        for name, hrs in sorted(project_totals.items(), key=lambda x: x[1], reverse=True)
    ]

    return {
        "week_start": week_start.isoformat(),
        "week_end": week_end.isoformat(),
        "week_label": format_week_label(week_start, week_end),
        "summary": summary,
        "by_day": by_day,
        "by_project": by_project,
        "items": items,
    }


@app.get("/api/admin/time-entries")
def admin_list_time_entries(
    status_filter: str = Query(default="Pending", alias="status"),
    _: User = Depends(require_admin),
    db: Session = Depends(get_db),
):
    rows = (
        db.query(TimeEntry, User.name, User.email, Project.name)
        .join(User, TimeEntry.user_id == User.id)
        .join(Project, TimeEntry.project_id == Project.id)
        .filter(TimeEntry.status == status_filter)
        .order_by(TimeEntry.created_at.asc(), TimeEntry.id.asc())
        .all()
    )

    items = [
        {
            "id": entry.id,
            "user_name": user_name,
            "user_email": user_email,
            "project_name": project_name,
            "work_date": entry.work_date.isoformat(),
            "hours": float(entry.hours),
            "description": entry.description,
            "status": entry.status,
            "admin_comment": entry.admin_comment,
            "created_at": entry.created_at.isoformat(),
        }
        for entry, user_name, user_email, project_name in rows
    ]

    week_start, week_end = get_week_bounds(today_ist())
    pending_count, pending_hours = (
        db.query(
            func.count(TimeEntry.id),
            func.coalesce(func.sum(TimeEntry.hours), 0),
        )
        .filter(TimeEntry.status == "Pending")
        .first()
    )
    approved_hours_this_week = (
        db.query(func.coalesce(func.sum(TimeEntry.hours), 0))
        .filter(
            TimeEntry.status == "Approved",
            TimeEntry.work_date >= week_start,
            TimeEntry.work_date <= week_end,
        )
        .scalar()
    )
    rejected_count_this_week = (
        db.query(func.count(TimeEntry.id))
        .filter(
            TimeEntry.status == "Rejected",
            TimeEntry.work_date >= week_start,
            TimeEntry.work_date <= week_end,
        )
        .scalar()
    )

    return {
        "tiles": {
            "pending_count": int(pending_count or 0),
            "pending_hours": round(float(pending_hours or 0), 1),
            "approved_hours_this_week": round(float(approved_hours_this_week or 0), 1),
            "rejected_count_this_week": int(rejected_count_this_week or 0),
        },
        "items": items,
    }


@app.post("/api/admin/time-entries/{entry_id}/review")
def admin_review_time_entry(
    entry_id: int,
    data: ReviewRequest,
    current_admin: User = Depends(require_admin),
    db: Session = Depends(get_db),
):
    entry = db.query(TimeEntry).filter(TimeEntry.id == entry_id).first()
    if not entry:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Time entry not found",
        )
    if entry.status != "Pending":
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Only Pending entries can be reviewed",
        )

    action = data.action.strip().lower()
    comment = (data.comment or "").strip()

    if action == "approve":
        entry.status = "Approved"
        entry.admin_comment = comment or None
    elif action == "reject":
        if not comment:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Rejection comment is required",
            )
        entry.status = "Rejected"
        entry.admin_comment = comment
    else:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Action must be approve or reject",
        )

    entry.reviewed_by = current_admin.id
    entry.reviewed_at = datetime.now(timezone.utc)
    db.commit()
    return {"id": entry.id, "status": entry.status}
