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
        try {
          const decoded = jwtDecode(token);
          const now = Date.now() / 1000;

          if (decoded.exp && decoded.exp > now) {
            // Token is valid, fetch user details
            // Use VITE_BACKEND_URL from env or fallback
            const apiBaseUrl = import.meta.env.VITE_BACKEND_URL || "http://localhost:8000";

            const response = await fetch(`${apiBaseUrl}/api/user/getuser`, {
              headers: { Authorization: `Bearer ${token}` },
            });

            if (response.ok) {
              const userObj = await response.json();
              setUser(userObj);
            } else {
              // Token might be valid format but invalid on server (e.g. user deleted)
              console.error("Token valid but user fetch failed");
              localStorage.removeItem("token");
            }
          } else {
            // Token expired
            localStorage.removeItem("token");
          }
        } catch (error) {
          console.error("Auth initialization error:", error);
          localStorage.removeItem("token");
        }
      }

      setLoading(false);
    };

    checkAuth();
  }, []);

  const value = {
    user,
    setUser,
    loading,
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
