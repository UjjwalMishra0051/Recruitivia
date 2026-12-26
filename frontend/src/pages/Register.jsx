import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../api";
import { useAuth } from "../AuthContext";

const homeByRole = {
  ADMIN: "/admin",
  EMPLOYER: "/employer",
  APPLICANT: "/applicant",
};

export default function Register() {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    role: "APPLICANT",
  });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await api.post("/auth/register", form);
    } catch (err) {
      if (!err.response) {
        setError("Cannot reach the server. Is the backend running?");
      } else if (err.response.status === 409) {
        setError("This email is already registered");
      } else if (err.response.status === 400) {
        setError("Please check your details. Password must be 6 to 72 characters.");
      } else {
        setError("Something went wrong. Please try again.");
      }
      setLoading(false);
      return;
    }

    // Account created: log in automatically and open the dashboard
    try {
      const user = await login(form.email, form.password);
      navigate(homeByRole[user.role] || "/");
    } catch {
      navigate("/login");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ maxWidth: 360, margin: "60px auto", padding: 20 }}>
      <h2>Create your Recruitivia account</h2>
      <form onSubmit={handleSubmit} style={{ display: "grid", gap: 12 }}>
        <input
          name="name"
          placeholder="Full name"
          value={form.name}
          onChange={handleChange}
          required
        />
        <input
          name="email"
          type="email"
          placeholder="Email"
          value={form.email}
          onChange={handleChange}
          required
        />
        <input
          name="password"
          type="password"
          placeholder="Password (6 to 72 characters)"
          minLength={6}
          maxLength={72}
          value={form.password}
          onChange={handleChange}
          required
        />
        <select name="role" value={form.role} onChange={handleChange}>
          <option value="APPLICANT">I am looking for a job (Applicant)</option>
          <option value="EMPLOYER">I want to hire (Employer)</option>
        </select>
        <button type="submit" disabled={loading}>
          {loading ? "Creating account..." : "Register"}
        </button>
      </form>
      {error && <p style={{ color: "crimson" }}>{error}</p>}
      <p>
        Already have an account? <Link to="/login">Login</Link>
      </p>
    </div>
  );
}