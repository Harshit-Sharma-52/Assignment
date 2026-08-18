import { createContext, useContext, useState, useEffect } from "react";
import api from "../services/api.js";

const AuthContext = createContext(null);

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [employee, setEmployee] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) {
      setLoading(false);
      return;
    }
    api
      .get("/auth/me")
      .then((res) => {
        setUser(res.data.data.user);
        setEmployee(res.data.data.employee);
      })
      .catch(() => {
        localStorage.removeItem("token");
        setUser(null);
        setEmployee(null);
      })
      .finally(() => setLoading(false));
  }, []);

  const login = async (email, password) => {
    const res = await api.post("/auth/login", { email, password });
    const { token, user, employee } = res.data.data;
    localStorage.setItem("token", token);
    setUser(user);
    setEmployee(employee);
    return user;
  };

  const register = async (payload) => {
    const res = await api.post("/auth/register", payload);
    const { token, user, employee } = res.data.data;
    localStorage.setItem("token", token);
    setUser(user);
    setEmployee(employee);
    return user;
  };

  const logout = async () => {
    try {
      await api.post("/auth/logout");
    } catch (e) {
      // ignore
    }
    localStorage.removeItem("token");
    setUser(null);
    setEmployee(null);
  };

  return (
    <AuthContext.Provider
      value={{ user, employee, loading, login, register, logout }}
    >
      {children}
    </AuthContext.Provider>
  );
};
