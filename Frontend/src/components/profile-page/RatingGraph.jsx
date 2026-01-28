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
      <div className="bg-[#0c0c0e] rounded-xl border border-slate-800 p-8 shadow-sm">
        <div className="flex items-center justify-center h-64">
          <div className="inline-block w-8 h-8 border-4 border-slate-700 border-t-emerald-500 rounded-full animate-spin"></div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-[#0c0c0e] rounded-xl border border-slate-800 p-8 shadow-sm">
        <div className="flex items-center justify-center h-64 text-red-400 font-mono text-sm">
          Error loading rating graph
        </div>
      </div>
    );
  }

  if (ratingData.length === 0) {
    return (
      <div className="bg-[#0c0c0e] rounded-xl border border-slate-800 p-8 shadow-sm">
        <div className="flex items-center gap-3 mb-8">
          <div className="p-2 bg-emerald-500/10 rounded-lg">
            <TrendingUp className="w-5 h-5 text-emerald-500" strokeWidth={2} />
          </div>
          <h3 className="font-mono text-lg text-slate-100 font-bold tracking-tight">
            Rating Progress
          </h3>
        </div>
        <div className="flex items-center justify-center h-64 text-slate-400 text-sm">
          No rating data available yet. Play matches to see your progress!
        </div>
      </div>
    );
  }

  const CustomTooltip = ({ active, payload }) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-[#09090b] border border-slate-800 rounded-lg p-3 shadow-xl">
          <p className="text-slate-400 text-xs mb-1 font-mono">
            {payload[0].payload.date}
          </p>
          <p className="font-mono text-emerald-400 font-bold text-sm">
            Rating: {payload[0].value}
          </p>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="bg-[#0c0c0e] rounded-xl border border-slate-800 p-8 shadow-sm">
      <div className="flex items-center gap-3 mb-8">
        <div className="p-2 bg-emerald-500/10 rounded-lg">
          <TrendingUp className="w-5 h-5 text-emerald-500" strokeWidth={2} />
        </div>
        <h3 className="font-mono text-lg text-slate-100 font-bold tracking-tight">
          Rating Progress
        </h3>
      </div>

      <ResponsiveContainer width="100%" height={300}>
        <LineChart
          data={ratingData}
          margin={{ top: 5, right: 30, left: 20, bottom: 5 }}
        >
          <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" opacity={0.5} />
          <XAxis
            dataKey="date"
            stroke="#64748b"
            tick={{ fill: '#64748b', fontSize: 11, fontFamily: 'monospace' }}
            tickLine={{ stroke: '#334155' }}
            axisLine={{ stroke: '#334155' }}
          />
          <YAxis
            stroke="#64748b"
            tick={{ fill: '#64748b', fontSize: 11, fontFamily: 'monospace' }}
            tickLine={{ stroke: '#334155' }}
            axisLine={{ stroke: '#334155' }}
            domain={["dataMin - 20", "dataMax + 20"]}
          />
          <Tooltip content={<CustomTooltip />} cursor={{ stroke: '#334155', strokeWidth: 1 }} />
          <Legend wrapperStyle={{ paddingTop: "20px", fontSize: "12px", fontFamily: "monospace" }} iconType="circle" />
          <Line
            type="monotone"
            dataKey="rating"
            stroke="#10b981"
            strokeWidth={2}
            dot={{ fill: "#10b981", r: 3, strokeWidth: 0 }}
            activeDot={{ r: 5, fill: "#10b981", stroke: "#064e3b", strokeWidth: 2 }}
            name="Rating"
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
