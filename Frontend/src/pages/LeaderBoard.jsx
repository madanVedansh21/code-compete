import React, { useState, useEffect } from "react";
import Sidebar from "../components/home-page/Sidebar";
import TopBarUserP from "../components/home-page/TopBarUserP";
import { Trophy, Medal, Crown, TrendingUp, Award } from "lucide-react";

export default function LeaderBoard() {
  const [leaderboardData, setLeaderboardData] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchLeaderboardData = async () => {
      try {
        const apiBaseUrl =
          import.meta.env.VITE_BACKEND_URL || "http://localhost:8000";
        const token = localStorage.getItem("token");

        const response = await fetch(
          `${apiBaseUrl}/api/user/leaderboard/data?top=10`,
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
          setLeaderboardData(result.data);
        }
      } catch (error) {
        console.error("Error fetching leaderboard:", error);
        // Optionally set empty data or show error message
        setLeaderboardData([]);
      } finally {
        setLoading(false);
      }
    };

    fetchLeaderboardData();
  }, []);

  const getPodiumHeight = (rank) => {
    if (rank === 1) return "h-48";
    if (rank === 2) return "h-40";
    return "h-32";
  };

  const getPodiumColor = (rank) => {
    if (rank === 1)
      return "bg-gradient-to-t from-yellow-600/30 to-yellow-400/30";
    if (rank === 2) return "bg-gradient-to-t from-slate-600/30 to-slate-400/30";
    return "bg-gradient-to-t from-amber-700/30 to-amber-600/30";
  };

  const getRankIcon = (rank) => {
    if (rank === 1) return <Crown className="w-6 h-6 text-yellow-400" />;
    if (rank === 2) return <Medal className="w-6 h-6 text-slate-300" />;
    if (rank === 3) return <Medal className="w-6 h-6 text-amber-600" />;
    return <Trophy className="w-5 h-5 text-emerald-400" />;
  };

  return (
    <div className="w-full h-screen relative overflow-hidden">
      {/* Background with overlay */}
      <div className="absolute inset-0 bg-linear-to-br from-slate-900 via-emerald-900/20 to-slate-900">
        <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1550745165-9bc0b252726f?w=1920&h=1080&fit=crop')] opacity-10 bg-cover bg-center"></div>
      </div>

      <Sidebar />

      <div className="ml-56 flex flex-col h-screen relative z-10">
        <TopBarUserP />

        <div className="flex-1 overflow-y-auto px-8 py-6">
          {/* Header */}
          <div className="mb-8 text-center">
            <div className="flex items-center justify-center gap-3 mb-3">
              <Trophy className="w-10 h-10 text-emerald-400" strokeWidth={2} />
              <h1 className="code-font text-5xl font-bold text-white">
                Global Leaderboard
              </h1>
            </div>
            <p className="text-slate-400 text-lg">
              Compete with the best coders worldwide
            </p>
          </div>

          {loading ? (
            <div className="flex items-center justify-center py-20">
              <div className="w-12 h-12 border-4 border-slate-600 border-t-emerald-500 rounded-full animate-spin"></div>
            </div>
          ) : (
            <>
              {/* Top 3 Podium */}
              {leaderboardData.length > 0 && (
                <div className="mb-12 flex items-end justify-center gap-6">
                  {[2, 1, 3].map((position) => {
                    const player = leaderboardData.find(
                      (p) => p.rank === position,
                    );
                    if (!player) return null;
                    return (
                      <div
                        key={position}
                        className={`flex flex-col items-center ${position === 1 ? "order-2" : position === 2 ? "order-1" : "order-3"}`}
                      >
                        <div className="relative mb-4">
                          <img
                            src={
                              player.avatar ||
                              "https://api.dicebear.com/7.x/avataaars/svg?seed=" +
                                player.name
                            }
                            alt={player.name}
                            className="w-24 h-24 rounded-full border-4 border-emerald-400 bg-slate-800 shadow-xl"
                            onError={(e) => {
                              e.target.src =
                                "https://api.dicebear.com/7.x/avataaars/svg?seed=" +
                                (player.name || "default");
                            }}
                          />
                          <div className="absolute -top-2 -right-2 w-10 h-10 bg-slate-800 rounded-full flex items-center justify-center border-2 border-emerald-400">
                            {getRankIcon(position)}
                          </div>
                        </div>
                        <p className="code-font text-white text-lg font-bold mb-1">
                          {player.name}
                        </p>
                        <p className="text-emerald-400 text-2xl font-bold mb-4">
                          {player.rating}
                        </p>
                        <div
                          className={`${getPodiumHeight(position)} ${getPodiumColor(position)} w-32 rounded-t-lg backdrop-blur-sm border-t-2 ${position === 1 ? "border-yellow-400" : position === 2 ? "border-slate-400" : "border-amber-600"} flex items-center justify-center`}
                        >
                          <span className="code-font text-4xl font-bold text-white/80">
                            #{position}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              {/* Rest of Leaderboard */}
              {leaderboardData.length > 3 && (
                <div className="max-w-5xl mx-auto">
                  <div className="bg-slate-900/40 backdrop-blur-md rounded-2xl border border-slate-700/50 overflow-hidden shadow-2xl">
                    {/* Table Header */}
                    <div className="grid grid-cols-12 gap-4 px-6 py-4 bg-slate-800/60 border-b border-slate-700/50">
                      <div className="col-span-1 code-font text-slate-400 text-sm font-semibold">
                        Rank
                      </div>
                      <div className="col-span-5 code-font text-slate-400 text-sm font-semibold">
                        Player
                      </div>
                      <div className="col-span-2 code-font text-slate-400 text-sm font-semibold text-center">
                        Rating
                      </div>
                      <div className="col-span-2 code-font text-slate-400 text-sm font-semibold text-center">
                        Wins
                      </div>
                      <div className="col-span-2 code-font text-slate-400 text-sm font-semibold text-center">
                        Losses
                      </div>
                    </div>

                    {/* Players List (4-10) */}
                    {leaderboardData.slice(3).map((player, index) => (
                      <div
                        key={player.rank}
                        className={`grid grid-cols-12 gap-4 px-6 py-4 items-center transition-all hover:bg-slate-800/40 ${
                          index !== leaderboardData.slice(3).length - 1
                            ? "border-b border-slate-700/30"
                            : ""
                        }`}
                      >
                        <div className="col-span-1 flex items-center gap-2">
                          <span className="code-font text-2xl font-bold text-slate-400">
                            #{player.rank}
                          </span>
                        </div>
                        <div className="col-span-5 flex items-center gap-3">
                          <img
                            src={
                              player.avatar ||
                              "https://api.dicebear.com/7.x/avataaars/svg?seed=" +
                                player.name
                            }
                            alt={player.name}
                            className="w-12 h-12 rounded-full border-2 border-emerald-500/50 bg-slate-800"
                            onError={(e) => {
                              e.target.src =
                                "https://api.dicebear.com/7.x/avataaars/svg?seed=" +
                                (player.name || "default");
                            }}
                          />
                          <span className="code-font text-white text-lg font-semibold">
                            {player.name}
                          </span>
                        </div>
                        <div className="col-span-2 flex items-center justify-center gap-2">
                          <TrendingUp className="w-4 h-4 text-emerald-400" />
                          <span className="code-font text-emerald-400 text-xl font-bold">
                            {player.rating}
                          </span>
                        </div>
                        <div className="col-span-2 text-center">
                          <span className="code-font text-green-400 text-lg font-semibold">
                            {player.wins}
                          </span>
                        </div>
                        <div className="col-span-2 text-center">
                          <span className="code-font text-red-400 text-lg font-semibold">
                            {player.losses}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
