import React, { useState, useEffect } from "react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";
import { TrendingUp } from "lucide-react";

export default function RatingGraph({ userId }) {
  const [ratingData, setRatingData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchRatingData = async () => {
      if (!userId) return;

      try {
        setLoading(true);
        setError(null);

        const apiBaseUrl =
          import.meta.env.VITE_BACKEND_URL || "http://localhost:8000";
        const token = localStorage.getItem("token");

        const res = await fetch(`${apiBaseUrl}/api/user/ratings/${userId}`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
          credentials: "include",
        });

        if (!res.ok) {
          throw new Error("Failed to fetch rating data");
        }

        const data = await res.json();

        // Transform data for recharts
        const formattedData = data.data.map((item) => ({
          date: new Date(item.date).toLocaleDateString("en-US", {
            month: "short",
            day: "numeric",
          }),
          rating: item.rating,
          fullDate: item.date,
        }));

        setRatingData(formattedData);
      } catch (err) {
        console.error("Error fetching rating data:", err);
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchRatingData();
  }, [userId]);

  if (loading) {
    return (
      <div className="bg-[#232328] rounded-2xl border border-slate-700/60 p-8 shadow-md">
        <div className="flex items-center justify-center h-64">
          <div className="inline-block w-8 h-8 border-4 border-slate-600 border-t-emerald-500 rounded-full animate-spin"></div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-[#232328] rounded-2xl border border-slate-700/60 p-8 shadow-md">
        <div className="flex items-center justify-center h-64 text-red-400">
          Error loading rating graph
        </div>
      </div>
    );
  }

  if (ratingData.length === 0) {
    return (
      <div className="bg-[#232328] rounded-2xl border border-slate-700/60 p-8 shadow-md">
        <div className="flex items-center gap-2 mb-6">
          <TrendingUp className="w-6 h-6 text-emerald-400" strokeWidth={2} />
          <h3 className="code-font text-xl text-white font-bold">
            Rating Progress
          </h3>
        </div>
        <div className="flex items-center justify-center h-64 text-slate-400">
          No rating data available yet. Play matches to see your progress!
        </div>
      </div>
    );
  }

  const CustomTooltip = ({ active, payload }) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-[#1e1e20] border border-slate-700 rounded-lg p-3 shadow-xl">
          <p className="text-slate-300 text-sm mb-1">
            {payload[0].payload.date}
          </p>
          <p className="code-font text-emerald-400 font-bold text-lg">
            Rating: {payload[0].value}
          </p>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="bg-[#232328] rounded-2xl border border-slate-700/60 p-8 shadow-md">
      <div className="flex items-center gap-2 mb-6">
        <TrendingUp className="w-6 h-6 text-emerald-400" strokeWidth={2} />
        <h3 className="code-font text-xl text-white font-bold">
          Rating Progress
        </h3>
      </div>

      <ResponsiveContainer width="100%" height={300}>
        <LineChart
          data={ratingData}
          margin={{ top: 5, right: 30, left: 20, bottom: 5 }}
        >
          <CartesianGrid strokeDasharray="3 3" stroke="#374151" opacity={0.3} />
          <XAxis
            dataKey="date"
            stroke="#94a3b8"
            style={{ fontSize: "12px", fontFamily: "monospace" }}
          />
          <YAxis
            stroke="#94a3b8"
            style={{ fontSize: "12px", fontFamily: "monospace" }}
            domain={["dataMin - 20", "dataMax + 20"]}
          />
          <Tooltip content={<CustomTooltip />} />
          <Legend wrapperStyle={{ paddingTop: "20px" }} iconType="line" />
          <Line
            type="monotone"
            dataKey="rating"
            stroke="#10b981"
            strokeWidth={3}
            dot={{ fill: "#10b981", r: 4 }}
            activeDot={{ r: 6, fill: "#10b981" }}
            name="Rating"
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
