import { useState } from "react";
import { Check, X } from "lucide-react";
import EmptyState from "../components/EmptyState";

const TABS = ["Pending", "Approved", "Rejected"];

export default function Approvals({ data, activeTab, onTabChange, onReview }) {
  const [rejectingId, setRejectingId] = useState(null);
  const [comment, setComment] = useState("");
  const [commentError, setCommentError] = useState("");

  const handleRejectSubmit = (id) => {
    if (!comment.trim()) {
      setCommentError("Rejection comment is required.");
      return;
    }
    setCommentError("");
    onReview(id, "reject", comment.trim());
    setRejectingId(null);
    setComment("");
  };

  return (
    <>
      <div className="tiles-grid">
        <div className="card">
          <div className="tile-label">Pending</div>
          <div className="tile-value" style={{ color: "var(--pending)" }}>
            {data.tiles.pending_count}
          </div>
          <div className="tile-sub">{data.tiles.pending_hours} h waiting</div>
        </div>
        <div className="card">
          <div className="tile-label">Approved this week</div>
          <div className="tile-value" style={{ color: "var(--approved)" }}>
            {data.tiles.approved_hours_this_week} h
          </div>
          <div className="tile-sub">Current week</div>
        </div>
        <div className="card">
          <div className="tile-label">Rejected this week</div>
          <div className="tile-value" style={{ color: "var(--rejected)" }}>
            {data.tiles.rejected_count_this_week}
          </div>
          <div className="tile-sub">Current week</div>
        </div>
      </div>

      <div className="chips">
        {TABS.map((tab) => (
          <button
            key={tab}
            className={`chip ${activeTab === tab ? "active" : ""}`}
            onClick={() => onTabChange(tab)}
          >
            {tab}
          </button>
        ))}
      </div>

      <div className="card">
        {data.items.length === 0 ? (
          <EmptyState message={`No ${activeTab.toLowerCase()} entries`} />
        ) : (
          <>
            <table className="data-table">
              <thead>
                <tr>
                  <th>Employee</th>
                  <th>Date</th>
                  <th>Project</th>
                  <th>Task</th>
                  <th>Hours</th>
                  <th>Submitted</th>
                  {activeTab === "Pending" && <th>Actions</th>}
                </tr>
              </thead>
              <tbody>
                {data.items.map((item) => (
                  <tr key={item.id}>
                    <td>
                      <div style={{ fontWeight: 500 }}>{item.user_name}</div>
                      <div style={{ fontSize: "12px", color: "var(--muted)" }}>{item.user_email}</div>
                    </td>
                    <td>{item.work_date}</td>
                    <td>{item.project_name}</td>
                    <td>
                      <div>{item.description}</div>
                      {item.admin_comment && (
                        <div className="admin-comment">Comment: {item.admin_comment}</div>
                      )}
                    </td>
                    <td>{item.hours} h</td>
                    <td>{item.created_at.slice(0, 10)}</td>
                    {activeTab === "Pending" && (
                      <td>
                        <div style={{ display: "flex", gap: "6px" }}>
                          <button
                            className="btn btn-success"
                            onClick={() => onReview(item.id, "approve", "")}
                            title="Approve"
                          >
                            <Check size={15} />
                          </button>
                          <button
                            className="btn btn-danger"
                            onClick={() => {
                              setRejectingId(item.id);
                              setComment("");
                              setCommentError("");
                            }}
                            title="Reject"
                          >
                            <X size={15} />
                          </button>
                        </div>
                        {rejectingId === item.id && (
                          <div style={{ marginTop: "8px", display: "flex", flexDirection: "column", gap: "6px" }}>
                            <input
                              type="text"
                              className="form-control"
                              placeholder="Reason for rejection"
                              value={comment}
                              onChange={(e) => setComment(e.target.value)}
                            />
                            {commentError && <div className="form-error">{commentError}</div>}
                            <button
                              className="btn btn-danger"
                              onClick={() => handleRejectSubmit(item.id)}
                            >
                              Confirm Reject
                            </button>
                          </div>
                        )}
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>

            <div className="mobile-cards">
              {data.items.map((item) => (
                <div key={item.id} className="card" style={{ border: "1px solid var(--border)" }}>
                  <div style={{ fontWeight: 600 }}>{item.user_name}</div>
                  <div style={{ fontSize: "12px", color: "var(--muted)", marginBottom: "6px" }}>
                    {item.user_email}
                  </div>
                  <div style={{ fontSize: "13px", marginBottom: "4px" }}>
                    {item.project_name} • {item.work_date} • {item.hours} h
                  </div>
                  <div style={{ fontSize: "14px" }}>{item.description}</div>
                  {activeTab === "Pending" && (
                    <div style={{ display: "flex", gap: "8px", marginTop: "10px" }}>
                      <button
                        className="btn btn-success"
                        onClick={() => onReview(item.id, "approve", "")}
                      >
                        Approve
                      </button>
                      <button
                        className="btn btn-danger"
                        onClick={() => {
                          setRejectingId(item.id);
                          setComment("");
                          setCommentError("");
                        }}
                      >
                        Reject
                      </button>
                    </div>
                  )}
                  {rejectingId === item.id && (
                    <div style={{ marginTop: "8px", display: "flex", flexDirection: "column", gap: "6px" }}>
                      <input
                        type="text"
                        className="form-control"
                        placeholder="Reason for rejection"
                        value={comment}
                        onChange={(e) => setComment(e.target.value)}
                      />
                      {commentError && <div className="form-error">{commentError}</div>}
                      <button className="btn btn-danger" onClick={() => handleRejectSubmit(item.id)}>
                        Confirm Reject
                      </button>
                    </div>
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
