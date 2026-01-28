import React, { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import {
  Trophy,
  TrendingUp,
  TrendingDown,
  Minus,
  Home,
  RotateCcw,
  User,
  Zap,
} from "lucide-react";

export default function MatchEnded() {
  const location = useLocation();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [matchResult, setMatchResult] = useState(
    location.state?.matchResult || null,
  );

  console.log("[MatchEnded] Component mounted");
  console.log("[MatchEnded] Location state:", location.state);
  console.log("[MatchEnded] Match result:", matchResult);
  console.log("[MatchEnded] Current user:", user);

  useEffect(() => {
    if (!matchResult) {
      console.log("[MatchEnded] No match result, redirecting to home");
      navigate("/home");
    }
  }, [matchResult, navigate]);

  if (!matchResult) return null;

  const isWinner = matchResult.winner?.toString() === user?._id?.toString();
  const isForfeit = matchResult.reason === "forfeit";
  const player1IsCurrentUser =
    matchResult.matchResult?.player1?.id?.toString() === user?._id?.toString();

  const currentPlayer = player1IsCurrentUser
    ? matchResult.matchResult.player1
    : matchResult.matchResult.player2;
  const opponentPlayer = player1IsCurrentUser
    ? matchResult.matchResult.player2
    : matchResult.matchResult.player1;

  const getRatingChangeColor = (change) => {
    if (change > 0) return "text-emerald-400";
    if (change < 0) return "text-red-400";
    return "text-slate-400";
  };

  const getRatingChangeIcon = (change) => {
    if (change > 0) return <TrendingUp className="w-4 h-4" />;
    if (change < 0) return <TrendingDown className="w-4 h-4" />;
    return <Minus className="w-4 h-4" />;
  };

  return (
    <div className="min-h-screen bg-[#09090b] flex items-center justify-center p-6">
      <div className="max-w-2xl w-full">
        {/* Result Header */}
        <div className="text-center mb-8">
          <div
            className={`inline-flex items-center justify-center w-24 h-24 rounded-full mb-4 ${isWinner
                ? "bg-emerald-500/10 border-4 border-emerald-500/20"
                : "bg-red-500/10 border-4 border-red-500/20"
              }`}
          >
            <Trophy
              className={`w-12 h-12 ${isWinner ? "text-emerald-500" : "text-red-500"}`}
            />
          </div>
          <h1
            className={`font-mono text-4xl font-bold mb-2 ${isWinner ? "text-emerald-500" : "text-red-500"
              }`}
          >
            {isWinner ? "VICTORY!" : "DEFEAT"}
          </h1>
          <p className="text-slate-400 text-sm font-sans">
            {isForfeit
              ? isWinner
                ? "Your opponent forfeited the match"
                : "You forfeited the match"
              : isWinner
                ? "You solved the problem first!"
                : "Your opponent solved the problem first"}
          </p>
        </div>

        {/* Players Stats Card */}
        <div className="bg-[#0c0c0e] rounded-xl border border-slate-800 p-6 mb-6">
          <h2 className="font-mono text-slate-100 font-bold mb-6 flex items-center gap-2 text-lg">
            <Zap className="w-5 h-5 text-amber-500" />
            Rating Changes
          </h2>

          {/* Current User */}
          <div className="bg-[#09090b] rounded-lg p-5 mb-4 border border-slate-800">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div
                  className={`w-12 h-12 rounded-full flex items-center justify-center border ${isWinner
                      ? "bg-emerald-500/10 border-emerald-500/20"
                      : "bg-red-500/10 border-red-500/20"
                    }`}
                >
                  <User
                    className={`w-6 h-6 ${isWinner ? "text-emerald-500" : "text-red-500"}`}
                  />
                </div>
                <div>
                  <p className="font-mono text-slate-100 font-bold">
                    {currentPlayer?.name || "You"}
                  </p>
                  <p className="text-xs text-slate-500 font-sans mt-0.5">
                    {isWinner ? "Winner" : "Loser"}
                  </p>
                </div>
              </div>

              <div className="text-right">
                <div className="flex items-center gap-3 justify-end mb-1">
                  <span className="font-mono text-slate-500 text-sm">
                    {currentPlayer?.oldRating}
                  </span>
                  <span className="text-slate-600">→</span>
                  <span className="font-mono text-slate-100 font-bold text-lg">
                    {currentPlayer?.newRating}
                  </span>
                </div>
                <div
                  className={`flex items-center gap-1 justify-end ${getRatingChangeColor(currentPlayer?.change)}`}
                >
                  {getRatingChangeIcon(currentPlayer?.change)}
                  <span className="font-mono text-sm font-bold">
                    {currentPlayer?.change > 0 ? "+" : ""}
                    {currentPlayer?.change}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Opponent */}
          <div className="bg-[#09090b] rounded-lg p-5 border border-slate-800">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div
                  className={`w-12 h-12 rounded-full flex items-center justify-center border ${!isWinner
                      ? "bg-emerald-500/10 border-emerald-500/20"
                      : "bg-red-500/10 border-red-500/20"
                    }`}
                >
                  <User
                    className={`w-6 h-6 ${!isWinner ? "text-emerald-500" : "text-red-500"}`}
                  />
                </div>
                <div>
                  <p className="font-mono text-slate-100 font-bold">
                    {opponentPlayer?.name || "Opponent"}
                  </p>
                  <p className="text-xs text-slate-500 font-sans mt-0.5">
                    {!isWinner ? "Winner" : "Loser"}
                  </p>
                </div>
              </div>

              <div className="text-right">
                <div className="flex items-center gap-3 justify-end mb-1">
                  <span className="font-mono text-slate-500 text-sm">
                    {opponentPlayer?.oldRating}
                  </span>
                  <span className="text-slate-600">→</span>
                  <span className="font-mono text-slate-100 font-bold text-lg">
                    {opponentPlayer?.newRating}
                  </span>
                </div>
                <div
                  className={`flex items-center gap-1 justify-end ${getRatingChangeColor(opponentPlayer?.change)}`}
                >
                  {getRatingChangeIcon(opponentPlayer?.change)}
                  <span className="font-mono text-sm font-bold">
                    {opponentPlayer?.change > 0 ? "+" : ""}
                    {opponentPlayer?.change}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex gap-4">
          <button
            onClick={() => navigate("/home")}
            className="flex-1 bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 font-bold py-3.5 px-6 rounded-lg transition-all duration-200 flex items-center justify-center gap-2 shadow-sm"
          >
            <Home className="w-5 h-5" />
            <span className="font-mono text-sm">Return Home</span>
          </button>
        </div>

        {/* Match ID */}
        <div className="mt-8 text-center">
          <p className="text-slate-600 text-xs font-mono uppercase tracking-wider">
            Match ID: {matchResult.matchId}
          </p>
        </div>
      </div>
    </div>
  );
}
