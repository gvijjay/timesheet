import { useState } from "react";
import { apiFetch } from "../api";

export default function Login({ onLoginSuccess, onGoRegister, onShowToast }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const performLogin = async (loginEmail, loginPassword) => {
    setLoading(true);
    try {
      const data = await apiFetch("/login", {
        method: "POST",
        body: JSON.stringify({ email: loginEmail, password: loginPassword }),
      });
      onLoginSuccess(data);
    } catch (err) {
      onShowToast(err.message, "error");
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    performLogin(email, password);
  };

  return (
    <div className="auth-page">
      <div className="auth-card">
        <h2>Sign in to TimeTrack</h2>
        <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
          <div className="form-group">
            <label htmlFor="login-email">Email</label>
            <input
              id="login-email"
              type="email"
              className="form-control"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>
          <div className="form-group">
            <label htmlFor="login-password">Password</label>
            <input
              id="login-password"
              type="password"
              className="form-control"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>
          <button type="submit" className="btn btn-primary" disabled={loading}>
            {loading ? "Signing in..." : "Login"}
          </button>
        </form>

        <div className="demo-actions">
          <button
            type="button"
            className="btn btn-outline"
            disabled={loading}
            onClick={() => performLogin("user@company.com", "User@123")}
          >
            Use demo user
          </button>
          <button
            type="button"
            className="btn btn-outline"
            disabled={loading}
            onClick={() => performLogin("admin@company.com", "Admin@123")}
          >
            Use demo admin
          </button>
        </div>

        <p style={{ fontSize: "13px", color: "var(--muted)", textAlign: "center" }}>
          New employee?{" "}
          <button
            type="button"
            onClick={onGoRegister}
            style={{ background: "none", border: "none", color: "var(--primary)", fontWeight: 600 }}
          >
            Register
          </button>
        </p>
      </div>
    </div>
  );
}
