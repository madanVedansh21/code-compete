import React, { useState, useEffect } from "react";
import { useAuth } from "../../context/AuthContext";

export default function Streak() {
  const { user } = useAuth();
  const [streakData, setStreakData] = useState({ streakCount: 0 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStreak = async () => {
      if (!user?._id) {
        setLoading(false);
        return;
      }

      try {
        const apiBaseUrl =
          import.meta.env.VITE_BACKEND_URL || "http://localhost:8000";
        const token = localStorage.getItem("token");

        const response = await fetch(
          `${apiBaseUrl}/api/user/${user._id}/streak`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
            credentials: "include",
          },
        );

        if (!response.ok) {
          throw new Error("Failed to fetch streak");
        }

        const result = await response.json();
        if (result.success) {
          setStreakData(result.data);
        }
      } catch (error) {
        console.error("Error fetching streak:", error);
        setStreakData({ streakCount: 0 });
      } finally {
        setLoading(false);
      }
    };

    fetchStreak();
  }, [user]);

  if (loading) {
    return (
      <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-slate-800/50 min-w-[70px]">
        <div className="w-5 h-5 animate-pulse bg-slate-700 rounded"></div>
        <span className="font-mono text-xs text-slate-500">...</span>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-slate-800/50 hover:bg-slate-800 transition-colors shrink-0 border border-slate-700/50 hover:border-slate-700">
      <img
        src="/streak-img.png"
        alt="Streak"
        className="w-4 h-4 object-contain shrink-0"
        onError={(e) => {
          e.target.style.display = "none";
        }}
      />
      <span className="font-mono text-xs text-amber-500 font-bold whitespace-nowrap">
        {streakData.streakCount || 0}
      </span>
    </div>
  );
}
