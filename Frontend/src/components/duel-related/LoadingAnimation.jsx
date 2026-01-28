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
    <div className="fixed inset-0 bg-[#09090b] flex items-center justify-center z-50 overflow-hidden">
      {/* Subtle Grid Background */}
      <div className="absolute inset-0 opacity-10 pointer-events-none">
        <div
          className="w-full h-full"
          style={{
            backgroundImage:
              "linear-gradient(rgba(16, 185, 129, 0.1) 1px, transparent 1px), linear-gradient(90deg, rgba(16, 185, 129, 0.1) 1px, transparent 1px)",
            backgroundSize: "40px 40px",
          }}
        ></div>
      </div>

      <div className="relative z-10 w-full max-w-4xl px-6">
        {/* Main Content Card */}
        <div className="bg-[#0c0c0e] rounded-xl border border-slate-800 shadow-2xl overflow-hidden">
          {/* Header */}
          <div className="border-b border-slate-800 px-8 py-6 text-center">
            <div className="flex items-center justify-center gap-3 mb-3">
              <Cpu className="w-8 h-8 text-emerald-500" strokeWidth={1.5} />
              <h1 className="font-mono text-2xl text-slate-100 font-bold tracking-tight">
                MATCH FOUND
              </h1>
            </div>
            <p className="text-slate-500 text-sm font-sans">
              Preparing coding environment...
            </p>
          </div>

          {/* Players Section */}
          <div className="p-8">
            <div className="grid grid-cols-3 gap-6 items-center mb-8">
              {/* Player 1 */}
              <div className="flex flex-col items-center gap-4 p-6 bg-[#09090b] rounded-xl border border-slate-800">
                <div className="relative">
                  {player1Data?.avatarUrl ? (
                    <img
                      src={player1Data.avatarUrl}
                      alt={player1Data.fullName}
                      className="w-20 h-20 rounded-xl object-cover border border-slate-700"
                    />
                  ) : (
                    <div className="w-20 h-20 rounded-xl bg-slate-800 border border-slate-700 flex items-center justify-center">
                      <User
                        className="w-10 h-10 text-slate-500"
                        strokeWidth={1.5}
                      />
                    </div>
                  )}
                </div>
                <div className="text-center">
                  <h3 className="font-mono text-base text-slate-100 font-bold mb-1">
                    {player1Data?.fullName || matchData?.p1 || "Player 1"}
                  </h3>
                  <div className="flex items-center justify-center gap-1.5 bg-emerald-500/10 px-3 py-0.5 rounded border border-emerald-500/20 mx-auto w-fit">
                    <Zap className="w-3 h-3 text-emerald-500" fill="currentColor" />
                    <span className="font-mono text-xs font-bold text-emerald-500">
                      {player1Data?.rating || 1000}
                    </span>
                  </div>
                </div>
              </div>

              {/* Timer Section (centered) */}
              <div className="flex flex-col items-center justify-center">
                <div className="w-16 h-16 rounded-full bg-[#09090b] border border-slate-800 flex items-center justify-center mb-4 shadow-inner">
                  <span className="font-mono text-lg text-slate-400 font-bold">
                    VS
                  </span>
                </div>
                <div className="flex flex-col items-center justify-center">
                  <p className="text-slate-500 text-xs font-mono uppercase tracking-widest mb-1">Starting in</p>
                  <p className="font-mono text-emerald-500 text-4xl font-bold tracking-tight">
                    {countdown}s
                  </p>
                </div>
              </div>

              {/* Player 2 */}
              <div className="flex flex-col items-center gap-4 p-6 bg-[#09090b] rounded-xl border border-slate-800">
                <div className="relative">
                  {player2Data?.avatarUrl ? (
                    <img
                      src={player2Data.avatarUrl}
                      alt={player2Data.fullName}
                      className="w-20 h-20 rounded-xl object-cover border border-slate-700"
                    />
                  ) : (
                    <div className="w-20 h-20 rounded-xl bg-slate-800 border border-slate-700 flex items-center justify-center">
                      <User
                        className="w-10 h-10 text-slate-500"
                        strokeWidth={1.5}
                      />
                    </div>
                  )}
                </div>
                <div className="text-center">
                  <h3 className="font-mono text-base text-slate-100 font-bold mb-1">
                    {player2Data?.fullName || matchData?.p2 || "Player 2"}
                  </h3>
                  <div className="flex items-center justify-center gap-1.5 bg-blue-500/10 px-3 py-0.5 rounded border border-blue-500/20 mx-auto w-fit">
                    <Zap className="w-3 h-3 text-blue-500" fill="currentColor" />
                    <span className="font-mono text-xs font-bold text-blue-500">
                      {player2Data?.rating || 1000}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Loading Steps */}
            <div className="mb-8 space-y-3">
              {loadingSteps.map((step, index) => (
                <div
                  key={index}
                  className="flex items-center gap-4 px-4 py-3 bg-[#09090b] rounded-lg border border-slate-800 transition-all duration-300"
                >
                  <div
                    className={`w-6 h-6 rounded-full border flex items-center justify-center transition-colors duration-300 ${step.complete
                        ? "border-emerald-500 bg-emerald-500/10"
                        : "border-slate-700 bg-slate-800"
                      }`}
                  >
                    {step.complete && (
                      <Check
                        className="w-3.5 h-3.5 text-emerald-500"
                        strokeWidth={3}
                      />
                    )}
                  </div>
                  <span
                    className={`font-mono text-sm transition-colors duration-300 ${step.complete ? "text-emerald-500 font-bold" : "text-slate-500"
                      }`}
                  >
                    {step.text}
                  </span>
                </div>
              ))}
            </div>

            {/* Progress Bar */}
            <div className="space-y-3">
              <div className="flex items-center justify-between text-sm">
                <span className="font-mono text-slate-500 text-xs font-bold uppercase tracking-wider">
                  System Status: Ready
                </span>
                <span className="font-mono text-emerald-500 font-bold text-xs">
                  {loadingProgress}%
                </span>
              </div>
              <div className="w-full h-1.5 bg-[#09090b] rounded-full overflow-hidden border border-slate-800">
                <div
                  className="h-full bg-emerald-500 transition-all duration-300 ease-out shadow-[0_0_10px_rgba(16,185,129,0.5)]"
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
