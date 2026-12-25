import { Navigate } from "react-router-dom";
import { useAuth } from "./AuthContext";

const homeByRole = {
  ADMIN: "/admin",
  EMPLOYER: "/employer",
  APPLICANT: "/applicant",
};

export default function ProtectedRoute({ role, children }) {
  const { user } = useAuth();

  // Not logged in: go to the login page
  if (!user) {
    return <Navigate to="/login" replace />;
  }

  // Logged in, but the wrong role: go to the user's own dashboard
  if (role && user.role !== role) {
    return <Navigate to={homeByRole[user.role] || "/login"} replace />;
  }

  return children;
}