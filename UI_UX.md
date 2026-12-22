# UI/UX Specification — TimeTrack

## Visual System & Layout
- **Shell:** Dark teal left sidebar (`TimeTrack` logo + navigation links with icons) and white top bar (page title + profile chip showing user initial, role `User` or `Admin`, and `Logout`).
- **Surface & Typography:** Light grey page background, white rounded cards, `Inter` font.
- **Status Colors:** `Pending` (amber), `Approved` (green), `Rejected` (red). Hours formatted as `7.5 h`.
- **Feedback & States:** Toast notifications for actions/errors, loading skeletons while fetching, and clear empty states.
- **Responsive (Mobile):** Sidebar collapses into a top menu; data tables render as stacked cards.

---

## Auth Screens

### Login
- **Sees:** Centered white card with email & password inputs, `Login` button, link to Register, and two one-click demo buttons: **Use demo user** and **Use demo admin**.
- **Can do:** Sign in with credentials or click a demo button to auto-fill/sign in.
- **Next:** User goes to **My Timesheet**; Admin goes to **Approvals**.

### Register
- **Sees:** Centered white card with name, email, password inputs, `Register` button, and link to Login.
- **Can do:** Create a new User (employee) account.
- **Next:** Redirects to **My Timesheet** (or **Login**).

---

## User Screens

### My Timesheet
- **Sees:**
  - Week header (e.g. `21 - 27 Dec 2026`) with `Previous`, `This week`, and `Next` buttons.
  - 4 summary tiles: `Total`, `Pending`, `Approved`, `Rejected` (hours and entry count).
  - `Hours by project` horizontal bars.
  - 7 day boxes (`Mon`–`Sun`) showing daily hours.
  - Status filter chips (`All`, `Pending`, `Approved`, `Rejected`).
  - Entries table: `Date`, `Project`, `Task`, `Hours`, `Status`, `Delete` button (only for `Pending`), and `Admin comment` in red when `Rejected`.
  - Empty state: `"No time logged this week"`.
- **Can do:** Switch weeks, filter by status, delete `Pending` entries.
- **Next:** Click **Add Time** in the sidebar to log hours, or **Logout**.

### Add Time
- **Sees:** Form card with `Date` (defaults to today), `Project` drop-down, `Hours` (`0.5`–`12` in `0.5` steps), `Task description` (`3`–`200` chars), and `Save` button.
- **Can do:** Submit a new `Pending` time entry.
- **Next:** Returns to **My Timesheet** to view the new entry.

---

## Admin Screens

### Approvals
- **Sees:**
  - 3 summary tiles: `Pending` (count and hours), `Approved hours this week`, and `Rejected count this week`.
  - Status tabs: `Pending`, `Approved`, `Rejected`.
  - Entries table: `Employee` (name & email), `Date`, `Project`, `Task`, `Hours`, `Submitted date`, and actions (`Approve`, `Reject`).
- **Can do:** Switch tabs, approve a `Pending` entry, or reject it (opens/requires a rejection comment).
- **Next:** Stay on **Approvals** or navigate to **Projects** via the sidebar.

### Projects
- **Sees:** Add-project form (`Project name` + `Add` button) and a table listing all projects with their entry counts.
- **Can do:** Create a new project and view existing project entry counts.
- **Next:** Navigate to **Approvals** via the sidebar or **Logout**.
