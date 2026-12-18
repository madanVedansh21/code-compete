import { createContext, useContext, useEffect, useRef, useState } from "react";
import { jwtDecode } from "jwt-decode";

const AuthContext = createContext();
const apiBaseUrl = import.meta.env.VITE_BACKEND_URL || "http://localhost:8000";

function expiresAt(token) {
  try {
    return jwtDecode(token).exp * 1000 || 0;
  } catch {
    return 0;
  }
}

function storeToken(token) {
  if (token) {
    localStorage.setItem("token", token);
  } else {
    localStorage.removeItem("token");
  }
}

async function refreshToken(signal) {
  const response = await fetch(`${apiBaseUrl}/auth/refresh`, {
    method: "POST",
    credentials: "include",
    signal,
  });
  if (!response.ok) return null;
  const data = await response.json();
  return data.accessToken;
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [loading, setLoading] = useState(true);
  const sessionVersion = useRef(0);

  useEffect(() => {
    const controller = new AbortController();
    const version = sessionVersion.current;

    async function checkAuth() {
      const stored = localStorage.getItem("token");
      try {
        const accessToken = expiresAt(stored) > Date.now()
          ? stored
          : await refreshToken(controller.signal);
        if (controller.signal.aborted || version !== sessionVersion.current) return;

        if (!accessToken) {
          storeToken(null);
          return;
        }

        const response = await fetch(`${apiBaseUrl}/api/user/getuser`, {
          headers: { Authorization: `Bearer ${accessToken}` },
          signal: controller.signal,
        });
        if (!response.ok) return;
        const data = await response.json();
        if (controller.signal.aborted || version !== sessionVersion.current) return;
        storeToken(accessToken);
        setToken(accessToken);
        setUser(data.data);
      } catch {
        if (!controller.signal.aborted && version === sessionVersion.current) {
          setUser(null);
        }
      } finally {
        if (!controller.signal.aborted && version === sessionVersion.current) {
          setLoading(false);
        }
      }
    }

    checkAuth();
    return () => controller.abort();
  }, []);

  useEffect(() => {
    if (!token) return;
    const controller = new AbortController();
    const version = sessionVersion.current;
    let timer;

    async function renew() {
      try {
        const nextToken = await refreshToken(controller.signal);
        if (controller.signal.aborted || version !== sessionVersion.current) return;
        storeToken(nextToken);
        setToken(nextToken);
        if (!nextToken) setUser(null);
      } catch {
        if (controller.signal.aborted || version !== sessionVersion.current) return;
        timer = setTimeout(renew, 5000);
      }
    }

    const remaining = expiresAt(token) - Date.now();
    timer = setTimeout(renew, Math.max(1000, remaining - 30_000));
    return () => {
      controller.abort();
      clearTimeout(timer);
    };
  }, [token]);

  function completeAuthSession(accessToken, userData = null) {
    sessionVersion.current++;
    storeToken(accessToken);
    setToken(accessToken);
    if (userData) setUser(userData);
    setLoading(false);
  }

  async function logout() {
    sessionVersion.current++;
    storeToken(null);
    setToken(null);
    setUser(null);
    try {
      await fetch(`${apiBaseUrl}/auth/logout`, {
        method: "POST",
        credentials: "include",
      });
    } catch {
      // The local session is already cleared.
    }
  }

  return (
    <AuthContext.Provider value={{ user, setUser, loading, completeAuthSession, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used within an AuthProvider");
  return context;
}
