import { createContext, useContext, useState } from "react";
import api from "./api";

const AuthContext = createContext(null);

// On page refresh, read the saved user from the browser's memory
function loadUser() {
  try {
    const saved = localStorage.getItem("user");
    return saved ? JSON.parse(saved) : null;
  } catch {
    return null;
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(loadUser);

  const login = async (email, password) => {
    const res = await api.post("/auth/login", { email, password });
    const { token, name, email: userEmail, role } = res.data;
    const userData = { name, email: userEmail, role };

    localStorage.setItem("token", token);
    localStorage.setItem("user", JSON.stringify(userData));
    setUser(userData);
    return userData;
  };

  const logout = async () => {
    try {
      await api.post("/auth/logout");
    } catch {
      // even if the server call fails, we still clear the local login
    }
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}