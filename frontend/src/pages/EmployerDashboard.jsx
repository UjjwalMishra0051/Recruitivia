import { useEffect, useState } from "react";
import api from "../api";
import { useAuth } from "../AuthContext";

const emptyForm = { title: "", description: "", location: "" };

const statusColor = {
  APPLIED: "gray",
  SHORTLISTED: "green",
  REJECTED: "crimson",
};

export default function EmployerDashboard() {
  const { user, logout } = useAuth();
  const [jobs, setJobs] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [selectedJob, setSelectedJob] = useState(null);
  const [applicants, setApplicants] = useState([]);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(true);

  const loadJobs = async () => {
    try {
      const res = await api.get("/jobs/mine");
      setJobs(res.data);
    } catch {
      setMessage("Could not load your jobs. Is the backend running?");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadJobs();
  }, []);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  // Create a new job, or save changes when editing
  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage("");
    try {
      if (editingId) {
        await api.put(`/jobs/${editingId}`, form);
        setMessage("Job updated.");
      } else {
        await api.post("/jobs", form);
        setMessage("Job posted.");
      }
      setForm(emptyForm);
      setEditingId(null);
      await loadJobs();
    } catch (err) {
      const code = err.response?.status;
      if (code === 400) setMessage("Please check the fields. Title and description are required.");
      else if (code === 403) setMessage("You can only change your own jobs.");
      else setMessage("Could not save the job. Please try again.");
    }
  };

  const startEdit = (job) => {
    setEditingId(job.id);
    setForm({
      title: job.title,
      description: job.description,
      location: job.location || "",
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const cancelEdit = () => {
    setEditingId(null);
    setForm(emptyForm);
  };

  const closeJob = async (id) => {
    setMessage("");
    try {
      await api.patch(`/jobs/${id}/close`);
      setMessage("Job closed.");
      await loadJobs();
    } catch {
      setMessage("Could not close the job.");
    }
  };

  const viewApplicants = async (job) => {
    setMessage("");
    setSelectedJob(job);
    try {
      const res = await api.get(`/jobs/${job.id}/applications`);
      setApplicants(res.data);
    } catch {
      setApplicants([]);
      setMessage("Could not load applicants.");
    }
  };

  const updateStatus = async (applicationId, status) => {
    setMessage("");
    try {
      await api.patch(`/applications/${applicationId}/status`, { status });
      await viewApplicants(selectedJob);
    } catch {
      setMessage("Could not update the status.");
    }
  };

  return (
    <div style={{ maxWidth: 800, margin: "0 auto", padding: 20 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <h2>Employer dashboard</h2>
        <div>
          <span style={{ marginRight: 12 }}>Hi, {user.name}</span>
          <button onClick={logout}>Logout</button>
        </div>
      </div>

      {message && <p><b>{message}</b></p>}

      <h3>{editingId ? "Edit job" : "Post a new job"}</h3>
      <form onSubmit={handleSubmit} style={{ display: "grid", gap: 10, marginBottom: 24 }}>
        <input
          name="title"
          placeholder="Job title"
          maxLength={150}
          value={form.title}
          onChange={handleChange}
          required
        />
        <textarea
          name="description"
          placeholder="Job description"
          rows={4}
          maxLength={2000}
          value={form.description}
          onChange={handleChange}
          required
        />
        <input
          name="location"
          placeholder="Location (optional)"
          maxLength={100}
          value={form.location}
          onChange={handleChange}
        />
        <div>
          <button type="submit">{editingId ? "Save changes" : "Post job"}</button>
          {editingId && (
            <button type="button" onClick={cancelEdit} style={{ marginLeft: 8 }}>
              Cancel
            </button>
          )}
        </div>
      </form>

      <h3>My jobs</h3>
      {loading && <p>Loading...</p>}
      {!loading && jobs.length === 0 && <p>You have not posted any job yet.</p>}
      {jobs.map((job) => (
        <div key={job.id} style={{ border: "1px solid #ccc", borderRadius: 8, padding: 12, marginBottom: 10 }}>
          <h4 style={{ margin: 0 }}>
            {job.title}{" "}
            <small style={{ color: job.status === "OPEN" ? "green" : "gray" }}>[{job.status}]</small>
          </h4>
          <small>{job.location || "Location not given"}</small>
          <p>{job.description}</p>
          <button onClick={() => viewApplicants(job)}>View applicants</button>{" "}
          <button onClick={() => startEdit(job)}>Edit</button>{" "}
          {job.status === "OPEN" && <button onClick={() => closeJob(job.id)}>Close</button>}
        </div>
      ))}

      {selectedJob && (
        <div style={{ marginTop: 24 }}>
          <h3>Applicants for: {selectedJob.title}</h3>
          {applicants.length === 0 && <p>No applicants yet.</p>}
          {applicants.length > 0 && (
            <table border="1" cellPadding="8" style={{ borderCollapse: "collapse", width: "100%" }}>
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {applicants.map((a) => (
                  <tr key={a.id}>
                    <td>{a.applicantName}</td>
                    <td>{a.applicantEmail}</td>
                    <td style={{ color: statusColor[a.status], fontWeight: "bold" }}>{a.status}</td>
                    <td>
                      <button onClick={() => updateStatus(a.id, "SHORTLISTED")}>Shortlist</button>{" "}
                      <button onClick={() => updateStatus(a.id, "REJECTED")}>Reject</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}
    </div>
  );
}