import { createContext, useContext, useEffect, useMemo, useState } from "react";
import api from "../api/axios";

const AuthContext = createContext(null);
const USER_STORAGE_KEY = "auth_user";

const normalizeUser = (user) => {
  if (!user) {
    return null;
  }

  const normalizedRole = typeof user.role === "string" ? user.role.toLowerCase() : "user";

  return {
    ...user,
    role: normalizedRole
  };
};

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const initialize = async () => {
      const token = localStorage.getItem("token");
      const cachedUser = localStorage.getItem(USER_STORAGE_KEY);

      if (cachedUser) {
        try {
          setUser(normalizeUser(JSON.parse(cachedUser)));
        } catch (error) {
          localStorage.removeItem(USER_STORAGE_KEY);
        }
      }

      if (!token) {
        localStorage.removeItem(USER_STORAGE_KEY);
        setLoading(false);
        return;
      }

      try {
        const response = await api.get("/api/protected");
        const nextUser = normalizeUser(response.data.user || null);
        setUser(nextUser);
        if (nextUser) {
          localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(nextUser));
        }
      } catch (error) {
        localStorage.removeItem("token");
        localStorage.removeItem(USER_STORAGE_KEY);
        setUser(null);
      } finally {
        setLoading(false);
      }
    };

    initialize();
  }, []);

  const login = async (email, password) => {
    const response = await api.post("/api/auth/login", { email, password });
    const { token, user: authenticatedUserRaw } = response.data;
    const authenticatedUser = normalizeUser(authenticatedUserRaw);

    localStorage.setItem("token", token);
    localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(authenticatedUser));
    setUser(authenticatedUser);
    return response.data;
  };

  const register = async (name, email, password, role = "user") => {
    const response = await api.post("/api/auth/register", { name, email, password, role });
    const { token, user: createdUserRaw } = response.data;
    const createdUser = normalizeUser(createdUserRaw);

    localStorage.setItem("token", token);
    localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(createdUser));
    setUser(createdUser);
    return response.data;
  };

  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem(USER_STORAGE_KEY);
    setUser(null);
  };

  const value = useMemo(
    () => ({
      user,
      role: user?.role || null,
      isAdmin: user?.role === "admin",
      isUser: user?.role === "user",
      loading,
      isAuthenticated: Boolean(user),
      login,
      register,
      logout
    }),
    [user, loading]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within AuthProvider");
  }
  return context;
}
