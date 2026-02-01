import { createContext, useContext, useEffect, useState, useRef } from "react";
import api from "../services/api";
import { logoutRequest } from "../services/auth";

const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [ready, setReady] = useState(false);
  const mountedRef = useRef(true);
  const initializedRef = useRef(false);

  const fetchUser = async () => {
    // Skip if already initialized (user was set from login)
    if (initializedRef.current) {
      setLoading(false);
      setReady(true);
      return;
    }

    try {
      const { data } = await api.get("/me");
      if (mountedRef.current) {
        setUser(data);
        initializedRef.current = true;
      }
    } catch {
      if (mountedRef.current) {
        setUser(null);
      }
    } finally {
      if (mountedRef.current) {
        setLoading(false);
        setReady(true);
        initializedRef.current = true;
      }
    }
  };

  // Updated setUser that also sets ready=true
  const updateUser = (userData) => {
    setUser(userData);
    initializedRef.current = true;
    setLoading(false);
    setReady(true);
  };

  // Refresh user data from server (useful after permissions/roles update)
  const refreshUser = async () => {
    try {
      const { data } = await api.get("/me");
      if (mountedRef.current) {
        setUser(data);
        initializedRef.current = true;
      }
    } catch {
      // If fails, keep current user data
    }
  };

  const logout = async () => {
    try {
      await logoutRequest();
    } catch {
      // Ignore logout API errors
    } finally {
      localStorage.removeItem("token");
      setUser(null);
      initializedRef.current = false;
      setLoading(false);
      setReady(true);
    }
  };

  useEffect(() => {
    mountedRef.current = true;
    fetchUser();
    return () => {
      mountedRef.current = false;
    };
  }, []);

return (
    <AuthContext.Provider value={{ user, loading, setUser: updateUser, ready, logout, refreshUser }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
