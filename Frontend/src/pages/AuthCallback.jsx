import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function AuthCallback() {
  const navigate = useNavigate();

  useEffect(async () => {
    // Parse URL for token and user data after OAuth redirect
    const params = new URLSearchParams(window.location.search);
    const token = params.get("token");

    if (token) {
      try {
        const apiBaseUrl = import.meta.env.BACKEND_BASE_URL;
        const response = await fetch(`${apiBaseUrl}/api/user/getuser`, {
          headers: { Authorization: `Bearer ${token}` },
        });

        const userObj = await response.json();
        const { setUser } = useAuth();
        setUser(userObj);
        navigate("/home"); // Redirect to home or dashboard
      } catch (error) {
        console.error("Failed to parse user data:", error);
        navigate("/");
      }
    } else {
      // No token found, redirect to home
      navigate("/");
    }
  }, [navigate]);

  return (
    <div className="flex items-center justify-center h-screen">
      <div className="text-white text-xl">Logging you in...</div>
    </div> // todo make this a better loading screen with animation
  );
}
