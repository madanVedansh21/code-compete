import React, { useState, useEffect } from "react";
import { useAuth } from "../context/AuthContext";
import Sidebar from "../components/home-page/Sidebar";
import TopBar from "../components/home-page/TopBarUserP";
import {
  Trophy,
  Target,
  Calendar,
  Code2,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";

export default function HistoryPage() {
  const { user } = useAuth();
  const [matches, setMatches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [page, setPage] = useState(1);
  const [totalMatches, setTotalMatches] = useState(0);
  const limit = 10;

  useEffect(() => {
    fetchMatchHistory();
  }, [page]);

  const fetchMatchHistory = async () => {
    try {
      setLoading(true);
      const apiBaseUrl =
        import.meta.env.VITE_BACKEND_URL || "http://localhost:8000";
      const token = localStorage.getItem("token");

      const res = await fetch(
        `${apiBaseUrl}/api/user/getMatchesHistory?page=${page}&limit=${limit}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
          credentials: "include",
        },
      );

      if (!res.ok) {
        throw new Error("Failed to fetch match history");
      }

      const data = await res.json();
      setMatches(data.matches || []);
      setTotalMatches(data.total || 0);
    } catch (err) {
      console.error("Error fetching match history:", err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const totalPages = Math.ceil(totalMatches / limit);

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffTime = Math.abs(now - date);
    const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays === 0) return "Today";
    if (diffDays === 1) return "Yesterday";
    if (diffDays < 7) return `${diffDays} days ago`;

    return date.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  };

  const getResultBadge = (result) => {
    if (result === "win") {
      return (
        <div className="px-3 py-1 bg-emerald-500/20 border border-emerald-500/30 rounded-lg flex items-center gap-1.5">
          <Trophy className="w-4 h-4 text-emerald-400" strokeWidth={2} />
          <span className="code-font text-xs font-bold text-emerald-400">
            VICTORY
          </span>
        </div>
      );
    } else if (result === "loss") {
      return (
        <div className="px-3 py-1 bg-red-500/20 border border-red-500/30 rounded-lg flex items-center gap-1.5">
          <Target className="w-4 h-4 text-red-400" strokeWidth={2} />
          <span className="code-font text-xs font-bold text-red-400">
            DEFEAT
          </span>
        </div>
      );
    } else {
      return (
        <div className="px-3 py-1 bg-slate-500/20 border border-slate-500/30 rounded-lg flex items-center gap-1.5">
          <span className="code-font text-xs font-bold text-slate-400">
            DRAW
          </span>
        </div>
      );
    }
  };

  return (
    <div className="w-full h-screen">
      <Sidebar />
      <div className="ml-56 flex flex-col h-screen">
        <TopBar />
        <div className="flex-1 bg-[#1e1e20] overflow-y-auto">
          <div className="max-w-7xl mx-auto px-8 py-8">
            {/* Header */}
            <div className="mb-8">
              <h1 className="code-font text-3xl text-white font-bold mb-2">
                Match History
              </h1>
              <p className="text-slate-400 text-sm">
                Review your past coding battles and performance
              </p>
            </div>

            {/* Loading State */}
            {loading ? (
              <div className="flex items-center justify-center py-20">
                <div className="inline-block w-8 h-8 border-4 border-slate-600 border-t-emerald-500 rounded-full animate-spin"></div>
              </div>
            ) : error ? (
              /* Error State */
              <div className="bg-red-500/10 border border-red-500/30 rounded-xl p-8 text-center">
                <p className="text-red-400 text-lg">{error}</p>
              </div>
            ) : matches.length === 0 ? (
              /* Empty State */
              <div className="bg-[#232328] rounded-xl border border-slate-700/60 p-12 text-center">
                <Code2
                  className="w-16 h-16 text-slate-600 mx-auto mb-4"
                  strokeWidth={1.5}
                />
                <h2 className="code-font text-xl text-white mb-2">
                  No matches yet
                </h2>
                <p className="text-slate-400 text-sm">
                  Start your coding journey by finding your first match!
                </p>
              </div>
            ) : (
              /* Match History List */
              <div className="space-y-4">
                {matches.map((match) => (
                  <div
                    key={match.id}
                    className="bg-[#232328] rounded-xl border border-slate-700/60 p-6 hover:border-slate-600 transition-all duration-200"
                  >
                    <div className="flex items-center justify-between gap-6">
                      {/* Left Section - Opponent Info */}
                      <div className="flex items-center gap-4 flex-1">
                        <div className="w-16 h-16 rounded-lg overflow-hidden bg-slate-800 border-2 border-slate-700/50 shrink-0">
                          <img
                            src={match.opponentAvatar || "/default-profile.png"}
                            alt={match.opponentName}
                            className="w-full h-full object-cover"
                            onError={(e) => {
                              e.target.src = "/default-profile.png";
                            }}
                          />
                        </div>

                        <div className="flex-1 min-w-0">
                          <h3 className="code-font text-lg text-white font-bold truncate mb-1">
                            vs {match.opponentName}
                          </h3>
                          <div className="flex items-center gap-3 text-sm">
                            <span className="text-slate-400">
                              Rating:{" "}
                              <span className="text-emerald-400 font-bold">
                                {match.opponentRating || 800}
                              </span>
                            </span>
                            <span className="text-slate-600">•</span>
                          </div>
                        </div>
                      </div>

                      {/* Middle Section - Result Badge */}
                      <div className="shrink-0">
                        {getResultBadge(match.result)}
                      </div>

                      {/* Right Section - Date */}
                      <div className="flex items-center gap-2 text-slate-400 shrink-0">
                        <Calendar className="w-4 h-4" strokeWidth={2} />
                        <span className="code-font text-sm">
                          {formatDate(match.playedAt)}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}

                {/* Pagination */}
                {totalPages > 1 && (
                  <div className="flex items-center justify-center gap-3 pt-6">
                    <button
                      onClick={() => setPage((p) => Math.max(1, p - 1))}
                      disabled={page === 1}
                      className="p-2 bg-slate-700/50 hover:bg-slate-700 disabled:opacity-30 disabled:cursor-not-allowed text-white rounded-lg transition-colors"
                    >
                      <ChevronLeft className="w-5 h-5" strokeWidth={2} />
                    </button>

                    <div className="flex items-center gap-2">
                      {Array.from({ length: totalPages }, (_, i) => i + 1)
                        .filter(
                          (p) =>
                            p === 1 ||
                            p === totalPages ||
                            Math.abs(p - page) <= 1,
                        )
                        .map((p, idx, arr) => (
                          <React.Fragment key={p}>
                            {idx > 0 && arr[idx - 1] !== p - 1 && (
                              <span className="text-slate-600 px-2">...</span>
                            )}
                            <button
                              onClick={() => setPage(p)}
                              className={`code-font min-w-10 h-10 px-3 rounded-lg transition-colors ${
                                page === p
                                  ? "bg-emerald-500 text-white font-bold"
                                  : "bg-slate-700/50 hover:bg-slate-700 text-slate-300"
                              }`}
                            >
                              {p}
                            </button>
                          </React.Fragment>
                        ))}
                    </div>

                    <button
                      onClick={() =>
                        setPage((p) => Math.min(totalPages, p + 1))
                      }
                      disabled={page === totalPages}
                      className="p-2 bg-slate-700/50 hover:bg-slate-700 disabled:opacity-30 disabled:cursor-not-allowed text-white rounded-lg transition-colors"
                    >
                      <ChevronRight className="w-5 h-5" strokeWidth={2} />
                    </button>
                  </div>
                )}

                {/* Stats Summary */}
                <div className="mt-8 bg-[#232328] rounded-xl border border-slate-700/60 p-6">
                  <p className="text-slate-400 text-sm text-center">
                    Showing {matches.length} of {totalMatches} total matches
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
