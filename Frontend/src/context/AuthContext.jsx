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
          // Token is valid, user is logged in
        } else {
          // Token expired, remove it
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
