import { useState } from "react";
import "./Login.css";
import { loginAdmin, setToken } from "./api";

export default function Login({ onSuccess }) {
  const [open, setOpen] = useState(false);
  const [message, setMessage] = useState("");
  const [show, setShow] = useState(false);
  const [loading, setLoading] = useState(false);

  async function submit(e) {
    e.preventDefault();
    const form = new FormData(e.target);
    const password = String(form.get("password") ?? "");

    setMessage("");
    setLoading(true);
    try {
      const { token } = await loginAdmin(password);
      setToken(token);
      setMessage("Logged in.");
      onSuccess?.();
      setOpen(false);
    } catch (err) {
      setMessage(err.message || "Login failed.");
    } finally {
      setLoading(false);
    }
  }

  function close() {
    setOpen(false);
    setMessage("");
  }

  return (
    <>
      <button className="action login-open" onClick={() => setOpen(true)}>
        Admin log in
      </button>
      {open && (
        <div className="login-screen">
          <form className="login-box" onSubmit={submit}>
            <h2>Admin log in</h2>
            <label>
              Password
              <input
                name="password"
                type={show ? "text" : "password"}
                required
                autoComplete="current-password"
              />
            </label>
            <button
              type="button"
              className="link"
              onClick={() => setShow(!show)}
            >
              {show ? "Hide password" : "Show password"}
            </button>
            <button className="action" type="submit" disabled={loading}>
              {loading ? "Logging in..." : "Log in"}
            </button>
            <p role="status">{message}</p>
            <button type="button" className="link" onClick={close}>
              Back to movies
            </button>
          </form>
        </div>
      )}
    </>
  );
}