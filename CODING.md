# Coding Reference — TimeTrack

## Backend Files
- `backend/.python-version` — Python version (`3.11.9`)
- `backend/.env` — Environment variables (`DATABASE_URL`, `SECRET_KEY`)
- `backend/requirements.txt` — Python dependencies
- `backend/database.py` — Loads `.env`, configures SQLAlchemy engine and `get_db`
- `backend/models.py` — SQLAlchemy models (`User`, `Project`, `TimeEntry`)
- `backend/schemas.py` — Pydantic request/response schemas
- `backend/auth.py` — Password hashing, JWT creation/verification, `require_user` and `require_admin`
- `backend/main.py` — FastAPI app, startup seeding, and API endpoints
