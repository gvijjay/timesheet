import { useCallback, useEffect, useState } from "react";
import { apiFetch, getStoredAuth, setStoredAuth } from "./api";
import Layout from "./components/Layout";
import Toast from "./components/Toast";
import AddTime from "./pages/AddTime";
import Approvals from "./pages/Approvals";
import Login from "./pages/Login";
import MyTimesheet from "./pages/MyTimesheet";
import Projects from "./pages/Projects";
import Register from "./pages/Register";

function shiftDate(isoDate, days) {
  const d = new Date(`${isoDate}T00:00:00`);
  d.setDate(d.getDate() + days);
  return d.toISOString().split("T")[0];
}

const EMPTY_WEEK = {
  week_start: "",
  week_label: "Loading...",
  summary: {
    total: 0,
    Pending: { hours: 0, count: 0 },
    Approved: { hours: 0, count: 0 },
    Rejected: { hours: 0, count: 0 },
  },
  by_day: [],
  by_project: [],
  items: [],
};

const EMPTY_APPROVALS = {
  tiles: {
    pending_count: 0,
    pending_hours: 0,
    approved_hours_this_week: 0,
    rejected_count_this_week: 0,
  },
  items: [],
};

export default function App() {
  const [user, setUser] = useState(() => getStoredAuth());
  const [authView, setAuthView] = useState("login");
  const [activePage, setActivePage] = useState(() =>
    getStoredAuth()?.is_admin ? "approvals" : "timesheet"
  );
  const [toast, setToast] = useState({ message: "", type: "info" });

  const [weekDate, setWeekDate] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [weekData, setWeekData] = useState(EMPTY_WEEK);

  const [approvalTab, setApprovalTab] = useState("Pending");
  const [approvalsData, setApprovalsData] = useState(EMPTY_APPROVALS);
  const [projects, setProjects] = useState([]);

  const showToast = useCallback((message, type = "info") => {
    setToast({ message, type });
    setTimeout(() => setToast({ message: "", type: "info" }), 3000);
  }, []);

  const loadProjects = useCallback(async () => {
    try {
      const data = await apiFetch("/projects");
      setProjects(data);
    } catch (err) {
      showToast(err.message, "error");
    }
  }, [showToast]);

  const loadTimesheet = useCallback(async () => {
    try {
      const params = new URLSearchParams();
      if (weekDate) params.set("week", weekDate);
      if (statusFilter !== "All") params.set("status", statusFilter);
      const query = params.toString() ? `?${params.toString()}` : "";
      const data = await apiFetch(`/time-entries${query}`);
      setWeekData(data);
    } catch (err) {
      showToast(err.message, "error");
    }
  }, [weekDate, statusFilter, showToast]);

  const loadApprovals = useCallback(async () => {
    try {
      const data = await apiFetch(`/admin/time-entries?status=${approvalTab}`);
      setApprovalsData(data);
    } catch (err) {
      showToast(err.message, "error");
    }
  }, [approvalTab, showToast]);

  useEffect(() => {
    if (!user) return;
    if (user.is_admin && (activePage === "timesheet" || activePage === "add-time")) {
      setActivePage("approvals");
      return;
    }
    if (!user.is_admin && (activePage === "approvals" || activePage === "projects")) {
      setActivePage("timesheet");
      return;
    }

    if (activePage === "timesheet") loadTimesheet();
    if (activePage === "add-time" || activePage === "projects") loadProjects();
    if (activePage === "approvals") loadApprovals();
  }, [user, activePage, loadTimesheet, loadProjects, loadApprovals]);

  const handleLoginSuccess = (authData) => {
    setStoredAuth(authData);
    setUser(authData);
    setActivePage(authData.is_admin ? "approvals" : "timesheet");
    showToast(`Welcome, ${authData.name}`, "success");
  };

  const handleLogout = () => {
    setStoredAuth(null);
    setUser(null);
    setAuthView("login");
  };

  const handleSaveEntry = async (payload) => {
    try {
      await apiFetch("/time-entries", {
        method: "POST",
        body: JSON.stringify(payload),
      });
      showToast("Time entry saved", "success");
      setActivePage("timesheet");
    } catch (err) {
      showToast(err.message, "error");
    }
  };

  const handleDeleteEntry = async (id) => {
    try {
      await apiFetch(`/time-entries/${id}`, { method: "DELETE" });
      showToast("Entry deleted", "success");
      loadTimesheet();
    } catch (err) {
      showToast(err.message, "error");
    }
  };

  const handleReview = async (id, action, comment) => {
    try {
      await apiFetch(`/admin/time-entries/${id}/review`, {
        method: "POST",
        body: JSON.stringify({ action, comment }),
      });
      showToast(`Entry ${action === "approve" ? "approved" : "rejected"}`, "success");
      loadApprovals();
    } catch (err) {
      showToast(err.message, "error");
    }
  };

  const handleAddProject = async (name) => {
    try {
      await apiFetch("/projects", {
        method: "POST",
        body: JSON.stringify({ name }),
      });
      showToast("Project added", "success");
      loadProjects();
    } catch (err) {
      showToast(err.message, "error");
    }
  };

  if (!user) {
    return (
      <>
        {authView === "login" ? (
          <Login
            onLoginSuccess={handleLoginSuccess}
            onGoRegister={() => setAuthView("register")}
            onShowToast={showToast}
          />
        ) : (
          <Register onGoLogin={() => setAuthView("login")} onShowToast={showToast} />
        )}
        <Toast message={toast.message} type={toast.type} />
      </>
    );
  }

  return (
    <>
      <Layout user={user} activePage={activePage} onNavigate={setActivePage} onLogout={handleLogout}>
        {activePage === "timesheet" && (
          <MyTimesheet
            data={weekData}
            statusFilter={statusFilter}
            onStatusChange={setStatusFilter}
            onPrevWeek={() => weekData.week_start && setWeekDate(shiftDate(weekData.week_start, -7))}
            onThisWeek={() => setWeekDate("")}
            onNextWeek={() => weekData.week_start && setWeekDate(shiftDate(weekData.week_start, 7))}
            onDelete={handleDeleteEntry}
          />
        )}
        {activePage === "add-time" && <AddTime projects={projects} onSave={handleSaveEntry} />}
        {activePage === "approvals" && (
          <Approvals
            data={approvalsData}
            activeTab={approvalTab}
            onTabChange={setApprovalTab}
            onReview={handleReview}
          />
        )}
        {activePage === "projects" && (
          <Projects projects={projects} onAddProject={handleAddProject} />
        )}
      </Layout>
      <Toast message={toast.message} type={toast.type} />
    </>
  );
}
