import { ChevronLeft, ChevronRight, Trash2 } from "lucide-react";
import EmptyState from "../components/EmptyState";

const STATUSES = ["All", "Pending", "Approved", "Rejected"];

function badgeClass(status) {
  if (status === "Approved") return "badge badge-approved";
  if (status === "Rejected") return "badge badge-rejected";
  return "badge badge-pending";
}

export default function MyTimesheet({
  data,
  statusFilter,
  onStatusChange,
  onPrevWeek,
  onThisWeek,
  onNextWeek,
  onDelete,
}) {
  const maxProjectHours = Math.max(...(data.by_project || []).map((p) => p.hours), 1);

  return (
    <>
      <div className="card week-header">
        <h2>{data.week_label}</h2>
        <div className="week-actions">
          <button className="btn btn-outline" onClick={onPrevWeek}>
            <ChevronLeft size={16} />
            <span>Previous</span>
          </button>
          <button className="btn btn-outline" onClick={onThisWeek}>
            This week
          </button>
          <button className="btn btn-outline" onClick={onNextWeek}>
            <span>Next</span>
            <ChevronRight size={16} />
          </button>
        </div>
      </div>

      <div className="tiles-grid">
        <div className="card">
          <div className="tile-label">Total</div>
          <div className="tile-value">{data.summary.total} h</div>
          <div className="tile-sub">Pending + Approved</div>
        </div>
        <div className="card">
          <div className="tile-label">Pending</div>
          <div className="tile-value" style={{ color: "var(--pending)" }}>
            {data.summary.Pending.hours} h
          </div>
          <div className="tile-sub">{data.summary.Pending.count} entries</div>
        </div>
        <div className="card">
          <div className="tile-label">Approved</div>
          <div className="tile-value" style={{ color: "var(--approved)" }}>
            {data.summary.Approved.hours} h
          </div>
          <div className="tile-sub">{data.summary.Approved.count} entries</div>
        </div>
        <div className="card">
          <div className="tile-label">Rejected</div>
          <div className="tile-value" style={{ color: "var(--rejected)" }}>
            {data.summary.Rejected.hours} h
          </div>
          <div className="tile-sub">{data.summary.Rejected.count} entries</div>
        </div>
      </div>

      <div className="card">
        <h3>Hours by project</h3>
        {data.by_project.length === 0 ? (
          <p style={{ color: "var(--muted)", fontSize: "14px", marginTop: "8px" }}>
            No project hours this week.
          </p>
        ) : (
          <div className="bars-list">
            {data.by_project.map((proj) => (
              <div key={proj.project_name} className="bar-row">
                <div className="bar-meta">
                  <span>{proj.project_name}</span>
                  <span>{proj.hours} h</span>
                </div>
                <div className="bar-track">
                  <div
                    className="bar-fill"
                    style={{ width: `${(proj.hours / maxProjectHours) * 100}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="card">
        <div className="days-grid">
          {data.by_day.map((d) => (
            <div key={d.date} className="day-box">
              <div className="day-name">{d.day}</div>
              <div className="day-hours">{d.hours} h</div>
            </div>
          ))}
        </div>
      </div>

      <div className="chips">
        {STATUSES.map((s) => (
          <button
            key={s}
            className={`chip ${statusFilter === s ? "active" : ""}`}
            onClick={() => onStatusChange(s)}
          >
            {s}
          </button>
        ))}
      </div>

      <div className="card">
        {data.items.length === 0 ? (
          <EmptyState message="No time logged this week" />
        ) : (
          <>
            <table className="data-table">
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Project</th>
                  <th>Task</th>
                  <th>Hours</th>
                  <th>Status</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {data.items.map((item) => (
                  <tr key={item.id}>
                    <td>{item.work_date}</td>
                    <td>{item.project_name}</td>
                    <td>
                      <div>{item.description}</div>
                      {item.status === "Rejected" && item.admin_comment && (
                        <div className="admin-comment">Admin: {item.admin_comment}</div>
                      )}
                    </td>
                    <td>{item.hours} h</td>
                    <td>
                      <span className={badgeClass(item.status)}>{item.status}</span>
                    </td>
                    <td>
                      {item.status === "Pending" && (
                        <button
                          className="btn btn-danger"
                          onClick={() => onDelete(item.id)}
                          title="Delete entry"
                        >
                          <Trash2 size={15} />
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            <div className="mobile-cards">
              {data.items.map((item) => (
                <div key={item.id} className="card" style={{ border: "1px solid var(--border)" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "6px" }}>
                    <strong>{item.project_name}</strong>
                    <span className={badgeClass(item.status)}>{item.status}</span>
                  </div>
                  <div style={{ fontSize: "13px", color: "var(--muted)", marginBottom: "6px" }}>
                    {item.work_date} • {item.hours} h
                  </div>
                  <div style={{ fontSize: "14px" }}>{item.description}</div>
                  {item.status === "Rejected" && item.admin_comment && (
                    <div className="admin-comment">Admin: {item.admin_comment}</div>
                  )}
                  {item.status === "Pending" && (
                    <button
                      className="btn btn-danger"
                      style={{ marginTop: "10px" }}
                      onClick={() => onDelete(item.id)}
                    >
                      <Trash2 size={15} />
                      <span>Delete</span>
                    </button>
                  )}
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    </>
  );
}
