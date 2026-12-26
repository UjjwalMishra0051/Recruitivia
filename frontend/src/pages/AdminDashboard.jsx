import { useEffect, useState } from "react";
import api from "../api";
import { useAuth } from "../AuthContext";

export default function AdminDashboard() {
  const { user, logout } = useAuth();
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [jobs, setJobs] = useState([]);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(true);

  const loadData = async () => {
    try {
      const [statsRes, usersRes, jobsRes] = await Promise.all([
        api.get("/admin/stats"),
        api.get("/admin/users"),
        api.get("/jobs"),
      ]);
      setStats(statsRes.data);
      setUsers(usersRes.data);
      setJobs(jobsRes.data);
    } catch {
      setMessage("Could not load data. Is the backend running?");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const deleteJob = async (job) => {
    const ok = window.confirm(
      `Delete "${job.title}" and all its applications? This cannot be undone.`
    );
    if (!ok) return;

    setMessage("");
    try {
      await api.delete(`/admin/jobs/${job.id}`);
      setMessage("Job deleted.");
      await loadData();
    } catch {
      setMessage("Could not delete the job.");
    }
  };

  const statCards = stats
    ? [
        { label: "Users", value: stats.totalUsers },
        { label: "Jobs", value: stats.totalJobs },
        { label: "Open jobs", value: stats.openJobs },
        { label: "Applications", value: stats.totalApplications },
      ]
    : [];

  return (
    <div style={{ maxWidth: 800, margin: "0 auto", padding: 20 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <h2>Admin dashboard</h2>
        <div>
          <span style={{ marginRight: 12 }}>Hi, {user.name}</span>
          <button onClick={logout}>Logout</button>
        </div>
      </div>

      {message && <p><b>{message}</b></p>}
      {loading && <p>Loading...</p>}

      <div style={{ display: "flex", gap: 12, flexWrap: "wrap", marginBottom: 24 }}>
        {statCards.map((c) => (
          <div
            key={c.label}
            style={{ border: "1px solid #ccc", borderRadius: 8, padding: "12px 20px", minWidth: 120, textAlign: "center" }}
          >
            <div style={{ fontSize: 28, fontWeight: "bold" }}>{c.value}</div>
            <div>{c.label}</div>
          </div>
        ))}
      </div>

      <h3>Users</h3>
      <table border="1" cellPadding="8" style={{ borderCollapse: "collapse", width: "100%", marginBottom: 24 }}>
        <thead>
          <tr>
            <th>ID</th>
            <th>Name</th>
            <th>Email</th>
            <th>Role</th>
          </tr>
        </thead>
        <tbody>
          {users.map((u) => (
            <tr key={u.id}>
              <td>{u.id}</td>
              <td>{u.name}</td>
              <td>{u.email}</td>
              <td>{u.role}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <h3>Open jobs</h3>
      {!loading && jobs.length === 0 && <p>No open jobs.</p>}
      {jobs.map((job) => (
        <div key={job.id} style={{ border: "1px solid #ccc", borderRadius: 8, padding: 12, marginBottom: 10 }}>
          <h4 style={{ margin: 0 }}>{job.title}</h4>
          <small>
            {job.employerName} | {job.location || "Location not given"}
          </small>
          <p>{job.description}</p>
          <button onClick={() => deleteJob(job)} style={{ color: "crimson" }}>
            Delete
          </button>
        </div>
      ))}
    </div>
  );
}