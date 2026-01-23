import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function AuthCallback() {
  const navigate = useNavigate();
  const { setUser } = useAuth();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchUser = async () => {
      const params = new URLSearchParams(window.location.search);
      const token = params.get("token");

      if (token) {
        try {
          // console.log("Token received from URL:", token); // working till here
          // Store token in both localStorage and cookie
          localStorage.setItem("token", token);
          document.cookie = `token=${token}; path=/; secure=${location.protocol === "https:"}; samesite=strict`;
          const apiBaseUrl =
            import.meta.env.VITE_BACKEND_URL || "http://localhost:8000";
          // console.log("Fetching user from:", `${apiBaseUrl}/api/user/getuser`);
          const response = await fetch(`${apiBaseUrl}/api/user/getuser`, {
            headers: { Authorization: `Bearer ${token}` },
            credentials: "include", // Important: allows cookies to be sent/received
          });
          // console.log("Response status kya yaha se a rha ? :", response.status);
          if (!response.ok) {
            const errorText = await response.text();
            console.error("Backend error:", errorText);
            throw new Error("Failed to fetch user");
          }
          const userObj = await response.json();
          // console.log("User fetched successfully:", userObj);
          if (userObj.success && userObj.data) {
            setUser(userObj.data);
          } else {
            setUser(null);
          }
          setLoading(false);
          navigate("/dashboard");
        } catch (err) {
          console.error("Error in AuthCallback:", err);
          setError("Failed to log in. Please try again.");
          setLoading(false);
          setTimeout(() => navigate("/"), 2000);
        }
      } else {
        setError("No token found. Redirecting...");
        setLoading(false);
        setTimeout(() => navigate("/"), 2000);
      }
    };
    fetchUser();
    // eslint-disable-next-line
  }, [navigate, setUser]);

  return (
    <div className="flex items-center justify-center h-screen bg-linear-to-br from-blue-700 to-blue-400">
      <div className="text-white text-xl flex flex-col items-center">
        {loading && (
          <>
            <svg
              className="animate-spin h-10 w-10 mb-4 text-white"
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
            >
              <circle
                className="opacity-25"
                cx="12"
                cy="12"
                r="10"
                stroke="currentColor"
                strokeWidth="4"
              ></circle>
              <path
                className="opacity-75"
                fill="currentColor"
                d="M4 12a8 8 0 018-8v8z"
              ></path>
            </svg>
            Logging you in...
          </>
        )}
        {error && <div className="text-red-200">{error}</div>}
      </div>
    </div>
  );
}
