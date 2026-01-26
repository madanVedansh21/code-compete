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

  const getActivityLevel = (date) => {
    const dateStr = date.toISOString().split("T")[0];
    const activity = activityData.find((item) => item.date === dateStr);

    // Use a white/gray base for better green contrast
    if (!activity || activity.count === 0) return "bg-[#f3f4f6]"; // light gray
    if (activity.count === 1) return "bg-emerald-100";
    if (activity.count === 2) return "bg-emerald-300";
    if (activity.count === 3) return "bg-emerald-400";
    if (activity.count >= 4) return "bg-emerald-500";
    return "bg-[#f3f4f6]";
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
      <div className="bg-[#232328] rounded-2xl border border-slate-700/60 p-8 shadow-md">
        <div className="flex items-center justify-center h-48">
          <div className="inline-block w-8 h-8 border-4 border-slate-600 border-t-emerald-500 rounded-full animate-spin"></div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-[#232328] rounded-2xl border border-slate-700/60 p-8 shadow-md">
        <div className="flex items-center justify-center h-48 text-red-400">
          Error loading activity heatmap
        </div>
      </div>
    );
  }

  return (
    <div className="bg-[#232328] rounded-2xl border border-slate-700/60 p-8 shadow-md">
      <div className="flex items-center justify-between mb-8">
        <div className="flex items-center gap-2">
          <Calendar className="w-6 h-6 text-emerald-400" strokeWidth={2} />
          <h3 className="code-font text-xl text-white font-bold">
            Activity Heatmap
          </h3>
        </div>
        <div className="flex items-center gap-2">
          <Flame className="w-5 h-5 text-orange-400" strokeWidth={2} />
          <span className="code-font text-sm text-slate-400">
            {getTotalMatches()} matches in last 12 weeks
          </span>
        </div>
      </div>

      <div className="overflow-x-auto pb-2">
        <div className="inline-flex gap-2 min-w-full">
          {/* Day labels */}
          <div className="flex flex-col gap-0.75 justify-start pt-6.5 pr-2">
            {weekDays.map((day, idx) => (
              <div
                key={day}
                className="h-2.75 flex items-center justify-end"
                style={{ visibility: idx % 2 === 1 ? "visible" : "hidden" }}
              >
                <span className="text-[10px] text-slate-500 code-font leading-none">
                  {day}
                </span>
              </div>
            ))}
          </div>

          {/* Heatmap grid */}
          <div className="flex gap-0.75">
            {weeks.map((week, weekIdx) => (
              <div key={weekIdx} className="flex flex-col gap-0.75">
                {/* Month label on first day of month */}
                <div className="h-5.5 mb-0.5 flex items-start">
                  {week[0].getDate() <= 7 && (
                    <span className="text-[10px] text-slate-400 code-font font-medium">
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
                      className={`w-2.75 h-2.75 rounded-[2px] ${getActivityLevel(date)} ${
                        isToday ? "ring-[1.5px] ring-white/60" : ""
                      } hover:ring-[1.5px] hover:ring-emerald-400/60 transition-all cursor-pointer group relative border border-slate-800/30`}
                      title={`${date.toLocaleDateString("en-US", {
                        month: "short",
                        day: "numeric",
                        year: "numeric",
                      })}: ${matchCount} match${matchCount !== 1 ? "es" : ""}`}
                    >
                      {/* Tooltip */}
                      <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 hidden group-hover:block z-10 pointer-events-none">
                        <div className="bg-[#2a2a2e] border border-slate-600/50 rounded-lg px-3 py-2 shadow-2xl whitespace-nowrap">
                          <p className="text-slate-300 text-xs mb-1">
                            {date.toLocaleDateString("en-US", {
                              weekday: "short",
                              month: "short",
                              day: "numeric",
                              year: "numeric",
                            })}
                          </p>
                          <p className="code-font text-emerald-400 font-bold text-sm">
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
        <span className="text-[10px] text-slate-500 code-font">Less</span>
        <div className="flex gap-0.75">
          <div className="w-2.75 h-2.75 rounded-[2px] bg-[#f3f4f6] border border-slate-300"></div>
          <div className="w-2.75 h-2.75 rounded-[2px] bg-emerald-100 border border-slate-300"></div>
          <div className="w-2.75 h-2.75 rounded-[2px] bg-emerald-300 border border-slate-300"></div>
          <div className="w-2.75 h-2.75 rounded-[2px] bg-emerald-400 border border-slate-300"></div>
          <div className="w-2.75 h-2.75 rounded-[2px] bg-emerald-500 border border-slate-300"></div>
        </div>
        <span className="text-[10px] text-slate-500 code-font">More</span>
      </div>
    </div>
  );
}
