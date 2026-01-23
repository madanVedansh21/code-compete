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
    <div className="bg-[#2a2a2e] rounded-xl border border-slate-700/50 p-6">
      <div className="flex items-center gap-2 mb-4">
        <Crown className="w-5 h-5 text-amber-400 shrink-0" strokeWidth={2} />
        <h2 className="code-font text-sm text-white flex-1">Top Players</h2>
      </div>

      <div className="space-y-2">
        {topPlayers.map((player, index) => (
          <div
            key={player._id || player.rank}
            className={`flex items-center gap-3 p-3 rounded-lg border transition-all duration-200 ${
              index === 0
                ? "bg-amber-500/10 border-amber-500/30 hover:bg-amber-500/20"
                : index === 1
                  ? "bg-slate-700/30 border-slate-600/30 hover:bg-slate-700/50"
                  : index === 2
                    ? "bg-orange-500/10 border-orange-500/30 hover:bg-orange-500/20"
                    : "bg-slate-800/40 border-slate-700/50 hover:bg-slate-800/60"
            }`}
          >
            {/* Rank */}
            <div className="flex items-center justify-center w-8 h-8 shrink-0">
              {player.rank <= 3 ? (
                <span className="text-xl">{getRankIcon(player.rank)}</span>
              ) : (
                <span
                  className={`code-font text-xs ${getRankColor(player.rank)}`}
                >
                  #{player.rank}
                </span>
              )}
            </div>

            {/* Player Info */}
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2">
                <h3
                  className={`code-font text-xs truncate ${
                    player.rank === 1 ? "text-amber-400" : "text-white"
                  }`}
                >
                  {player.name}
                </h3>
                {player.rank === 1 && (
                  <Crown
                    className="w-3 h-3 text-amber-400 fill-amber-400"
                    strokeWidth={2}
                  />
                )}
              </div>
              <div className="flex items-center gap-1.5 mt-0.5">
                <TrendingUp
                  className="w-3 h-3 text-emerald-400"
                  strokeWidth={2}
                />
                <span className="code-font text-xs text-emerald-400 font-bold">
                  {player.rating}
                </span>
              </div>
            </div>

            {/* Rating Badge */}
            <div
              className={`px-2 py-1 rounded ${
                player.rank === 1
                  ? "bg-amber-500/20"
                  : player.rank === 2
                    ? "bg-slate-600/30"
                    : player.rank === 3
                      ? "bg-orange-500/20"
                      : "bg-slate-700/30"
              }`}
            >
              <span
                className={`code-font text-xs ${getRankColor(player.rank)}`}
              >
                {player.rating}
              </span>
            </div>
          </div>
        ))}
      </div>

      {/* View Full Leaderboard Link */}
      <button
        onClick={handleViewFullClick}
        className="w-full mt-4 py-2 bg-slate-800/40 hover:bg-slate-800/60 border border-slate-700/50 rounded-lg code-font text-xs text-slate-300 transition-all"
      >
        View Full Leaderboard
      </button>
    </div>
  );
}
