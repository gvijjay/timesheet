# Architecture — TimeTrack

## System Flow
- **React (Frontend)** → **FastAPI (Backend)** → **Neon PostgreSQL (Database)**.
- **Auth & Roles:** FastAPI issues a JWT `access_token` on login. Protected routes verify the JWT and check `is_admin` (`False` for User, `True` for Admin).
- **Calculations:** FastAPI calculates weekly totals, daily hours (`Mon`–`Sun`), and hours by project.
- **Seed Data:** Demo accounts (`user@company.com`, `admin@company.com`) are created at backend startup if missing.

## Database Tables
- `users`: `id`, `name`, `email` (unique), `password_hash`, `is_admin` (boolean), `created_at`
- `projects`: `id`, `name` (unique), `created_at`
- `time_entries`: `id`, `user_id`, `project_id`, `work_date`, `hours` (1 decimal), `description`, `status` (`Pending` | `Approved` | `Rejected`), `admin_comment`, `reviewed_by`, `reviewed_at`, `created_at`

## API Endpoints
- `GET /health` — Health check
- `POST /api/register` — Register a User account
- `POST /api/login` — Returns `access_token`, `name`, `is_admin`
- `GET /api/projects` — List projects (Admin also gets entry counts)
- `POST /api/projects` — Create a project (Admin)
- `POST /api/time-entries` — Create a `Pending` time entry (User)
- `GET /api/time-entries?week=YYYY-MM-DD&status=` — Weekly entries & summaries for any date in that week (User)
- `DELETE /api/time-entries/{id}` — Delete own `Pending` entry (User)
- `GET /api/admin/time-entries?status=` — List entries by status (Admin)
- `POST /api/admin/time-entries/{id}/review` — Approve or reject with `action` and `comment` (Admin)

## Error Format
All errors return JSON: `{"detail": "short message"}`.
