import { Routes, Route, Navigate } from "react-router-dom";
import { useAuth } from "./AuthContext";
import ProtectedRoute from "./ProtectedRoute";
import Login from "./pages/Login";
import Register from "./pages/Register";

// Temporary dashboard. We replace it with the real pages later.
function TempDashboard({ title }) {
  const { user, logout } = useAuth();
  return (
    <div style={{ padding: 20 }}>
      <h2>{title}</h2>
      <p>
        Welcome, {user.name} ({user.role})
      </p>
      <button onClick={logout}>Logout</button>
    </div>
  );
}

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />

      <Route
        path="/applicant"
        element={
          <ProtectedRoute role="APPLICANT">
            <TempDashboard title="Applicant dashboard" />
          </ProtectedRoute>
        }
      />
      <Route
        path="/employer"
        element={
          <ProtectedRoute role="EMPLOYER">
            <TempDashboard title="Employer dashboard" />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin"
        element={
          <ProtectedRoute role="ADMIN">
            <TempDashboard title="Admin dashboard" />
          </ProtectedRoute>
        }
      />

      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  );
}