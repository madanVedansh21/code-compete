import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Cpu, User, Zap, Trophy, Clock, Check } from "lucide-react";

export default function LoadingAnimation({ matchData, onComplete }) {
  const navigate = useNavigate();
  const [countdown, setCountdown] = useState(5);
  const [loadingProgress, setLoadingProgress] = useState(0);
  const [player1Data, setPlayer1Data] = useState(null);
  const [player2Data, setPlayer2Data] = useState(null);
  const [loadingSteps, setLoadingSteps] = useState([
    { text: "Initializing arena environment", complete: false },
    { text: "Loading problem statement", complete: false },
    { text: "Setting up code execution environment", complete: false },
    { text: "Preparing test cases", complete: false },
  ]);

  // Fetch player details
  useEffect(() => {
    const fetchPlayerDetails = async () => {
      try {
        const apiBaseUrl =
          import.meta.env.VITE_BACKEND_URL || "http://localhost:8000";

        // console.log("[LoadingAnimation] Fetching player details...");
        // console.log("[LoadingAnimation] Match data:", matchData);
        // console.log("[LoadingAnimation] API Base URL:", apiBaseUrl);

        if (matchData?.p1) {
          const url1 = `${apiBaseUrl}/api/user/getuser/${matchData.p1}`;
          // console.log("[LoadingAnimation] Fetching Player 1 from:", url1);

          const res1 = await fetch(url1, {
            credentials: "include",
          });

          // console.log(
          //   "[LoadingAnimation] Player 1 response status:",
          //   res1.status,
          // );
          const data1 = await res1.json();
          // console.log("[LoadingAnimation] Player 1 data:", data1);

          if (data1.success) {
            setPlayer1Data(data1.data);
            // console.log("[LoadingAnimation] Player 1 data set:", data1.data);
          } else {
            console.error("[LoadingAnimation] Player 1 fetch failed:", data1);
          }
        }

        if (matchData?.p2) {
          const url2 = `${apiBaseUrl}/api/user/getuser/${matchData.p2}`;
          // console.log("[LoadingAnimation] Fetching Player 2 from:", url2);

          const res2 = await fetch(url2, {
            credentials: "include",
          });

          // console.log(
          //   "[LoadingAnimation] Player 2 response status:",
          //   res2.status,
          // );
          const data2 = await res2.json();
          // console.log("[LoadingAnimation] Player 2 data:", data2);

          if (data2.success) {
            // setPlayer2Data(data2.data);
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

    // Loading steps animation
    const stepsTimers = [
      setTimeout(() => {
        setLoadingSteps((prev) =>
          prev.map((step, idx) =>
            idx === 0 ? { ...step, complete: true } : step,
          ),
        );
      }, 800),
      setTimeout(() => {
        setLoadingSteps((prev) =>
          prev.map((step, idx) =>
            idx === 1 ? { ...step, complete: true } : step,
          ),
        );
      }, 1800),
      setTimeout(() => {
        setLoadingSteps((prev) =>
          prev.map((step, idx) =>
            idx === 2 ? { ...step, complete: true } : step,
          ),
        );
      }, 3000),
      setTimeout(() => {
        setLoadingSteps((prev) =>
          prev.map((step, idx) =>
            idx === 3 ? { ...step, complete: true } : step,
          ),
        );
      }, 4200),
    ];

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
      stepsTimers.forEach((timer) => clearTimeout(timer));
      clearTimeout(redirectTimer);
    };
  }, [matchData, navigate, onComplete]);

  return (
    <div className="fixed inset-0 bg-black flex items-center justify-center z-50 overflow-hidden">
      {/* Subtle Grid Background */}
      <div className="absolute inset-0 opacity-10">
        <div
          className="w-full h-full"
          style={{
            backgroundImage:
              "linear-gradient(rgba(34, 197, 94, 0.1) 1px, transparent 1px), linear-gradient(90deg, rgba(34, 197, 94, 0.1) 1px, transparent 1px)",
            backgroundSize: "50px 50px",
          }}
        ></div>
      </div>

      <div className="relative z-10 w-full max-w-4xl px-6">
        {/* Main Content Card */}
        <div className="bg-slate-950/80 backdrop-blur-sm rounded-lg border border-emerald-500/20 shadow-2xl overflow-hidden">
          {/* Header */}
          <div className="border-b border-emerald-500/20 px-8 py-6 text-center">
            <div className="flex items-center justify-center gap-3 mb-3">
              <Cpu className="w-8 h-8 text-emerald-500" strokeWidth={1.5} />
              <h1 className="code-font text-2xl text-white font-medium tracking-wide">
                MATCH FOUND
              </h1>
            </div>
            <p className="text-slate-400 text-sm font-light">
              Preparing coding environment...
            </p>
          </div>

          {/* Players Section */}
          <div className="p-8">
            <div className="grid grid-cols-3 gap-6 items-center mb-8">
              {/* Player 1 */}
              <div className="flex flex-col items-center gap-4 p-6 bg-slate-900/50 rounded-lg border border-slate-800">
                <div className="relative">
                  {player1Data?.avatarUrl ? (
                    <img
                      src={player1Data.avatarUrl}
                      alt={player1Data.fullName}
                      className="w-20 h-20 rounded-full object-cover border-2 border-emerald-500/30"
                    />
                  ) : (
                    <div className="w-20 h-20 rounded-full bg-slate-900 border-2 border-emerald-500/30 flex items-center justify-center">
                      <User
                        className="w-10 h-10 text-emerald-500/70"
                        strokeWidth={1.5}
                      />
                    </div>
                  )}
                </div>
                <div className="text-center">
                  <h3 className="code-font text-base text-white font-medium mb-1">
                    {player1Data?.fullName || matchData?.p1 || "Player 1"}
                  </h3>
                  <div className="flex items-center justify-center gap-1 text-emerald-500/80">
                    <Zap className="w-3 h-3" />
                    <span className="code-font text-xs">
                      {player1Data?.rating || 1000}
                    </span>
                  </div>
                </div>
              </div>

              {/* VS Badge */}
              <div className="flex flex-col items-center justify-center">
                <div className="w-16 h-16 rounded-full bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center">
                  <span className="code-font text-2xl text-emerald-500 font-medium">
                    VS
                  </span>
                </div>
              </div>

              {/* Player 2 */}
              <div className="flex flex-col items-center gap-4 p-6 bg-slate-900/50 rounded-lg border border-slate-800">
                <div className="relative">
                  {player2Data?.avatarUrl ? (
                    <img
                      src={player2Data.avatarUrl}
                      alt={player2Data.fullName}
                      className="w-20 h-20 rounded-full object-cover border-2 border-emerald-500/30"
                    />
                  ) : (
                    <div className="w-20 h-20 rounded-full bg-slate-900 border-2 border-emerald-500/30 flex items-center justify-center">
                      <User
                        className="w-10 h-10 text-emerald-500/70"
                        strokeWidth={1.5}
                      />
                    </div>
                  )}
                </div>
                <div className="text-center">
                  <h3 className="code-font text-base text-white font-medium mb-1">
                    {player2Data?.fullName || matchData?.p2 || "Player 2"}
                  </h3>
                  <div className="flex items-center justify-center gap-1 text-emerald-500/80">
                    <Zap className="w-3 h-3" />
                    <span className="code-font text-xs">
                      {player2Data?.rating || 1000}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Match Info */}
            <div className="bg-slate-900/30 rounded-lg p-6 mb-6 border border-slate-800/50">
              <div className="grid grid-cols-2 gap-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded bg-emerald-500/10 flex items-center justify-center">
                    <Trophy
                      className="w-5 h-5 text-emerald-500/70"
                      strokeWidth={1.5}
                    />
                  </div>
                  <div>
                    <p className="text-slate-500 text-xs">Match ID</p>
                    <p className="code-font text-white text-sm font-medium">
                      {matchData?.problemTittle || "N/A"}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded bg-emerald-500/10 flex items-center justify-center">
                    <Clock
                      className="w-5 h-5 text-emerald-500/70"
                      strokeWidth={1.5}
                    />
                  </div>
                  <div>
                    <p className="text-slate-500 text-xs">Starting in</p>
                    <p className="code-font text-emerald-500 text-2xl font-medium">
                      {countdown}s
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Loading Steps */}
            <div className="mb-6 space-y-2">
              {loadingSteps.map((step, index) => (
                <div
                  key={index}
                  className="flex items-center gap-3 px-4 py-2 bg-slate-900/30 rounded border border-slate-800/50"
                >
                  <div
                    className={`w-5 h-5 rounded-full border flex items-center justify-center ${
                      step.complete
                        ? "border-emerald-500 bg-emerald-500/20"
                        : "border-slate-700"
                    }`}
                  >
                    {step.complete && (
                      <Check
                        className="w-3 h-3 text-emerald-500"
                        strokeWidth={2}
                      />
                    )}
                  </div>
                  <span
                    className={`code-font text-sm ${
                      step.complete ? "text-emerald-500" : "text-slate-500"
                    }`}
                  >
                    {step.text}
                  </span>
                </div>
              ))}
            </div>

            {/* Progress Bar */}
            <div className="space-y-2">
              <div className="flex items-center justify-between text-sm">
                <span className="code-font text-slate-500 text-xs">
                  Loading Arena
                </span>
                <span className="code-font text-emerald-500 font-medium text-xs">
                  {loadingProgress}%
                </span>
              </div>
              <div className="w-full h-1.5 bg-slate-900 rounded-full overflow-hidden border border-slate-800">
                <div
                  className="h-full bg-emerald-500 transition-all duration-300 ease-out"
                  style={{ width: `${loadingProgress}%` }}
                ></div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
