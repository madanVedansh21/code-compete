import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function AuthCallback() {
  const navigate = useNavigate();
  const { setUser } = useAuth(); // Moved to top level
  const [error, setError] = useState(null);

  useEffect(() => {
    // Parse URL for token and user data after OAuth redirect
    const params = new URLSearchParams(window.location.search);
    const token = params.get("token");

    const fetchUser = async () => {
      if (token) {
        try {
          // Use VITE_BACKEND_URL from env or fallback to localhost
          const apiBaseUrl = import.meta.env.VITE_BACKEND_URL || "http://localhost:8000";

          const response = await fetch(`${apiBaseUrl}/api/user/getuser`, {
            headers: { Authorization: `Bearer ${token}` },
          });

          if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
          }

          const userObj = await response.json();
          // setUser is now available from closure scope
          localStorage.setItem("token", token); // Persist token for session
          setUser(userObj);
          navigate("/home"); // Redirect to home or dashboard
        } catch (error) {
          console.error("Failed to parse user data:", error);
          setError(error.message || "Failed to fetch user data.");
        }
      } else {
        // No token found
        setError("No access token found in URL.");
      }
    };

    fetchUser();
  }, [navigate]);

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center h-screen text-white">
        <h2 className="text-2xl font-bold mb-4 text-red-500">Login Failed</h2>
        <p className="mb-6">{error}</p>
        <button
          onClick={() => navigate("/auth")}
          className="px-6 py-2 bg-emerald-500 rounded hover:bg-emerald-600 transition-colors"
        >
          Return to Login
        </button>
      </div>
    );
  }

  return (
    <div className="flex items-center justify-center h-screen">
      <div className="text-white text-xl">Logging you in...</div>
    </div> // todo make this a better loading screen with animation
  );
}
