import { useEffect, useState } from "react";
import api from "../api";
import { useAuth } from "../AuthContext";

const statusColor = {
  APPLIED: "gray",
  SHORTLISTED: "green",
  REJECTED: "crimson",
};

export default function ApplicantDashboard() {
  const { user, logout } = useAuth();
  const [jobs, setJobs] = useState([]);
  const [applications, setApplications] = useState([]);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(true);

  const loadData = async () => {
    try {
      const [jobsRes, appsRes] = await Promise.all([
        api.get("/jobs"),
        api.get("/applications/mine"),
      ]);
      setJobs(jobsRes.data);
      setApplications(appsRes.data);
    } catch {
      setMessage("Could not load data. Is the backend running?");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const apply = async (jobId) => {
    setMessage("");
    try {
      await api.post(`/jobs/${jobId}/apply`);
      setMessage("Applied successfully!");
      await loadData();
    } catch (err) {
      const code = err.response?.status;
      if (code === 409) setMessage("You already applied for this job.");
      else if (code === 400) setMessage("This job is closed.");
      else setMessage("Could not apply. Please try again.");
    }
  };

  const appliedJobIds = applications.map((a) => a.jobId);

  return (
    <div style={{ maxWidth: 800, margin: "0 auto", padding: 20 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <h2>Applicant dashboard</h2>
        <div>
          <span style={{ marginRight: 12 }}>Hi, {user.name}</span>
          <button onClick={logout}>Logout</button>
        </div>
      </div>

      {message && <p><b>{message}</b></p>}
      {loading && <p>Loading...</p>}

      <h3>Open jobs</h3>
      {!loading && jobs.length === 0 && <p>No open jobs right now.</p>}
      {jobs.map((job) => (
        <div key={job.id} style={{ border: "1px solid #ccc", borderRadius: 8, padding: 12, marginBottom: 10 }}>
          <h4 style={{ margin: 0 }}>{job.title}</h4>
          <small>
            {job.employerName} | {job.location || "Location not given"}
          </small>
          <p>{job.description}</p>
          <button onClick={() => apply(job.id)} disabled={appliedJobIds.includes(job.id)}>
            {appliedJobIds.includes(job.id) ? "Applied" : "Apply"}
          </button>
        </div>
      ))}

      <h3>My applications</h3>
      {!loading && applications.length === 0 && <p>You have not applied to any job yet.</p>}
      {applications.length > 0 && (
        <table border="1" cellPadding="8" style={{ borderCollapse: "collapse", width: "100%" }}>
          <thead>
            <tr>
              <th>Job</th>
              <th>Applied on</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {applications.map((a) => (
              <tr key={a.id}>
                <td>{a.jobTitle}</td>
                <td>{new Date(a.appliedAt).toLocaleDateString()}</td>
                <td style={{ color: statusColor[a.status], fontWeight: "bold" }}>{a.status}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}