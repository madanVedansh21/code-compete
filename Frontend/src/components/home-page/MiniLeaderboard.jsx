import React, { useState, useEffect } from "react";
import { Crown, TrendingUp } from "lucide-react";
import { useNavigate } from "react-router-dom";

export default function MiniLeaderboard() {
  const [topPlayers, setTopPlayers] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  const handleViewFullClick = () => {
    navigate("/leaderboard");
  };

  useEffect(() => {
    const fetchLeaderboardData = async () => {
      try {
        const apiBaseUrl =
          import.meta.env.VITE_BACKEND_URL || "http://localhost:8000";
        const token = localStorage.getItem("token");

        const response = await fetch(
          `${apiBaseUrl}/api/user/leaderboard/data?top=5`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
            credentials: "include",
          },
        );

        if (!response.ok) {
          throw new Error("Failed to fetch leaderboard data");
        }

        const result = await response.json();
        if (result.success) {
          setTopPlayers(result.data);
        }
      } catch (error) {
        console.error("Error fetching mini leaderboard:", error);
        setTopPlayers([]);
      } finally {
        setLoading(false);
      }
    };

    fetchLeaderboardData();
  }, []);

  const getRankIcon = (rank) => {
    switch (rank) {
      case 1:
        return "🥇";
      case 2:
        return "🥈";
      case 3:
        return "🥉";
      default:
        return `#${rank}`;
    }
  };

  const getRankColor = (rank) => {
    switch (rank) {
      case 1:
        return "text-amber-400";
      case 2:
        return "text-slate-300";
      case 3:
        return "text-orange-400";
      default:
        return "text-slate-400";
    }
  };

  if (loading) {
    return (
      <div className="bg-[#2a2a2e] rounded-xl border border-slate-700/50 p-6">
        <div className="flex items-center gap-2 mb-4">
          <Crown className="w-5 h-5 text-amber-400" strokeWidth={2} />
          <h2 className="code-font text-sm text-white">Top Players</h2>
        </div>
        <div className="flex items-center justify-center py-8">
          <div className="inline-block w-6 h-6 border-2 border-slate-600 border-t-emerald-500 rounded-full animate-spin"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-[#0c0c0e] rounded-xl border border-slate-800 p-6 flex flex-col">
      <div className="flex items-center gap-3 mb-6">
        <div className="p-2 bg-amber-500/10 rounded-lg">
          <Crown className="w-4 h-4 text-amber-500" strokeWidth={2} />
        </div>
        <h2 className="font-mono text-sm text-slate-100 font-bold uppercase tracking-wider">Top Players</h2>
      </div>

      <div className="space-y-2 overflow-y-auto pr-2 custom-scrollbar min-h-0">
        {topPlayers.map((player, index) => (
          <div
            key={player._id || player.rank}
            className={`flex items-center gap-4 p-3 rounded-lg border transition-all duration-200 ${index === 0
              ? "bg-amber-500/5 border-amber-500/20"
              : index === 1
                ? "bg-slate-800/40 border-slate-700/50"
                : index === 2
                  ? "bg-orange-500/5 border-orange-500/20"
                  : "bg-transparent border-transparent hover:bg-slate-800/50"
              }`}
          >
            {/* Rank */}
            <div className="flex items-center justify-center w-6 h-6 shrink-0">
              {player.rank <= 3 ? (
                <span className="text-lg leading-none">{getRankIcon(player.rank)}</span>
              ) : (
                <span
                  className={`font-mono text-sm font-bold ${getRankColor(player.rank)}`}
                >
                  #{player.rank}
                </span>
              )}
            </div>

            {/* Player Info */}
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2">
                <h3
                  className={`text-sm font-medium truncate font-sans ${player.rank === 1 ? "text-amber-400" : "text-slate-200"
                    }`}
                >
                  {player.name}
                </h3>
                {player.rank === 1 && (
                  <Crown
                    className="w-3 h-3 text-amber-500 fill-amber-500"
                    strokeWidth={2}
                  />
                )}
              </div>
              <div className="flex items-center gap-1.5 mt-0.5">
                <TrendingUp
                  className="w-3 h-3 text-emerald-500"
                  strokeWidth={2}
                />
                <span className="font-mono text-xs text-emerald-500 font-bold">
                  {player.rating}
                </span>
              </div>
            </div>

            {/* Rating Badge (Optional - removed for cleaner look as it's already shown below name) */}
          </div>
        ))}
      </div>

      {/* View Full Leaderboard Link */}
      <button
        onClick={handleViewFullClick}
        className="w-full mt-4 py-3 bg-slate-900 hover:bg-slate-800 border border-slate-800 rounded-lg text-xs font-medium text-slate-400 hover:text-emerald-400 transition-all"
      >
        <span className="font-mono font-bold tracking-wide">VIEW FULL LEADERBOARD</span>
      </button>
    </div>
  );
}
