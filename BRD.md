# Business Requirements Document (BRD) — Timesheet Management

## Goal
A simple Timesheet Management web application where employees log work hours against projects and managers review and approve or reject them.

## Roles
- **User (Employee):** Registers/logs in, adds time entries, views their weekly timesheet and entry statuses, and deletes their own `Pending` entries.
- **Admin (Manager):** Logs in, manages projects (add and list), and approves or rejects employee time entries. Admins do not add time entries.

## Features
- **User:**
  - **Register & Login:** Create an account or sign in.
  - **My Timesheet (Week View):** Total hours, `Pending` / `Approved` / `Rejected` hours, hours by project, and entry list with status and Admin comment.
  - **Add Time:** Log hours for a project on a date with a description.
  - **Delete:** Delete an entry only while its status is `Pending`.
- **Admin:**
  - **Approvals:** `Pending`, `Approved`, and `Rejected` tabs showing entries with employee name and email; approve or reject (with comment).
  - **Projects:** Add new projects and list existing projects with entry count.

## Business Rules
- Hours must be between `0.5` and `12` in steps of `0.5`.
- Maximum `12` hours per date across `Pending` + `Approved` entries.
- Date cannot be in the future and cannot be older than `14` days.
- Description must be `3` to `200` characters.
- Project must exist.
- New entries start as `Pending`; `Approved` and `Rejected` entries are locked.
- No editing of entries.
- Rejecting an entry requires a comment.
- Admins do not add entries.
- A User sees only their own entries.

## Not Included
Attendance or clock-in, leave application, payroll, overtime pay, billing, editing entries, deleting projects, multi-level approval, email notifications, and export.

## User & Admin Journeys
- **User:** Login → Add Time → My Timesheet → later see `Approved` or `Rejected`.
- **Admin:** Login → Projects → Approvals → Approve or Reject.

## Demo Logins (Learning Only)
- User: `user@company.com` / `User@123` (one-click **Use demo user** button)
- Admin: `admin@company.com` / `Admin@123` (one-click **Use demo admin** button)

## Success Rules
- Users can register, log in, add valid time entries, view weekly summaries, and delete `Pending` entries.
- Admins can add projects, view entries by status tab, approve entries, and reject entries with a required comment.
- All business rules and role restrictions are enforced.
