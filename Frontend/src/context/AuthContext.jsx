import { createContext, useContext, useState, useEffect } from "react";
import { jwtDecode } from "jwt-decode";

/*
 * AuthContext - User Authentication State Management
 *
 * Usage in any component:
 *
 * import { useAuth } from '../context/AuthContext';
 *
 * function MyComponent() {
 *   const { user, login, logout, loading } = useAuth();
 *
 *   // Check if user is logged in
 *   if (loading) return <div>Loading...</div>;
 *   if (!user) return <div>Please log in</div>;
 *
 *   // Access user data
 *   return <div>Welcome {user.name}</div>;
 * }
 */

const AuthContext = createContext();

// this is a different function that we made and exporting from this file this has nothing to do with to create context
//  it is just to check and wrap the children with the AuthContext and provided value ie AuthContext.Provider
export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Check for existing session on mount
  useEffect(() => {
    const checkAuth = async () => {
      const token = localStorage.getItem("token");

      if (token) {
        const decoded = jwtDecode(token);
        const now = Date.now() / 1000; // seconds
        if (decoded.exp && decoded.exp > now) {
          // Token is valid, fetch user from backend
          try {
            const baseUrl =
              import.meta.env.VITE_BACKEND_URL || "http://localhost:8000";
            const res = await fetch(`${baseUrl}/api/user/getuser`, {
              headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${token}`,
              },
            });
            if (res.ok) {
              const data = await res.json();
              if (data.success && data.data) {
                setUser(data.data);
              } else {
                setUser(null);
              }
            } else {
              setUser(null);
            }
          } catch (err) {
            setUser(null);
          }
        } else {
          // Token expired, remove it
          localStorage.removeItem("token");
          setUser(null);
        }
      } else {
        setUser(null);
      }
      setLoading(false);
    };

    checkAuth();
  }, []);

  const completeAuthSession = (token, userData = null) => {
    localStorage.setItem("token", token);
    const secureFlag = window.location.protocol === "https:" ? "; secure" : "";
    document.cookie = `token=${token}; path=/${secureFlag}; samesite=strict`;
    if (userData) {
      setUser(userData);
    }
  };

  const logout = async () => {
    try {
      const baseUrl =
        import.meta.env.VITE_BACKEND_URL || "http://localhost:8000";
      await fetch(`${baseUrl}/auth/logout`, {
        method: "POST",
        credentials: "include",
      });
    } catch {
      // Ignore network errors on logout; still clear local session
    }
    localStorage.removeItem("token");
    document.cookie = "token=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/";
    setUser(null);
  };

  const value = {
    user,
    setUser,
    loading,
    completeAuthSession,
    logout,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}

export function AuthCallback() {
  const navigate = useNavigate();
  const { setUser } = useAuth();

  useEffect(() => {
    // ...fetch token from URL or backend...
    // localStorage.setItem("token", token);
    // setUser(user); // optional, AuthContext will fetch user anyway

    // Redirect to home page after login
    navigate("/dashboard"); // or "/dashboard"
  }, [navigate, setUser]);

  return <div>Logging you in...</div>;
}
