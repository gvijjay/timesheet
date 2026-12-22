const API_URL = import.meta.env.VITE_API_URL || "http://127.0.0.1:8000/api";

export function getStoredAuth() {
  try {
    const raw = localStorage.getItem("timetrack_auth");
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function setStoredAuth(auth) {
  if (auth) {
    localStorage.setItem("timetrack_auth", JSON.stringify(auth));
  } else {
    localStorage.removeItem("timetrack_auth");
  }
}

export async function apiFetch(path, options = {}) {
  const auth = getStoredAuth();
  const headers = {
    "Content-Type": "application/json",
    ...(options.headers || {}),
  };
  if (auth?.access_token) {
    headers.Authorization = `Bearer ${auth.access_token}`;
  }

  const res = await fetch(`${API_URL}${path}`, {
    ...options,
    headers,
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.detail || "Request failed");
  }
  return data;
}
