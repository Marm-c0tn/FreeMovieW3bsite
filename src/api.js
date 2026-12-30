const rawApiUrl = import.meta.env.VITE_API_URL?.trim();
const API_URL = (
  rawApiUrl || (import.meta.env.DEV ? "http://localhost:3000" : "")
).replace(/\/$/, "");

const TOKEN_KEY = "admin_token";

export function getToken() {
  return localStorage.getItem(TOKEN_KEY);
}

export function setToken(token) {
  if (token) localStorage.setItem(TOKEN_KEY, token);
  else localStorage.removeItem(TOKEN_KEY);
}

export async function apiFetch(path, options = {}) {
  if (!API_URL) {
    throw new Error("Missing VITE_API_URL environment variable.");
  }

  const token = getToken();
  const headers = {
    "Content-Type": "application/json",
    ...(options.headers || {}),
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const res = await fetch(`${API_URL}${path}`, {
    ...options,
    headers,
  });

  if (res.status === 204) return null;

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || `Request failed (${res.status})`);
  }
  return data;
}

export function loginAdmin(password) {
  return apiFetch("/login", {
    method: "POST",
    body: JSON.stringify({ password }),
  });
}

export function fetchMovies({ search = "", genre = "" } = {}) {
  const params = new URLSearchParams();
  if (search) params.set("search", search);
  if (genre) params.set("genre", genre);
  const query = params.toString();
  return apiFetch(`/movies${query ? `?${query}` : ""}`);
}

export function fetchMovieById(id) {
  return apiFetch(`/movies/${id}`);
}

export function createMovie(movie) {
  return apiFetch("/movies", {
    method: "POST",
    body: JSON.stringify(movie),
  });
}

export function updateMovie(id, movie) {
  return apiFetch(`/movies/${id}`, {
    method: "PUT",
    body: JSON.stringify(movie),
  });
}

export function deleteMovie(id) {
  return apiFetch(`/movies/${id}`, {
    method: "DELETE",
  });
}
