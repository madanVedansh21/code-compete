import React, { useState, useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { io } from "socket.io-client";
import {
  Code,
  Play,
  Send,
  Trophy,
  User,
  Clock,
  Zap,
  CheckCircle,
  XCircle,
  Loader,
} from "lucide-react";

export default function CodingArena() {
  const location = useLocation();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [matchData, setMatchData] = useState(location.state?.matchData || null);
  const [socket, setSocket] = useState(null);
  const [code, setCode] = useState("// Write your code here\n");
  const [language, setLanguage] = useState("javascript");
  const [output, setOutput] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [testResults, setTestResults] = useState(null);
  const [remainingAttempts, setRemainingAttempts] = useState(4);
  const [timeElapsed, setTimeElapsed] = useState(0);
  const [player1Data, setPlayer1Data] = useState(null);
  const [player2Data, setPlayer2Data] = useState(null);

  // Fetch player details
  useEffect(() => {
    const fetchPlayerDetails = async () => {
      try {
        const apiBaseUrl =
          import.meta.env.VITE_BACKEND_URL || "http://localhost:8000";

        if (matchData?.p1) {
          const res1 = await fetch(
            `${apiBaseUrl}/api/user/getuser/${matchData.p1}`,
            {
              credentials: "include",
            },
          );
          const data1 = await res1.json();
          if (data1.success) {
            setPlayer1Data(data1.data);
          }
        }

        if (matchData?.p2) {
          const res2 = await fetch(
            `${apiBaseUrl}/api/user/getuser/${matchData.p2}`,
            {
              credentials: "include",
            },
          );
          const data2 = await res2.json();
          if (data2.success) {
            setPlayer2Data(data2.data);
          }
        }
      } catch (error) {
        console.error("Error fetching player details:", error);
      }
    };

    if (matchData) {
      fetchPlayerDetails();
    }
  }, [matchData]);

  // Redirect if no match data
  useEffect(() => {
    if (!matchData) {
      navigate("/home");
    }
  }, [matchData, navigate]);

  // Connect to Socket.IO
  useEffect(() => {
    const apiBaseUrl =
      import.meta.env.VITE_BACKEND_URL || "http://localhost:8000";
    const socketConnection = io(apiBaseUrl, {
      withCredentials: true,
      transports: ["websocket", "polling"],
    });

    socketConnection.on("connect", () => {
      console.log("Connected to coding arena socket");
    });

    socketConnection.on("match:submit:success", (data) => {
      console.log("Submission result:", data);
      setIsSubmitting(false);
      setTestResults(data);
      setRemainingAttempts(data.remaining);
      setOutput({
        success: true,
        message: data.message,
        allPassed: data.allPassed,
      });
    });

    socketConnection.on("match:submit:error", (data) => {
      console.error("Submission error:", data);
      setIsSubmitting(false);
      setOutput({
        success: false,
        message: data.message,
      });
    });

    setSocket(socketConnection);

    return () => {
      socketConnection.disconnect();
    };
  }, []);

  // Timer
  useEffect(() => {
    const timer = setInterval(() => {
      setTimeElapsed((prev) => prev + 1);
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, "0")}`;
  };

  const handleSubmit = () => {
    if (!socket || !matchData) return;
    if (isSubmitting) return;

    setIsSubmitting(true);
    setOutput(null);
    setTestResults(null);

    socket.emit("match:submit", {
      matchId: matchData.matchId,
      code: code,
      language: language,
    });
  };

  const isOpponent = (playerId) => {
    return playerId !== user?.userId;
  };

  return (
    <div className="min-h-screen bg-linear-to-br from-slate-900 via-slate-800 to-slate-900">
      {/* Top Bar */}
      <div className="bg-slate-800/50 backdrop-blur-xl border-b border-slate-700/50 px-6 py-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          {/* Player 1 Info */}
          <div className="flex items-center gap-4">
            {player1Data?.avatarUrl ? (
              <img
                src={player1Data.avatarUrl}
                alt={player1Data.fullName}
                className="w-12 h-12 rounded-full object-cover border-2 border-emerald-300/30"
              />
            ) : (
              <div className="w-12 h-12 rounded-full bg-linear-to-br from-emerald-400 to-emerald-600 flex items-center justify-center border-2 border-emerald-300/30">
                <User className="w-6 h-6 text-white" />
              </div>
            )}
            <div>
              <h3 className="code-font text-white font-semibold">
                {player1Data?.fullName || matchData?.p1 || "Player 1"}
              </h3>
              <div className="flex items-center gap-1 text-emerald-400">
                <Zap className="w-3 h-3" />
                <span className="code-font text-xs">
                  {player1Data?.rating || 1000}
                </span>
              </div>
            </div>
          </div>

          {/* Match Info */}
          <div className="text-center">
            <div className="flex items-center gap-2 justify-center mb-1">
              <Trophy className="w-5 h-5 text-amber-400" />
              <span className="code-font text-white font-bold">
                CODING ARENA
              </span>
            </div>
            <div className="flex items-center gap-2 text-slate-400 text-sm">
              <Clock className="w-4 h-4" />
              <span className="code-font">{formatTime(timeElapsed)}</span>
            </div>
          </div>

          {/* Player 2 Info */}
          <div className="flex items-center gap-4">
            <div>
              <h3 className="code-font text-white font-semibold text-right">
                {player2Data?.fullName || matchData?.p2 || "Player 2"}
              </h3>
              <div className="flex items-center gap-1 text-blue-400 justify-end">
                <Zap className="w-3 h-3" />
                <span className="code-font text-xs">
                  {player2Data?.rating || 1000}
                </span>
              </div>
            </div>
            {player2Data?.avatarUrl ? (
              <img
                src={player2Data.avatarUrl}
                alt={player2Data.fullName}
                className="w-12 h-12 rounded-full object-cover border-2 border-blue-300/30"
              />
            ) : (
              <div className="w-12 h-12 rounded-full bg-linear-to-br from-blue-400 to-blue-600 flex items-center justify-center border-2 border-blue-300/30">
                <User className="w-6 h-6 text-white" />
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Main Arena */}
      <div className="max-w-7xl mx-auto p-6">
        <div className="grid grid-cols-2 gap-6">
          {/* Left: Problem & Code Editor */}
          <div className="space-y-4">
            {/* Problem Statement */}
            <div className="bg-slate-800/50 backdrop-blur-xl rounded-xl border border-slate-700/50 p-6">
              <div className="flex items-center gap-2 mb-4">
                <Code className="w-5 h-5 text-emerald-400" />
                <h2 className="code-font text-xl text-white font-bold">
                  Problem
                </h2>
              </div>
              <div className="text-slate-300 space-y-3">
                <p className="text-sm leading-relaxed">
                  {matchData?.problem?.title || "Two Sum"}
                </p>
                <p className="text-sm text-slate-400 leading-relaxed">
                  {matchData?.problem?.description ||
                    "Given an array of integers, return indices of the two numbers that add up to a specific target."}
                </p>
              </div>
            </div>

            {/* Code Editor */}
            <div className="bg-slate-800/50 backdrop-blur-xl rounded-xl border border-slate-700/50 overflow-hidden">
              <div className="bg-slate-700/50 px-4 py-3 flex items-center justify-between border-b border-slate-600/50">
                <div className="flex items-center gap-2">
                  <div className="flex gap-1.5">
                    <div className="w-3 h-3 rounded-full bg-red-500"></div>
                    <div className="w-3 h-3 rounded-full bg-amber-500"></div>
                    <div className="w-3 h-3 rounded-full bg-emerald-500"></div>
                  </div>
                  <span className="code-font text-slate-400 text-sm ml-3">
                    Solution.{language === "javascript" ? "js" : language}
                  </span>
                </div>
                <select
                  value={language}
                  onChange={(e) => setLanguage(e.target.value)}
                  className="bg-slate-600/50 text-white code-font text-sm px-3 py-1.5 rounded border border-slate-500/50 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                >
                  <option value="javascript">JavaScript</option>
                  <option value="python">Python</option>
                  <option value="java">Java</option>
                  <option value="cpp">C++</option>
                </select>
              </div>
              <textarea
                value={code}
                onChange={(e) => setCode(e.target.value)}
                className="w-full h-96 bg-slate-900/50 text-slate-100 code-font text-sm p-4 focus:outline-none resize-none"
                spellCheck={false}
              />
            </div>

            {/* Submit Button */}
            <button
              onClick={handleSubmit}
              disabled={isSubmitting || remainingAttempts <= 0}
              className="w-full bg-linear-to-r from-emerald-500 to-emerald-600 hover:from-emerald-400 hover:to-emerald-500 disabled:from-slate-600 disabled:to-slate-700 text-white font-bold py-4 px-6 rounded-xl transition-all duration-300 flex items-center justify-center gap-3"
            >
              {isSubmitting ? (
                <>
                  <Loader className="w-5 h-5 animate-spin" />
                  <span className="code-font">Submitting...</span>
                </>
              ) : (
                <>
                  <Send className="w-5 h-5" />
                  <span className="code-font">
                    Submit Code ({remainingAttempts} attempts left)
                  </span>
                </>
              )}
            </button>
          </div>

          {/* Right: Test Results & Output */}
          <div className="space-y-4">
            {/* Output Panel */}
            <div className="bg-slate-800/50 backdrop-blur-xl rounded-xl border border-slate-700/50 p-6">
              <h3 className="code-font text-lg text-white font-bold mb-4 flex items-center gap-2">
                <Play className="w-5 h-5 text-blue-400" />
                Output
              </h3>

              {output ? (
                <div
                  className={`p-4 rounded-lg border ${
                    output.success
                      ? "bg-emerald-500/10 border-emerald-500/30"
                      : "bg-red-500/10 border-red-500/30"
                  }`}
                >
                  <p
                    className={`code-font text-sm ${
                      output.success ? "text-emerald-400" : "text-red-400"
                    }`}
                  >
                    {output.message}
                  </p>
                  {output.allPassed && (
                    <p className="text-emerald-300 text-xs mt-2">
                      🎉 Congratulations! All test cases passed!
                    </p>
                  )}
                </div>
              ) : (
                <p className="text-slate-400 text-sm code-font">
                  Submit your code to see results...
                </p>
              )}
            </div>

            {/* Test Results */}
            {testResults && (
              <div className="bg-slate-800/50 backdrop-blur-xl rounded-xl border border-slate-700/50 p-6">
                <h3 className="code-font text-lg text-white font-bold mb-4">
                  Test Cases ({testResults.passedTests}/{testResults.totalTests}{" "}
                  passed)
                </h3>
                <div className="space-y-2 max-h-64 overflow-y-auto">
                  {testResults.results?.map((result, idx) => (
                    <div
                      key={idx}
                      className={`p-3 rounded-lg border flex items-center gap-3 ${
                        result.passed
                          ? "bg-emerald-500/10 border-emerald-500/30"
                          : "bg-red-500/10 border-red-500/30"
                      }`}
                    >
                      {result.passed ? (
                        <CheckCircle className="w-5 h-5 text-emerald-400 shrink-0" />
                      ) : (
                        <XCircle className="w-5 h-5 text-red-400 shrink-0" />
                      )}
                      <div className="flex-1">
                        <p
                          className={`code-font text-sm ${
                            result.passed ? "text-emerald-400" : "text-red-400"
                          }`}
                        >
                          Test Case {idx + 1}
                        </p>
                        {!result.passed && result.error && (
                          <p className="text-xs text-slate-400 mt-1">
                            {result.error}
                          </p>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Tips */}
            <div className="bg-linear-to-r from-purple-500/10 to-blue-500/10 backdrop-blur-xl rounded-xl border border-purple-500/30 p-4">
              <p className="text-purple-300 text-sm">
                💡 <span className="font-semibold">Tip:</span> Test your code
                locally before submitting to save attempts!
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
