import { useState } from "react";

function getTodayISO() {
  return new Date().toISOString().split("T")[0];
}

export default function AddTime({ projects, onSave }) {
  const [workDate, setWorkDate] = useState(getTodayISO());
  const [projectId, setProjectId] = useState(projects[0]?.id ? String(projects[0].id) : "");
  const [hours, setHours] = useState("1");
  const [description, setDescription] = useState("");
  const [error, setError] = useState("");

  const validate = () => {
    const today = new Date(getTodayISO());
    const chosen = new Date(workDate);
    const diffDays = Math.floor((today - chosen) / (1000 * 60 * 60 * 24));

    if (!workDate) return "Please select a date.";
    if (diffDays < 0) return "Date cannot be in the future.";
    if (diffDays > 14) return "Date cannot be older than 14 days.";

    const numHours = Number(hours);
    if (Number.isNaN(numHours) || numHours < 0.5 || numHours > 12 || Math.round(numHours * 2) !== numHours * 2) {
      return "Hours must be between 0.5 and 12 in steps of 0.5.";
    }

    const trimmed = description.trim();
    if (trimmed.length < 3 || trimmed.length > 200) {
      return "Description must be between 3 and 200 characters.";
    }

    if (!projectId) return "Please select a project.";
    return "";
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const err = validate();
    if (err) {
      setError(err);
      return;
    }
    setError("");
    onSave({
      project_id: Number(projectId),
      work_date: workDate,
      hours: Number(hours),
      description: description.trim(),
    });
  };

  return (
    <div className="card" style={{ maxWidth: "520px" }}>
      <h2 style={{ marginBottom: "16px" }}>Add Time Entry</h2>
      <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
        <div className="form-group">
          <label htmlFor="entry-date">Date</label>
          <input
            id="entry-date"
            type="date"
            className="form-control"
            value={workDate}
            onChange={(e) => setWorkDate(e.target.value)}
          />
        </div>

        <div className="form-group">
          <label htmlFor="entry-project">Project</label>
          <select
            id="entry-project"
            className="form-control"
            value={projectId}
            onChange={(e) => setProjectId(e.target.value)}
          >
            {projects.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>
        </div>

        <div className="form-group">
          <label htmlFor="entry-hours">Hours (0.5 to 12)</label>
          <input
            id="entry-hours"
            type="number"
            step="0.5"
            min="0.5"
            max="12"
            className="form-control"
            value={hours}
            onChange={(e) => setHours(e.target.value)}
          />
        </div>

        <div className="form-group">
          <label htmlFor="entry-desc">Task description</label>
          <textarea
            id="entry-desc"
            rows="3"
            className="form-control"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="What did you work on?"
          />
        </div>

        {error && <div className="form-error">{error}</div>}

        <button type="submit" className="btn btn-primary">
          Save
        </button>
      </form>
    </div>
  );
}
