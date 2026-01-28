import React, { useState, useEffect } from "react";
import { Calendar, Flame } from "lucide-react";

export default function Heatmap({ userId }) {
  const [activityData, setActivityData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchActivityData = async () => {
      if (!userId) return;

      try {
        setLoading(true);
        setError(null);

        const apiBaseUrl =
          import.meta.env.VITE_BACKEND_URL || "http://localhost:8000";
        const token = localStorage.getItem("token");

        const res = await fetch(
          `${apiBaseUrl}/api/user/matches-per-day/${userId}`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
            credentials: "include",
          },
        );

        if (!res.ok) {
          throw new Error("Failed to fetch activity data");
        }

        const data = await res.json();
        setActivityData(data.data);
      } catch (err) {
        console.error("Error fetching activity data:", err);
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchActivityData();
  }, [userId]);

  // Generate last 12 weeks of dates
  const generateWeeks = () => {
    const weeks = [];
    const today = new Date();
    const startDate = new Date(today);
    startDate.setDate(today.getDate() - 12 * 7); // 12 weeks ago

    for (let week = 0; week < 12; week++) {
      const weekData = [];
      for (let day = 0; day < 7; day++) {
        const date = new Date(startDate);
        date.setDate(startDate.getDate() + week * 7 + day);
        weekData.push(date);
      }
      weeks.push(weekData);
    }
    return weeks;
  };

  /* Update empty cell color for dark mode */
  const getActivityLevel = (date) => {
    const dateStr = date.toISOString().split("T")[0];
    const activity = activityData.find((item) => item.date === dateStr);

    if (!activity || activity.count === 0) return "bg-slate-800/50";
    if (activity.count === 1) return "bg-emerald-900/60 border border-emerald-900";
    if (activity.count === 2) return "bg-emerald-700/80 border border-emerald-700";
    if (activity.count === 3) return "bg-emerald-500 border border-emerald-500";
    if (activity.count >= 4) return "bg-emerald-400 border border-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.4)]";
    return "bg-slate-800/50";
  };

  const getMatchCount = (date) => {
    const dateStr = date.toISOString().split("T")[0];
    const activity = activityData.find((item) => item.date === dateStr);
    return activity ? activity.count : 0;
  };

  const getTotalMatches = () => {
    return activityData.reduce((sum, item) => sum + item.count, 0);
  };

  const weeks = generateWeeks();
  const weekDays = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

  if (loading) {
    return (
      <div className="bg-[#0c0c0e] rounded-xl border border-slate-800 p-8 shadow-sm">
        <div className="flex items-center justify-center h-48">
          <div className="inline-block w-8 h-8 border-4 border-slate-700 border-t-emerald-500 rounded-full animate-spin"></div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-[#0c0c0e] rounded-xl border border-slate-800 p-8 shadow-sm">
        <div className="flex items-center justify-center h-48 text-red-400 font-mono text-sm">
          Error loading activity heatmap
        </div>
      </div>
    );
  }

  return (
    <div className="bg-[#0c0c0e] rounded-xl border border-slate-800 p-8 shadow-sm">
      <div className="flex items-center justify-between mb-8">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-emerald-500/10 rounded-lg">
            <Calendar className="w-5 h-5 text-emerald-500" strokeWidth={2} />
          </div>
          <h3 className="font-mono text-lg text-slate-100 font-bold tracking-tight">
            Activity Heatmap
          </h3>
        </div>
        <div className="flex items-center gap-2 px-3 py-1.5 bg-slate-800/50 rounded-lg border border-slate-800">
          <Flame className="w-4 h-4 text-amber-500" strokeWidth={2} />
          <span className="font-mono text-xs text-slate-300">
            {getTotalMatches()} matches last 12 weeks
          </span>
        </div>
      </div>

      <div className="overflow-x-auto pb-2">
        <div className="inline-flex gap-2 min-w-full">
          {/* Day labels */}
          <div className="flex flex-col gap-1 justify-start pt-7 pr-2">
            {weekDays.map((day, idx) => (
              <div
                key={day}
                className="h-3 flex items-center justify-end"
                style={{ visibility: idx % 2 === 1 ? "visible" : "hidden" }}
              >
                <span className="text-[10px] text-slate-500 font-mono leading-none">
                  {day}
                </span>
              </div>
            ))}
          </div>

          {/* Heatmap grid */}
          <div className="flex gap-1">
            {weeks.map((week, weekIdx) => (
              <div key={weekIdx} className="flex flex-col gap-1">
                {/* Month label on first day of month */}
                <div className="h-6 mb-1 flex items-start">
                  {week[0].getDate() <= 7 && (
                    <span className="text-[10px] text-slate-400 font-mono font-bold">
                      {week[0].toLocaleDateString("en-US", { month: "short" })}
                    </span>
                  )}
                </div>

                {week.map((date, dayIdx) => {
                  const matchCount = getMatchCount(date);
                  const isToday =
                    date.toDateString() === new Date().toDateString();

                  return (
                    <div
                      key={dayIdx}
                      className={`w-3 h-3 rounded-sm ${getActivityLevel(date)} ${isToday ? "ring-1 ring-white" : ""
                        } hover:ring-1 hover:ring-emerald-400 transition-all cursor-pointer group relative`}
                    >
                      {/* Tooltip */}
                      <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 hidden group-hover:block z-10 pointer-events-none">
                        <div className="bg-[#09090b] border border-slate-700/50 rounded-lg px-3 py-2 shadow-2xl whitespace-nowrap z-50">
                          <p className="text-slate-400 text-xs mb-1 font-mono">
                            {date.toLocaleDateString("en-US", {
                              weekday: "short",
                              month: "short",
                              day: "numeric",
                              year: "numeric",
                            })}
                          </p>
                          <p className="font-mono text-emerald-400 font-bold text-xs">
                            {matchCount} match{matchCount !== 1 ? "es" : ""}
                          </p>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Legend */}
      <div className="flex items-center gap-2 mt-6 justify-end">
        <span className="text-[10px] text-slate-500 font-mono">Less</span>
        <div className="flex gap-1">
          <div className="w-3 h-3 rounded-sm bg-slate-800/50"></div>
          <div className="w-3 h-3 rounded-sm bg-emerald-900/60 border border-emerald-900"></div>
          <div className="w-3 h-3 rounded-sm bg-emerald-700/80 border border-emerald-700"></div>
          <div className="w-3 h-3 rounded-sm bg-emerald-500 border border-emerald-500"></div>
          <div className="w-3 h-3 rounded-sm bg-emerald-400 border border-emerald-400"></div>
        </div>
        <span className="text-[10px] text-slate-500 font-mono">More</span>
      </div>
    </div>
  );
}
