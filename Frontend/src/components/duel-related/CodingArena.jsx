import React, { useState, useEffect, useRef } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { io } from "socket.io-client";
import Editor from "@monaco-editor/react";
import Split from "react-split";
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
  ChevronDown,
  ChevronUp,
  LogOut,
} from "lucide-react";
import ErrorBanner from "./ErrorBanner";

export default function CodingArena() {
  const location = useLocation();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [matchData, setMatchData] = useState(location.state?.matchData || null);
  const [socket, setSocket] = useState(null);
  const [code, setCode] = useState("");
  const [language, setLanguage] = useState("cpp");
  const [output, setOutput] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [testResults, setTestResults] = useState(null);
  const [remainingAttempts, setRemainingAttempts] = useState(() => {
    // Initialize from localStorage if available for current match
    if (matchData?.matchId) {
      const saved = localStorage.getItem(`match_${matchData.matchId}_attempts`);
      return saved ? parseInt(saved) : 4;
    }
    return 4;
  });
  const [timeElapsed, setTimeElapsed] = useState(0);
  const [player1Data, setPlayer1Data] = useState(null);
  const [player2Data, setPlayer2Data] = useState(null);
  const [error, setError] = useState(null);
  const [isProblemCollapsed, setIsProblemCollapsed] = useState(false);
  const [showForfeitModal, setShowForfeitModal] = useState(false);
  const editorRef = useRef(null);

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

  // Initialize code editor with boilerplate
  useEffect(() => {
    if (matchData?.questionData) {
      const questionData = matchData.questionData;

      // For question ID 2 and C++, use boilerplate
      if (questionData.id === 2 && language === "cpp") {
        const boilerplate =
          questionData.boilerplate?.cpp || "// Write your code here\n";
        setCode(boilerplate);
      } else if (language === "cpp" && questionData.id === 2) {
        // If switching to C++ for question 2
        const boilerplate =
          questionData.boilerplate?.cpp || "// Write your code here\n";
        setCode(boilerplate);
      } else {
        // For other languages, show coming soon message
        setCode(
          "// Other languages coming soon...\n// Currently only C++ is supported for this problem\n",
        );
      }
    }
  }, [matchData, language]);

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
      // Save to localStorage
      if (matchData?.matchId) {
        localStorage.setItem(
          `match_${matchData.matchId}_attempts`,
          data.remaining.toString(),
        );
      }
      setOutput({
        success: true,
        message: data.message,
        allPassed: data.allPassed,
      });
      setError(null);
    });

    socketConnection.on("match:submit:error", (data) => {
      console.error("Submission error:", data);
      setIsSubmitting(false);
      setOutput({
        success: false,
        message: data.message,
      });
      setError(data.message);
    });

    socketConnection.on("match:ended", (data) => {
      console.log("[CodingArena] Received match:ended event");
      console.log(
        "[CodingArena] Match ended data:",
        JSON.stringify(data, null, 2),
      );
      console.log("[CodingArena] Navigating to /match-ended");

      // Clean up socket before navigation
      socketConnection.disconnect();

      // Navigate to match ended screen with results
      navigate("/match-ended", { state: { matchResult: data }, replace: true });
    });

    setSocket(socketConnection);

    return () => {
      socketConnection.disconnect();
    };
  }, [navigate, matchData]);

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

    // Check if using supported language
    if (language !== "cpp") {
      setError("Only C++ is currently supported for this problem");
      return;
    }

    // Get code from Monaco Editor
    const editorCode = editorRef.current?.getValue() || code;

    setIsSubmitting(true);
    setOutput(null);
    setTestResults(null);
    setError(null);

    socket.emit("match:submit", {
      matchId: matchData.matchId,
      code: editorCode,
      language: language,
    });
  };

  const handleEditorDidMount = (editor, monaco) => {
    editorRef.current = editor;
  };

  const handleForfeit = () => {
    setShowForfeitModal(true);
  };

  const confirmForfeit = () => {
    if (!socket || !matchData) return;

    console.log("[CodingArena] Emitting match:forfeit");
    console.log("[CodingArena] Match ID:", matchData.matchId);
    console.log("[CodingArena] User ID:", user?._id);

    socket.emit("match:forfeit", {
      matchId: matchData.matchId,
      userId: user?._id,
    });

    setShowForfeitModal(false);
  };

  const cancelForfeit = () => {
    setShowForfeitModal(false);
  };

  const isOpponent = (playerId) => {
    return playerId !== user?._id;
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
          <div className="flex items-center gap-6">
            <button
              onClick={handleForfeit}
              className="bg-red-500/10 hover:bg-red-500/20 border border-red-500/30 text-red-400 px-3 py-1.5 rounded-lg transition-all duration-300 flex items-center gap-2"
            >
              <LogOut className="w-4 h-4" />
              <span className="code-font text-xs">Forfeit</span>
            </button>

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

            <div className="w-25"></div>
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

      {/* Error Banner */}
      {error && (
        <div className="max-w-7xl mx-auto px-6 pt-4">
          <ErrorBanner error={error} onClose={() => setError(null)} />
        </div>
      )}

      {/* Main Arena */}
      <div className="h-[calc(100vh-140px)]">
        <Split
          className="split flex h-full"
          sizes={[35, 65]}
          minSize={[300, 400]}
          gutterSize={8}
          gutterAlign="center"
          direction="horizontal"
          cursor="col-resize"
        >
          {/* Left: Problem Statement */}
          <div className="flex flex-col h-full overflow-hidden bg-slate-800/50 backdrop-blur-xl border-r border-slate-700/50">
            <div
              className="flex items-center justify-between px-4 py-3 border-b border-slate-700/50 cursor-pointer hover:bg-slate-700/30 transition-colors"
              onClick={() => setIsProblemCollapsed(!isProblemCollapsed)}
            >
              <div className="flex items-center gap-2">
                <Code className="w-4 h-4 text-emerald-400" />
                <h2 className="code-font text-sm text-white font-bold">
                  Problem
                </h2>
              </div>
              {isProblemCollapsed ? (
                <ChevronDown className="w-4 h-4 text-slate-400" />
              ) : (
                <ChevronUp className="w-4 h-4 text-slate-400" />
              )}
            </div>

            {!isProblemCollapsed && (
              <div className="flex-1 overflow-y-auto px-4 py-4">
                <div className="text-slate-300 space-y-3">
                  <div>
                    <h3 className="text-base font-bold text-white mb-2">
                      {matchData?.questionData?.title || "Two Sum"}
                    </h3>
                    <p className="text-xs text-slate-400 leading-relaxed">
                      {matchData?.questionData?.description ||
                        "Given an array of integers, return indices of the two numbers that add up to a specific target."}
                    </p>
                  </div>

                  {matchData?.questionData?.examples &&
                    matchData.questionData.examples.length > 0 && (
                      <div>
                        <h4 className="text-sm font-semibold text-white mb-2">
                          Examples:
                        </h4>
                        {matchData.questionData.examples.map((example, idx) => (
                          <div
                            key={idx}
                            className="bg-slate-900/50 rounded-lg p-2 code-font text-xs mb-2"
                          >
                            <p className="text-slate-300">
                              <span className="text-emerald-400">Input:</span>{" "}
                              {example.input}
                            </p>
                            <p className="text-slate-300">
                              <span className="text-emerald-400">Output:</span>{" "}
                              {example.output}
                            </p>
                            {example.explanation && (
                              <p className="text-slate-400 mt-1">
                                <span className="text-blue-400">
                                  Explanation:
                                </span>{" "}
                                {example.explanation}
                              </p>
                            )}
                          </div>
                        ))}
                      </div>
                    )}

                  {matchData?.questionData?.constraints &&
                    matchData.questionData.constraints.length > 0 && (
                      <div>
                        <h4 className="text-sm font-semibold text-white mb-2">
                          Constraints:
                        </h4>
                        <ul className="list-disc list-inside text-xs text-slate-400 space-y-0.5">
                          {matchData.questionData.constraints.map(
                            (constraint, idx) => (
                              <li key={idx}>{constraint}</li>
                            ),
                          )}
                        </ul>
                      </div>
                    )}
                </div>
              </div>
            )}
          </div>

          {/* Right: Code Editor & Output with Vertical Split */}
          <div className="flex flex-col h-full">
            <Split
              className="split-vertical flex flex-col h-full"
              sizes={[60, 40]}
              minSize={[200, 150]}
              gutterSize={8}
              direction="vertical"
              cursor="row-resize"
            >
              {/* Code Editor */}
              <div className="bg-slate-800/50 backdrop-blur-xl overflow-hidden flex flex-col">
                <div className="bg-slate-700/50 px-4 py-2 flex items-center justify-between border-b border-slate-600/50">
                  <div className="flex items-center gap-2">
                    <div className="flex gap-1.5">
                      <div className="w-2.5 h-2.5 rounded-full bg-red-500"></div>
                      <div className="w-2.5 h-2.5 rounded-full bg-amber-500"></div>
                      <div className="w-2.5 h-2.5 rounded-full bg-emerald-500"></div>
                    </div>
                    <span className="code-font text-slate-400 text-xs ml-2">
                      Solution.
                      {language === "cpp"
                        ? "cpp"
                        : language === "javascript"
                          ? "js"
                          : language}
                    </span>
                  </div>
                  <select
                    value={language}
                    onChange={(e) => setLanguage(e.target.value)}
                    className="bg-slate-600/50 text-white code-font text-xs px-2 py-1 rounded border border-slate-500/50 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  >
                    <option value="cpp">C++</option>
                    <option value="javascript" disabled>
                      JavaScript (Coming Soon)
                    </option>
                    <option value="python" disabled>
                      Python (Coming Soon)
                    </option>
                    <option value="java" disabled>
                      Java (Coming Soon)
                    </option>
                  </select>
                </div>

                <div className="flex-1 overflow-hidden">
                  <Editor
                    height="100%"
                    defaultLanguage="cpp"
                    language="cpp"
                    value={code}
                    onChange={(value) => setCode(value || "")}
                    onMount={handleEditorDidMount}
                    theme="vs-dark"
                    options={{
                      fontSize: 13,
                      minimap: { enabled: false },
                      scrollBeyondLastLine: false,
                      automaticLayout: true,
                      tabSize: 2,
                      wordWrap: "on",
                      lineNumbers: "on",
                      glyphMargin: false,
                      folding: true,
                      lineDecorationsWidth: 10,
                      lineNumbersMinChars: 3,
                      renderLineHighlight: "all",
                      scrollbar: {
                        verticalScrollbarSize: 10,
                        horizontalScrollbarSize: 10,
                      },
                    }}
                  />
                </div>

                {/* Submit Button */}
                <div className="p-3 border-t border-slate-700/50">
                  <button
                    onClick={handleSubmit}
                    disabled={isSubmitting || remainingAttempts <= 0}
                    className="w-full bg-linear-to-r from-emerald-500 to-emerald-600 hover:from-emerald-400 hover:to-emerald-500 disabled:from-slate-600 disabled:to-slate-700 text-white font-bold py-2.5 px-4 rounded-lg transition-all duration-300 flex items-center justify-center gap-2"
                  >
                    {isSubmitting ? (
                      <>
                        <Loader className="w-4 h-4 animate-spin" />
                        <span className="code-font text-sm">Submitting...</span>
                      </>
                    ) : (
                      <>
                        <Send className="w-4 h-4" />
                        <span className="code-font text-sm">
                          Submit ({remainingAttempts} attempts left)
                        </span>
                      </>
                    )}
                  </button>
                </div>
              </div>

              {/* Output & Test Results */}
              <div className="bg-slate-800/50 backdrop-blur-xl overflow-hidden flex flex-col">
                <div className="bg-slate-700/50 px-4 py-2 flex items-center justify-between border-b border-slate-600/50">
                  <div className="flex items-center gap-2">
                    <Play className="w-4 h-4 text-blue-400" />
                    <h3 className="code-font text-xs text-white font-bold">
                      Test Results
                    </h3>
                  </div>
                  {testResults && (
                    <span className="code-font text-xs text-slate-400">
                      {testResults.passedTests}/{testResults.totalTests} passed
                    </span>
                  )}
                </div>

                <div className="flex-1 overflow-y-auto p-3">
                  {output ? (
                    <div className="space-y-2">
                      <div
                        className={`p-2.5 rounded-lg border ${
                          output.success
                            ? "bg-emerald-500/10 border-emerald-500/30"
                            : "bg-red-500/10 border-red-500/30"
                        }`}
                      >
                        <p
                          className={`code-font text-xs ${
                            output.success ? "text-emerald-400" : "text-red-400"
                          }`}
                        >
                          {output.message}
                        </p>
                        {output.allPassed && (
                          <p className="text-emerald-300 text-xs mt-1">
                            🎉 Congratulations! All test cases passed!
                          </p>
                        )}
                      </div>

                      {testResults && testResults.results && (
                        <div className="space-y-1.5">
                          {testResults.results.map((result, idx) => (
                            <div
                              key={idx}
                              className={`p-2 rounded-lg border flex items-center gap-2 ${
                                result.passed
                                  ? "bg-emerald-500/10 border-emerald-500/30"
                                  : "bg-red-500/10 border-red-500/30"
                              }`}
                            >
                              {result.passed ? (
                                <CheckCircle className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                              ) : (
                                <XCircle className="w-3.5 h-3.5 text-red-400 shrink-0" />
                              )}
                              <div className="flex-1">
                                <p
                                  className={`code-font text-xs ${
                                    result.passed
                                      ? "text-emerald-400"
                                      : "text-red-400"
                                  }`}
                                >
                                  Test Case {idx + 1}
                                </p>
                                {!result.passed && result.error && (
                                  <p className="text-xs text-slate-400 mt-0.5">
                                    {result.error}
                                  </p>
                                )}
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  ) : (
                    <div className="text-center py-12">
                      <p className="text-slate-400 text-xs code-font">
                        Submit your code to see test results...
                      </p>
                      <p className="text-slate-500 text-xs mt-2">
                        💡 Write your solution in the editor above
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </Split>
          </div>
        </Split>
      </div>

      {/* Forfeit Confirmation Modal */}
      {showForfeitModal && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-slate-800 border-2 border-red-500/30 rounded-xl p-6 max-w-md w-full shadow-2xl">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-12 h-12 rounded-full bg-red-500/20 border-2 border-red-500/50 flex items-center justify-center">
                <LogOut className="w-6 h-6 text-red-400" />
              </div>
              <div>
                <h3 className="code-font text-xl font-bold text-white">
                  Forfeit Match?
                </h3>
                <p className="text-sm text-slate-400">
                  This action cannot be undone
                </p>
              </div>
            </div>

            <p className="text-slate-300 mb-6 leading-relaxed">
              Are you sure you want to forfeit this match? You will lose rating
              points and the match will be recorded as a loss.
            </p>

            <div className="flex gap-3">
              <button
                onClick={cancelForfeit}
                className="flex-1 bg-slate-700 hover:bg-slate-600 text-white font-bold py-3 px-4 rounded-lg transition-all duration-300"
              >
                <span className="code-font">Cancel</span>
              </button>
              <button
                onClick={confirmForfeit}
                className="flex-1 bg-red-500 hover:bg-red-600 text-white font-bold py-3 px-4 rounded-lg transition-all duration-300 flex items-center justify-center gap-2"
              >
                <LogOut className="w-4 h-4" />
                <span className="code-font">Forfeit</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
