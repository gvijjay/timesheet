import { useState } from "react";
import EmptyState from "../components/EmptyState";

export default function Projects({ projects, onAddProject }) {
  const [name, setName] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();
    const trimmed = name.trim();
    if (trimmed.length < 2 || trimmed.length > 40) {
      setError("Project name must be 2 to 40 characters.");
      return;
    }
    setError("");
    onAddProject(trimmed);
    setName("");
  };

  return (
    <>
      <div className="card" style={{ maxWidth: "520px" }}>
        <h3 style={{ marginBottom: "12px" }}>Add Project</h3>
        <form onSubmit={handleSubmit} style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
          <input
            type="text"
            className="form-control"
            style={{ flex: 1, minWidth: "200px" }}
            placeholder="Project name (2-40 chars)"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
          <button type="submit" className="btn btn-primary">
            Add
          </button>
        </form>
        {error && <div className="form-error" style={{ marginTop: "6px" }}>{error}</div>}
      </div>

      <div className="card">
        {projects.length === 0 ? (
          <EmptyState message="No projects yet" />
        ) : (
          <table className="data-table">
            <thead>
              <tr>
                <th>Project Name</th>
                <th>Time Entries</th>
              </tr>
            </thead>
            <tbody>
              {projects.map((p) => (
                <tr key={p.id}>
                  <td>{p.name}</td>
                  <td>{p.entry_count ?? 0}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </>
  );
}
