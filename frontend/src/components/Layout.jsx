import { CalendarDays, CheckSquare, Clock, FolderKanban, LogOut, PlusCircle } from "lucide-react";

export default function Layout({ user, activePage, onNavigate, onLogout, children }) {
  const navItems = user.is_admin
    ? [
        { id: "approvals", label: "Approvals", icon: CheckSquare },
        { id: "projects", label: "Projects", icon: FolderKanban },
      ]
    : [
        { id: "timesheet", label: "Timesheet management", icon: CalendarDays },
        { id: "add-time", label: "Add Time", icon: PlusCircle },
      ];

  const currentTitle = navItems.find((item) => item.id === activePage)?.label || "TimeTrack";
  const initial = (user.name || "U").charAt(0).toUpperCase();

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="sidebar-brand">
          <Clock size={22} />
          <span>TimeTrack</span>
        </div>
        <nav className="sidebar-nav">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                className={`nav-item ${activePage === item.id ? "active" : ""}`}
                onClick={() => onNavigate(item.id)}
              >
                <Icon size={18} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>
      </aside>

      <div className="main-area">
        <header className="topbar">
          <h1 className="topbar-title">{currentTitle}</h1>
          <div className="profile-chip">
            <div className="avatar">{initial}</div>
            <span className="role-badge">{user.is_admin ? "Admin" : "User"}</span>
            <button className="btn btn-outline" onClick={onLogout}>
              <LogOut size={16} />
              <span>Logout</span>
            </button>
          </div>
        </header>
        <main className="page-content">{children}</main>
      </div>
    </div>
  );
}
