import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Swords, User, Zap, Trophy, Clock } from "lucide-react";

export default function LoadingAnimation({ matchData, onComplete }) {
  const navigate = useNavigate();
  const [countdown, setCountdown] = useState(5);
  const [loadingProgress, setLoadingProgress] = useState(0);
  const [player1Data, setPlayer1Data] = useState(null);
  const [player2Data, setPlayer2Data] = useState(null);

  // Fetch player details
  useEffect(() => {
    const fetchPlayerDetails = async () => {
      try {
        const apiBaseUrl =
          import.meta.env.VITE_BACKEND_URL || "http://localhost:8000";

        console.log("[LoadingAnimation] Fetching player details...");
        console.log("[LoadingAnimation] Match data:", matchData);
        console.log("[LoadingAnimation] API Base URL:", apiBaseUrl);

        if (matchData?.p1) {
          const url1 = `${apiBaseUrl}/api/user/getuser/${matchData.p1}`;
          console.log("[LoadingAnimation] Fetching Player 1 from:", url1);

          const res1 = await fetch(url1, {
            credentials: "include",
          });

          console.log(
            "[LoadingAnimation] Player 1 response status:",
            res1.status,
          );
          const data1 = await res1.json();
          console.log("[LoadingAnimation] Player 1 data:", data1);

          if (data1.success) {
            setPlayer1Data(data1.data);
            console.log("[LoadingAnimation] Player 1 data set:", data1.data);
          } else {
            console.error("[LoadingAnimation] Player 1 fetch failed:", data1);
          }
        }

        if (matchData?.p2) {
          const url2 = `${apiBaseUrl}/api/user/getuser/${matchData.p2}`;
          console.log("[LoadingAnimation] Fetching Player 2 from:", url2);

          const res2 = await fetch(url2, {
            credentials: "include",
          });

          console.log(
            "[LoadingAnimation] Player 2 response status:",
            res2.status,
          );
          const data2 = await res2.json();
          console.log("[LoadingAnimation] Player 2 data:", data2);

          if (data2.success) {
            setPlayer2Data(data2.data);
            console.log("[LoadingAnimation] Player 2 data set:", data2.data);
          } else {
            console.error("[LoadingAnimation] Player 2 fetch failed:", data2);
          }
        }
      } catch (error) {
        console.error(
          "[LoadingAnimation] Error fetching player details:",
          error,
        );
      }
    };

    if (matchData) {
      fetchPlayerDetails();
    }
  }, [matchData]);

  useEffect(() => {
    // Progress bar animation
    const progressInterval = setInterval(() => {
      setLoadingProgress((prev) => {
        if (prev >= 100) {
          clearInterval(progressInterval);
          return 100;
        }
        return prev + 2;
      });
    }, 100);

    // Countdown timer
    const countdownInterval = setInterval(() => {
      setCountdown((prev) => {
        if (prev <= 1) {
          clearInterval(countdownInterval);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    // Navigate after 5 seconds
    const redirectTimer = setTimeout(() => {
      if (onComplete) {
        onComplete(matchData);
      } else {
        // Default: navigate to coding arena with match data
        navigate("/coding-arena", { state: { matchData } });
      }
    }, 5000);

    return () => {
      clearInterval(progressInterval);
      clearInterval(countdownInterval);
      clearTimeout(redirectTimer);
    };
  }, [matchData, navigate, onComplete]);

  return (
    <div className="fixed inset-0 bg-linear-to-br from-slate-900 via-slate-800 to-slate-900 flex items-center justify-center z-50 overflow-hidden">
      {/* Animated Background */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-emerald-500/10 rounded-full blur-3xl animate-pulse"></div>
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-blue-500/10 rounded-full blur-3xl animate-pulse delay-1000"></div>
      </div>

      <div className="relative z-10 w-full max-w-4xl px-6">
        {/* Main Content Card */}
        <div className="bg-slate-800/50 backdrop-blur-xl rounded-2xl border border-slate-700/50 shadow-2xl overflow-hidden">
          {/* Header */}
          <div className="bg-linear-to-r from-emerald-600 to-blue-600 px-8 py-6 text-center">
            <div className="flex items-center justify-center gap-3 mb-2">
              <Swords className="w-8 h-8 text-white animate-bounce" />
              <h1 className="code-font text-3xl text-white font-bold">
                MATCH FOUND!
              </h1>
              <Swords className="w-8 h-8 text-white animate-bounce" />
            </div>
            <p className="text-emerald-100 text-sm">
              Prepare for an epic coding battle
            </p>
          </div>

          {/* Players Section */}
          <div className="p-8">
            <div className="grid grid-cols-3 gap-6 items-center mb-8">
              {/* Player 1 */}
              <div className="flex flex-col items-center gap-4 p-6 bg-slate-700/50 rounded-xl border border-slate-600/50 transform hover:scale-105 transition-transform">
                <div className="relative">
                  {player1Data?.avatarUrl ? (
                    <img
                      src={player1Data.avatarUrl}
                      alt={player1Data.fullName}
                      className="w-20 h-20 rounded-full object-cover border-4 border-emerald-300/30"
                    />
                  ) : (
                    <div className="w-20 h-20 rounded-full bg-linear-to-br from-emerald-400 to-emerald-600 flex items-center justify-center border-4 border-emerald-300/30">
                      <User
                        className="w-10 h-10 text-white"
                        strokeWidth={2.5}
                      />
                    </div>
                  )}
                  <div className="absolute -bottom-2 -right-2 bg-emerald-500 rounded-full p-1.5">
                    <Trophy className="w-4 h-4 text-white" />
                  </div>
                </div>
                <div className="text-center">
                  <h3 className="code-font text-lg text-white font-bold mb-1">
                    {player1Data?.fullName || matchData?.p1 || "Player 1"}
                  </h3>
                  <div className="flex items-center justify-center gap-1 text-emerald-400">
                    <Zap className="w-4 h-4" />
                    <span className="code-font text-sm">
                      {player1Data?.rating || 1000}
                    </span>
                  </div>
                </div>
              </div>

              {/* VS Badge */}
              <div className="flex flex-col items-center justify-center">
                <div className="relative">
                  <div className="w-24 h-24 rounded-full bg-linear-to-br from-red-500 to-orange-500 flex items-center justify-center border-4 border-red-400/30 shadow-lg shadow-red-500/50 animate-pulse">
                    <span className="code-font text-4xl text-white font-black">
                      VS
                    </span>
                  </div>
                  <div className="absolute inset-0 rounded-full bg-linear-to-br from-red-500 to-orange-500 blur-xl opacity-50 animate-ping"></div>
                </div>
              </div>

              {/* Player 2 */}
              <div className="flex flex-col items-center gap-4 p-6 bg-slate-700/50 rounded-xl border border-slate-600/50 transform hover:scale-105 transition-transform">
                <div className="relative">
                  {player2Data?.avatarUrl ? (
                    <img
                      src={player2Data.avatarUrl}
                      alt={player2Data.fullName}
                      className="w-20 h-20 rounded-full object-cover border-4 border-blue-300/30"
                    />
                  ) : (
                    <div className="w-20 h-20 rounded-full bg-linear-to-br from-blue-400 to-blue-600 flex items-center justify-center border-4 border-blue-300/30">
                      <User
                        className="w-10 h-10 text-white"
                        strokeWidth={2.5}
                      />
                    </div>
                  )}
                  <div className="absolute -bottom-2 -right-2 bg-blue-500 rounded-full p-1.5">
                    <Trophy className="w-4 h-4 text-white" />
                  </div>
                </div>
                <div className="text-center">
                  <h3 className="code-font text-lg text-white font-bold mb-1">
                    {player2Data?.fullName || matchData?.p2 || "Player 2"}
                  </h3>
                  <div className="flex items-center justify-center gap-1 text-blue-400">
                    <Zap className="w-4 h-4" />
                    <span className="code-font text-sm">
                      {player2Data?.rating || 1000}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Match Info */}
            <div className="bg-slate-700/30 rounded-xl p-6 mb-6 border border-slate-600/30">
              <div className="grid grid-cols-2 gap-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-purple-500/20 flex items-center justify-center">
                    <Swords className="w-5 h-5 text-purple-400" />
                  </div>
                  <div>
                    <p className="text-slate-400 text-xs">Match ID</p>
                    <p className="code-font text-white text-sm font-semibold">
                      {matchData?.matchId?.slice(0, 8) || "XXXXXXXX"}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-amber-500/20 flex items-center justify-center">
                    <Clock className="w-5 h-5 text-amber-400" />
                  </div>
                  <div>
                    <p className="text-slate-400 text-xs">Starting in</p>
                    <p className="code-font text-white text-2xl font-bold">
                      {countdown}s
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Progress Bar */}
            <div className="space-y-2">
              <div className="flex items-center justify-between text-sm">
                <span className="code-font text-slate-400">
                  Loading Arena...
                </span>
                <span className="code-font text-emerald-400 font-semibold">
                  {loadingProgress}%
                </span>
              </div>
              <div className="w-full h-3 bg-slate-700/50 rounded-full overflow-hidden border border-slate-600/50">
                <div
                  className="h-full bg-linear-to-r from-emerald-500 via-blue-500 to-purple-500 transition-all duration-300 ease-out rounded-full"
                  style={{ width: `${loadingProgress}%` }}
                >
                  <div className="h-full w-full bg-white/20 animate-pulse"></div>
                </div>
              </div>
            </div>

            {/* Tips */}
            <div className="mt-6 text-center">
              <p className="text-slate-400 text-sm">
                💡 <span className="text-slate-300">Pro Tip:</span> Focus on
                test cases and optimize your solution!
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
