import React, { useState, useEffect } from "react";
import { useAuth } from "../../context/AuthContext";
import { useNavigate } from "react-router-dom";
import { Trophy, Swords, Calendar, ArrowRight } from "lucide-react";

export default function MatchesHistory() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [matches, setMatches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [totalMatches, setTotalMatches] = useState(0);

  useEffect(() => {
    // console.log("useEffect triggered, user changed:", user);
    fetchMatches();
  }, [user]);

  const fetchMatches = async () => {
    // console.log("fetchMatches called");
    // console.log("do we have user > ", user);
    const token = localStorage.getItem("token");
    // console.log("token from localStorage:", !!token);
    // console.log("user token exists?", !!user?.token);
    // console.log("full user object:", user);

    if (!token) {
      console.log("No token in localStorage, setting loading false");
      setLoading(false);
      return;
    }

    // console.log("Starting to fetch matches...");
    setLoading(true);
    try {
      // console.log(
      //   "Making API request to:",
      //   `/api/user/getMatchesHistory?page=1&limit=6`,
      // );
      const res = await fetch(`/api/user/getMatchesHistory?page=1&limit=6`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      // console.log("Response status:", res.status);
      // console.log("Response ok:", res.ok);

      // Log raw response text to debug JSON parsing issue
      const responseText = await res.text();
      // console.log("Raw response text:", responseText);

      let data;
      try {
        data = JSON.parse(responseText);
      } catch (parseError) {
        console.error("JSON parse error:", parseError);
        console.error("Response text that failed to parse:", responseText);
        throw new Error("Invalid JSON response from server");
      }

      // console.log("Response data:", data);
      // console.log("matches fetched ho gye ");

      if (data.success) {
        console.log("Setting matches:", data.matches?.length || 0);
        setMatches(data.matches || []);
        setTotalMatches(data.total || 0);
      } else {
        console.error("API returned error:", data.message);
        setMatches([]);
      }
    } catch (error) {
      console.error("Failed to fetch matches:", error);
      setMatches([]);
    } finally {
      console.log("Setting loading to false");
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
    <div className="bg-[#2a2a2e] rounded-xl border border-slate-700/50 p-6">
      {/* Header */}
      <div className="flex items-center gap-2 mb-4">
        <Swords className="w-5 h-5 text-emerald-500" strokeWidth={2} />
        <h2 className="code-font text-sm text-white font-semibold">
          Daily Match History
        </h2>
      </div>

      {/* Matches List */}
      <div className="space-y-2 overflow-y-auto pr-2 custom-scrollbar max-h-75">
        {loading ? (
          <div className="flex items-center justify-center py-8">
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
                    <p className="code-font text-xs text-slate-200 truncate">
                      vs {match.opponentName}
                    </p>
                    <p className="text-xs text-slate-500">
                      {match.problemTitle || "Problem N/A"}
                    </p>
                  </div>
                </div>

                {/* Result & Date */}
                <div className="flex items-center gap-4">
                  <div className="text-right">
                    <p
                      className={`code-font text-xs font-semibold ${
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
                      <p className="text-xs text-slate-500">
                        {formatDate(match.date)}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ))
        ) : (
          <div className="text-center py-6">
            <Swords
              className="w-10 h-10 text-slate-600 mx-auto mb-2"
              strokeWidth={1.5}
            />
            <p className="code-font text-sm text-slate-400">
              No matches played till now
            </p>
            <p className="text-xs text-slate-500 mt-1">
              Play now to see your match history here
            </p>
          </div>
        )}
      </div>

      {/* See More Button */}
      {matches.length > 0 && totalMatches > 6 && (
        <div className="mt-4 pt-4 border-t border-slate-700/50">
          <button
            onClick={() => navigate("/match-history")}
            className="w-full flex items-center justify-center gap-2 px-4 py-2 bg-slate-700/30 border border-slate-700/50 rounded-lg code-font text-xs text-slate-300 hover:bg-slate-700/50 transition-colors group"
          >
            View All Matches ({totalMatches})
          </button>
        </div>
      )}
    </div>
  );
}
