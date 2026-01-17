import React, { useState, useEffect } from "react";
import { useAuth } from "../../context/AuthContext";
import {
  Trophy,
  Swords,
  Calendar,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";

export default function MatchesHistory() {
  const { user } = useAuth();
  const [matches, setMatches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const matchesPerPage = 6;

  useEffect(() => {
    fetchMatches();
  }, [currentPage, user]);

  const fetchMatches = async () => {
    if (!user?.token) return;

    setLoading(true);
    try {
      const res = await fetch(
        `/api/match/history?page=${currentPage}&limit=${matchesPerPage}`,
        {
          headers: {
            Authorization: `Bearer ${user.token}`,
          },
        },
      );
      const data = await res.json();
      setMatches(data.matches || []);
      setTotalPages(Math.ceil((data.total || 0) / matchesPerPage));
    } catch (error) {
      console.error("Failed to fetch matches:", error);
      setMatches([]);
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  };

  return (
    <div className="bg-slate-800/40 border border-slate-700/50 rounded-lg p-4 backdrop-blur-sm">
      {/* Header */}
      <div className="flex items-center gap-2 mb-4">
        <Swords className="w-5 h-5 text-emerald-500" strokeWidth={2} />
        <h2 className="pixel-font text-sm text-slate-200 font-semibold">
          Match History
        </h2>
      </div>

      {/* Matches List */}
      <div className="space-y-2">
        {loading ? (
          <div className="flex items-center justify-center py-12">
            <div className="inline-block w-6 h-6 border-2 border-slate-600 border-t-emerald-500 rounded-full animate-spin"></div>
          </div>
        ) : matches.length > 0 ? (
          matches.map((match) => (
            <div
              key={match.id}
              className="bg-slate-700/30 border border-slate-700/50 rounded-lg p-3 hover:bg-slate-700/40 transition-colors"
            >
              <div className="flex items-center justify-between">
                {/* Opponent Info */}
                <div className="flex items-center gap-3 flex-1">
                  <div
                    className={`w-8 h-8 rounded-full flex items-center justify-center ${
                      match.result === "win"
                        ? "bg-emerald-500/20 text-emerald-500"
                        : match.result === "loss"
                          ? "bg-red-500/20 text-red-500"
                          : "bg-slate-600/50 text-slate-400"
                    }`}
                  >
                    <Trophy className="w-4 h-4" strokeWidth={2} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="pixel-font text-xs text-slate-200 truncate">
                      vs {match.opponentName}
                    </p>
                    <p className="pixel-font text-[10px] text-slate-500">
                      {match.problemTitle || "Problem N/A"}
                    </p>
                  </div>
                </div>

                {/* Result & Date */}
                <div className="flex items-center gap-4">
                  <div className="text-right">
                    <p
                      className={`pixel-font text-xs font-semibold ${
                        match.result === "win"
                          ? "text-emerald-500"
                          : match.result === "loss"
                            ? "text-red-500"
                            : "text-slate-400"
                      }`}
                    >
                      {match.result === "win"
                        ? "VICTORY"
                        : match.result === "loss"
                          ? "DEFEAT"
                          : "DRAW"}
                    </p>
                    <div className="flex items-center gap-1 justify-end mt-0.5">
                      <Calendar
                        className="w-3 h-3 text-slate-500"
                        strokeWidth={2}
                      />
                      <p className="pixel-font text-[10px] text-slate-500">
                        {formatDate(match.date)}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ))
        ) : (
          <div className="text-center py-12">
            <Swords
              className="w-12 h-12 text-slate-600 mx-auto mb-3"
              strokeWidth={1.5}
            />
            <p className="pixel-font text-xs text-slate-400">
              No matches played till now
            </p>
            <p className="pixel-font text-[10px] text-slate-500 mt-1">
              Play now to see your match history here
            </p>
          </div>
        )}
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between mt-4 pt-4 border-t border-slate-700/50">
          <button
            onClick={() => setCurrentPage((prev) => Math.max(1, prev - 1))}
            disabled={currentPage === 1}
            className="flex items-center gap-1 px-3 py-1.5 bg-slate-700/30 border border-slate-700/50 rounded pixel-font text-[10px] text-slate-300 hover:bg-slate-700/50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            <ChevronLeft className="w-3 h-3" strokeWidth={2} />
            Prev
          </button>

          <p className="pixel-font text-[10px] text-slate-400">
            Page {currentPage} of {totalPages}
          </p>

          <button
            onClick={() =>
              setCurrentPage((prev) => Math.min(totalPages, prev + 1))
            }
            disabled={currentPage === totalPages}
            className="flex items-center gap-1 px-3 py-1.5 bg-slate-700/30 border border-slate-700/50 rounded pixel-font text-[10px] text-slate-300 hover:bg-slate-700/50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            Next
            <ChevronRight className="w-3 h-3" strokeWidth={2} />
          </button>
        </div>
      )}
    </div>
  );
}
