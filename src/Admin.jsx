import { useEffect, useState } from "react";
import "./Login.css";
import {
  apiFetch,
  createMovie,
  deleteMovie,
  fetchMovies,
  getToken,
  loginAdmin,
  setToken as saveToken,
  updateMovie,
} from "./api";

const empty = {
  title: "",
  genre: "",
  year: "",
  video_url: "",
  poster_url: "",
  description: "",
  permission: "",
};

const labels = {
  title: "Title",
  genre: "Genre",
  year: "Year (optional)",
  video_url: "Video link (https://)",
  poster_url: "Poster link (optional, https://)",
  description: "Description",
  permission: "Why you may show it",
};

const required = ["title", "genre", "video_url", "permission"];

export default function Admin() {
  const [open, setOpen] = useState(false);
  const [authed, setAuthed] = useState(() => Boolean(getToken()));
  const [password, setPassword] = useState("");
  const [movies, setMovies] = useState([]);
  const [form, setForm] = useState(empty);
  const [editing, setEditing] = useState(null);
  const [message, setMessage] = useState("");

  async function refresh() {
    const list = await fetchMovies();
    setMovies(list);
  }

  useEffect(() => {
    if (!open || !authed) return;
    refresh().catch((e) => {
      if (String(e.message).includes("401") || String(e.message).toLowerCase().includes("log in")) {
        saveToken("");
        setAuthed(false);
      }
      setMessage(e.message);
    });
  }, [open, authed]);

  async function run(action) {
    setMessage("");
    try {
      await action();
    } catch (e) {
      if (String(e.message).includes("401") || String(e.message).toLowerCase().includes("log in")) {
        saveToken("");
        setAuthed(false);
      }
      setMessage(e.message || "The movie server isn't running.");
    }
  }

  function login(e) {
    e.preventDefault();
    run(async () => {
      const data = await loginAdmin(password);
      saveToken(data.token);
      setAuthed(true);
      setPassword("");
      await refresh();
    });
  }

  function logout() {
    saveToken("");
    setAuthed(false);
    setMovies([]);
    setForm(empty);
    setEditing(null);
    setOpen(false);
  }

  function reset() {
    setForm(empty);
    setEditing(null);
  }

  function save(e) {
    e.preventDefault();
    run(async () => {
      const movie = {
        ...form,
        year: form.year === "" ? null : Number(form.year),
      };
      if (editing) {
        await updateMovie(editing, movie);
      } else {
        await createMovie(movie);
      }
      reset();
      await refresh();
      setMessage("Saved.");
    });
  }

  function edit(movie) {
    setEditing(movie.id);
    setForm(Object.fromEntries(Object.keys(empty).map((k) => [k, movie[k] ?? ""])));
  }

  function remove(movie) {
    if (!window.confirm(`Delete "${movie.title}"?`)) return;
    run(async () => {
      await deleteMovie(movie.id);
      if (editing === movie.id) reset();
      await refresh();
      setMessage("Deleted.");
    });
  }

  // Optional quick health check helper if needed
  void apiFetch;

  if (!open) {
    return <button className="link" onClick={() => setOpen(true)}>Admin</button>;
  }

  return (
    <div className="login-screen">
      <div className="login-box" style={{ maxWidth: 420 }}>
        <h2>{authed ? "Manage movies" : "Admin login"}</h2>
        <p role="status">{message}</p>
        {!authed ? (
          <form onSubmit={login} style={{ display: "contents" }}>
            <label>
              Password
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </label>
            <button className="action">Log in</button>
          </form>
        ) : (
          <>
            <form onSubmit={save} style={{ display: "contents" }}>
              {Object.keys(empty).map((k) => (
                <label key={k}>
                  {labels[k]}
                  <input
                    type={k === "year" ? "number" : "text"}
                    value={form[k]}
                    required={required.includes(k)}
                    onChange={(e) => setForm({ ...form, [k]: e.target.value })}
                  />
                </label>
              ))}
              <button className="action">{editing ? "Save changes" : "Add movie"}</button>
              {editing && (
                <button type="button" className="link" onClick={reset}>
                  Cancel editing
                </button>
              )}
            </form>
            {movies.map((m) => (
              <div key={m.id}>
                {m.title}{" "}
                <button className="link" onClick={() => edit(m)}>Edit</button>
                <button className="link" onClick={() => remove(m)}>Delete</button>
              </div>
            ))}
          </>
        )}
        <button className="link" onClick={logout}>
          Back to movies (logs out)
        </button>
      </div>
    </div>
  );
}