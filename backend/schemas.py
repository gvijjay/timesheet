from datetime import date, datetime
from typing import Optional
from pydantic import BaseModel, EmailStr, Field


class RegisterRequest(BaseModel):
    name: str = Field(..., min_length=2, max_length=100)
    email: EmailStr
    password: str = Field(..., min_length=6, max_length=100)


class LoginRequest(BaseModel):
    email: EmailStr
    password: str


class LoginResponse(BaseModel):
    access_token: str
    name: str
    is_admin: bool


class ProjectCreate(BaseModel):
    name: str = Field(..., min_length=2, max_length=40)


class TimeEntryCreate(BaseModel):
    project_id: int
    work_date: date
    hours: float
    description: str


class ReviewRequest(BaseModel):
    action: str
    comment: Optional[str] = None
