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
    <div className="w-full h-screen bg-[#09090b]">
      <Sidebar />
      <div className="ml-56 flex flex-col h-screen">
        <TopBarUserP />

        <div className="flex-1 overflow-y-auto px-8 py-8 custom-scrollbar">
          {/* Header */}
          <div className="mb-12 text-center">
            <div className="flex items-center justify-center gap-4 mb-3">
              <div className="p-3 bg-emerald-500/10 rounded-2xl border border-emerald-500/20">
                <Trophy className="w-8 h-8 text-emerald-500" strokeWidth={2} />
              </div>
              <h1 className="font-mono text-4xl font-bold text-slate-100 tracking-tight">
                Global Leaderboard
              </h1>
            </div>
            <p className="text-slate-400 text-lg font-sans">
              Compete with the best coders worldwide
            </p>
          </div>

          {loading ? (
            <div className="flex items-center justify-center py-20">
              <div className="inline-block w-8 h-8 border-4 border-slate-700 border-t-emerald-500 rounded-full animate-spin"></div>
            </div>
          ) : (
            <>
              {/* Top 3 Podium */}
              {leaderboardData.length > 0 && (
                <div className="mb-16 flex items-end justify-center gap-4">
                  {[2, 1, 3].map((position) => {
                    const player = leaderboardData.find(
                      (p) => p.rank === position,
                    );
                    if (!player) return null;
                    return (
                      <div
                        key={position}
                        className={`flex flex-col items-center ${position === 1 ? "order-2 z-10" : position === 2 ? "order-1" : "order-3"}`}
                      >
                        <div className="relative mb-6">
                          <div className={`rounded-full p-1 ${position === 1 ? 'bg-amber-400' : position === 2 ? 'bg-slate-400' : 'bg-amber-700'}`}>
                            <div className="w-24 h-24 rounded-full overflow-hidden bg-slate-800 relative">
                              <img
                                src={
                                  player.avatar ||
                                  "https://api.dicebear.com/7.x/avataaars/svg?seed=" +
                                  player.name
                                }
                                alt={player.name}
                                className="w-full h-full object-cover"
                                onError={(e) => {
                                  e.target.src =
                                    "https://api.dicebear.com/7.x/avataaars/svg?seed=" +
                                    (player.name || "default");
                                }}
                              />
                            </div>
                          </div>
                          <div className={`absolute -top-3 -right-3 w-10 h-10 rounded-full flex items-center justify-center shadow-lg border-2 border-[#09090b] ${position === 1 ? 'bg-amber-400 text-amber-900' : position === 2 ? 'bg-slate-400 text-slate-900' : 'bg-amber-700 text-amber-100'
                            }`}>
                            {getRankIcon(position)}
                          </div>
                        </div>

                        <div className="text-center mb-4">
                          <p className="font-mono text-slate-100 text-lg font-bold mb-1 truncate max-w-[150px]">
                            {player.name}
                          </p>
                          <p className="text-emerald-400 font-mono font-bold">
                            {player.rating}
                          </p>
                        </div>

                        <div
                          className={`${getPodiumHeight(position)} ${position === 1 ? 'bg-[#0c0c0e] border-t-4 border-amber-400 shadow-[0_-4px_20px_rgba(251,191,36,0.1)]' :
                              position === 2 ? 'bg-[#0c0c0e]/80 border-t-4 border-slate-400' :
                                'bg-[#0c0c0e]/60 border-t-4 border-amber-700'
                            } w-40 rounded-t-xl border-x border-slate-800 flex items-center justify-center relative`}
                        >
                          <span className={`font-mono text-5xl font-bold opacity-20 ${position === 1 ? 'text-amber-400' : position === 2 ? 'text-slate-400' : 'text-amber-700'
                            }`}>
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
                  <div className="bg-[#0c0c0e] rounded-xl border border-slate-800 overflow-hidden shadow-sm">
                    {/* Table Header */}
                    <div className="grid grid-cols-12 gap-4 px-6 py-4 bg-slate-800/50 border-b border-slate-800">
                      <div className="col-span-1 font-mono text-slate-500 text-xs uppercase tracking-wider font-semibold">
                        Rank
                      </div>
                      <div className="col-span-5 font-mono text-slate-500 text-xs uppercase tracking-wider font-semibold">
                        Player
                      </div>
                      <div className="col-span-2 font-mono text-slate-500 text-xs uppercase tracking-wider font-semibold text-center">
                        Rating
                      </div>
                      <div className="col-span-2 font-mono text-slate-500 text-xs uppercase tracking-wider font-semibold text-center">
                        Wins
                      </div>
                      <div className="col-span-2 font-mono text-slate-500 text-xs uppercase tracking-wider font-semibold text-center">
                        Losses
                      </div>
                    </div>

                    {/* Players List (4-10) */}
                    {leaderboardData.slice(3).map((player, index) => (
                      <div
                        key={player.rank}
                        className={`grid grid-cols-12 gap-4 px-6 py-4 items-center transition-colors hover:bg-slate-800/30 ${index !== leaderboardData.slice(3).length - 1
                            ? "border-b border-slate-800"
                            : ""
                          }`}
                      >
                        <div className="col-span-1 flex items-center gap-2">
                          <span className="font-mono text-lg font-bold text-slate-500">
                            #{player.rank}
                          </span>
                        </div>
                        <div className="col-span-5 flex items-center gap-3">
                          <div className="w-10 h-10 rounded-lg overflow-hidden bg-slate-800 shrink-0 border border-slate-700">
                            <img
                              src={
                                player.avatar ||
                                "https://api.dicebear.com/7.x/avataaars/svg?seed=" +
                                player.name
                              }
                              alt={player.name}
                              className="w-full h-full object-cover"
                              onError={(e) => {
                                e.target.src =
                                  "https://api.dicebear.com/7.x/avataaars/svg?seed=" +
                                  (player.name || "default");
                              }}
                            />
                          </div>
                          <span className="font-sans text-slate-200 font-medium">
                            {player.name}
                          </span>
                        </div>
                        <div className="col-span-2 flex items-center justify-center gap-2">
                          <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-emerald-500/10 border border-emerald-500/20">
                            <TrendingUp className="w-3.5 h-3.5 text-emerald-500" />
                            <span className="font-mono text-emerald-500 font-bold text-sm">
                              {player.rating}
                            </span>
                          </div>
                        </div>
                        <div className="col-span-2 text-center">
                          <span className="font-mono text-slate-400 font-medium">
                            {player.wins}
                          </span>
                        </div>
                        <div className="col-span-2 text-center">
                          <span className="font-mono text-slate-500">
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
