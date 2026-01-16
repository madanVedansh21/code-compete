import React, { useState, useEffect } from "react";
import { useAuth } from "../../context/AuthContext";

export default function Streak() {
  const { user } = useAuth();
  const [streakCount, setStreakCount] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user?.id) {
      fetch(`/api/user/${user.id}/streak`, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${user.token}`,
        },
      })
        .then((response) => response.json())
        .then((data) => {
          setStreakCount(data.streak || 0);
          setLoading(false);
        })
        .catch((error) => {
          console.error("Error fetching streak:", error);
          setStreakCount(0);
          setLoading(false);
        });
    } else {
      // If no user, just show 0 and stop loading
      setLoading(false);
    }
  }, [user]);

  if (loading) {
    return (
      <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-slate-700/30">
        <div className="w-6 h-6 animate-pulse bg-slate-600 rounded"></div>
        <span className="pixel-font text-sm text-slate-400">...</span>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-slate-700/30 hover:bg-slate-700/40 transition-colors">
      <img
        src="/streak-img.png"
        alt="Streak"
        className="w-6 h-6 object-contain"
        onError={(e) => {
          e.target.style.display = "none";
        }}
      />
      <span className="pixel-font text-sm text-amber-400 font-semibold">
        {streakCount}
      </span>
    </div>
  );
}
