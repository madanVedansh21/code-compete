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
      //   `/api/user/getMatchesHistory?page=1&limit=4`,
      // );
      const res = await fetch(`/api/user/getMatchesHistory?page=1&limit=4`, {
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
        // console.log("Setting matches:", data.matches?.length || 0);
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
      // console.log("Setting loading to false");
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

    <div className="bg-[#0c0c0e] rounded-xl border border-slate-800 p-6 shadow-sm flex flex-col">
      {/* Header */}
      <div className="flex items-center gap-3 mb-6">
        <div className="p-2 bg-emerald-500/10 rounded-lg">
          <Swords className="w-4 h-4 text-emerald-500" strokeWidth={2} />
        </div>
        <h2 className="font-mono text-sm text-slate-100 font-bold uppercase tracking-wider">
          Match History
        </h2>
      </div>

      {/* Matches List */}
      <div className="space-y-3 overflow-y-auto pr-2 custom-scrollbar min-h-0">
        {loading ? (
          <div className="flex items-center justify-center py-12">
            <div className="inline-block w-6 h-6 border-2 border-slate-700 border-t-emerald-500 rounded-full animate-spin"></div>
          </div>
        ) : matches.length > 0 ? (
          matches.map((match) => (
            <div
              key={match.id}
              className="group bg-[#0c0c0e] border border-slate-800 rounded-lg p-4 hover:border-slate-700 hover:shadow-md transition-all duration-200"
            >
              <div className="flex items-center justify-between">
                {/* Opponent Info */}
                <div className="flex items-center gap-3 flex-1">
                  <div
                    className={`w-8 h-8 rounded-full flex items-center justify-center border ${match.result === "win"
                      ? "bg-emerald-500/10 border-emerald-500/20 text-emerald-500"
                      : match.result === "loss"
                        ? "bg-red-500/10 border-red-500/20 text-red-500"
                        : "bg-slate-800 border-slate-700 text-slate-400"
                      }`}
                  >
                    <Trophy className="w-4 h-4" strokeWidth={2} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-mono text-xs text-slate-400 mb-0.5">VS</p>
                    <p className="text-sm font-medium text-slate-200 truncate font-sans">
                      {match.opponentName}
                    </p>
                  </div>
                </div>

                {/* Result & Date */}
                <div className="flex flex-col items-end gap-1">
                  <p
                    className={`font-mono text-xs font-bold tracking-wide ${match.result === "win"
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
                  <p className="text-xs text-slate-500 font-sans">
                    {formatDate(match.date)}
                  </p>
                </div>
              </div>
            </div>
          ))
        ) : (
          <div className="flex flex-col items-center justify-center h-48 text-center bg-slate-900/20 rounded-lg border border-slate-800/50 border-dashed">
            <Swords
              className="w-8 h-8 text-slate-700 mx-auto mb-3"
              strokeWidth={1.5}
            />
            <p className="text-sm text-slate-400 font-medium">
              No matches yet
            </p>
            <p className="text-xs text-slate-600 mt-1 max-w-[150px]">
              Complete your first duel to see it here
            </p>
          </div>
        )}
      </div>

      {/* See More Button */}
      {matches.length > 0 && totalMatches > 4 && (
        <div className="mt-4 pt-4 border-t border-slate-800">
          <button
            onClick={() => navigate("/history")}
            className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-slate-900 hover:bg-slate-800 border border-slate-800 rounded-lg text-xs font-medium text-slate-400 hover:text-emerald-400 transition-all group"
          >
            <span className="font-mono">VIEW ALL MATCHES</span>
            <ArrowRight className="w-3 h-3 group-hover:translate-x-0.5 transition-transform" />
          </button>
        </div>
      )}
    </div>
  );
}
