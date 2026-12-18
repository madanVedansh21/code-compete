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
      auth: (callback) => callback({ token: localStorage.getItem("token") }),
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
    <div className="min-h-screen bg-[#09090b]">
      {/* Top Bar */}
      <div className="bg-[#0c0c0e] border-b border-slate-800 px-6 py-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          {/* Player 1 Info */}
          <div className="flex items-center gap-4">
            {player1Data?.avatarUrl ? (
              <img
                src={player1Data.avatarUrl}
                alt={player1Data.fullName}
                className="w-12 h-12 rounded-full object-cover border-2 border-slate-700"
              />
            ) : (
              <div className="w-12 h-12 rounded-full bg-slate-800 flex items-center justify-center border-2 border-slate-700">
                <User className="w-6 h-6 text-slate-400" />
              </div>
            )}
            <div>
              <h3 className="font-mono text-slate-100 font-bold text-sm">
                {player1Data?.fullName || matchData?.p1 || "Player 1"}
              </h3>
              <div className="flex items-center gap-1.5 px-2 py-0.5 rounded bg-emerald-500/10 border border-emerald-500/20 w-fit mt-1">
                <Zap className="w-3 h-3 text-emerald-500" strokeWidth={2} />
                <span className="font-mono text-xs font-bold text-emerald-500">
                  {player1Data?.rating || 1000}
                </span>
              </div>
            </div>
          </div>

          {/* Match Info */}
          <div className="flex items-center gap-6">
            <button
              onClick={handleForfeit}
              className="bg-[#09090b] hover:bg-red-500/10 border border-slate-800 hover:border-red-500/50 text-slate-400 hover:text-red-400 px-4 py-2 rounded-lg transition-colors flex items-center gap-2 group"
            >
              <LogOut className="w-4 h-4" />
              <span className="font-mono text-xs font-bold">Forfeit</span>
            </button>

            <div className="text-center">
              <div className="flex items-center gap-2 justify-center mb-1">
                <Trophy className="w-5 h-5 text-amber-500" strokeWidth={2} />
                <span className="font-mono text-slate-100 font-bold tracking-tight">
                  CODING ARENA
                </span>
              </div>
              <div className="flex items-center gap-2 text-slate-500 text-sm font-mono justify-center">
                <Clock className="w-4 h-4" />
                <span>{formatTime(timeElapsed)}</span>
              </div>
            </div>

            <div className="w-25"></div>
          </div>

          {/* Player 2 Info */}
          <div className="flex items-center gap-4">
            <div className="text-right">
              <h3 className="font-mono text-slate-100 font-bold text-sm">
                {player2Data?.fullName || matchData?.p2 || "Player 2"}
              </h3>
              <div className="flex items-center gap-1.5 px-2 py-0.5 rounded bg-blue-500/10 border border-blue-500/20 w-fit mt-1 ml-auto">
                <Zap className="w-3 h-3 text-blue-500" strokeWidth={2} />
                <span className="font-mono text-xs font-bold text-blue-500">
                  {player2Data?.rating || 1000}
                </span>
              </div>
            </div>
            {player2Data?.avatarUrl ? (
              <img
                src={player2Data.avatarUrl}
                alt={player2Data.fullName}
                className="w-12 h-12 rounded-full object-cover border-2 border-slate-700"
              />
            ) : (
              <div className="w-12 h-12 rounded-full bg-slate-800 flex items-center justify-center border-2 border-slate-700">
                <User className="w-6 h-6 text-slate-400" />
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
      <div className="h-[calc(100vh-140px)] p-4">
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
          <div className="flex flex-col h-full overflow-hidden bg-[#0c0c0e] border border-slate-800 rounded-xl">
            <div
              className="flex items-center justify-between px-5 py-4 border-b border-slate-800 cursor-pointer hover:bg-slate-800/50 transition-colors"
              onClick={() => setIsProblemCollapsed(!isProblemCollapsed)}
            >
              <div className="flex items-center gap-3">
                <div className="p-1.5 bg-emerald-500/10 rounded-md">
                  <Code className="w-4 h-4 text-emerald-500" strokeWidth={2} />
                </div>
                <h2 className="font-mono text-sm text-slate-100 font-bold uppercase tracking-wider">
                  Problem Statement
                </h2>
              </div>
              {isProblemCollapsed ? (
                <ChevronDown className="w-4 h-4 text-slate-500" />
              ) : (
                <ChevronUp className="w-4 h-4 text-slate-500" />
              )}
            </div>

            {!isProblemCollapsed && (
              <div className="flex-1 overflow-y-auto px-6 py-6 custom-scrollbar">
                <div className="text-slate-300 space-y-6">
                  <div>
                    <h3 className="text-xl font-bold text-slate-100 mb-3 font-mono">
                      {matchData?.questionData?.title || "Two Sum"}
                    </h3>
                    <p className="text-sm text-slate-400 leading-relaxed font-sans">
                      {matchData?.questionData?.description ||
                        "Given an array of integers, return indices of the two numbers that add up to a specific target."}
                    </p>
                  </div>

                  {matchData?.questionData?.examples &&
                    matchData.questionData.examples.length > 0 && (
                      <div>
                        <h4 className="text-sm font-bold text-slate-200 mb-3 font-mono uppercase tracking-wider">
                          Examples
                        </h4>
                        <div className="space-y-4">
                          {matchData.questionData.examples.map((example, idx) => (
                            <div
                              key={idx}
                              className="bg-[#09090b] rounded-lg p-4 border border-slate-800 font-mono text-xs"
                            >
                              <div className="mb-2">
                                <span className="text-slate-500 select-none mr-2">Input:</span>
                                <span className="text-emerald-400">{example.input}</span>
                              </div>
                              <div className="mb-2">
                                <span className="text-slate-500 select-none mr-2">Output:</span>
                                <span className="text-amber-400">{example.output}</span>
                              </div>
                              {example.explanation && (
                                <div className="mt-3 pt-3 border-t border-slate-800 text-slate-400">
                                  <span className="text-slate-500 select-none mr-2">Explanation:</span>
                                  {example.explanation}
                                </div>
                              )}
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                  {matchData?.questionData?.constraints &&
                    matchData.questionData.constraints.length > 0 && (
                      <div>
                        <h4 className="text-sm font-bold text-slate-200 mb-3 font-mono uppercase tracking-wider">
                          Constraints
                        </h4>
                        <ul className="list-disc list-inside text-xs text-slate-400 space-y-2 font-mono bg-[#09090b] p-4 rounded-lg border border-slate-800">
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
          <div className="flex flex-col h-full rounded-xl overflow-hidden border border-slate-800 bg-[#0c0c0e]">
            <Split
              className="split-vertical flex flex-col h-full"
              sizes={[60, 40]}
              minSize={[200, 150]}
              gutterSize={8}
              direction="vertical"
              cursor="row-resize"
              gutter={(index, direction) => {
                const gutter = document.createElement('div')
                gutter.className = `gutter gutter-${direction} bg-[#09090b]`
                return gutter
              }}
            >
              {/* Code Editor */}
              <div className="flex flex-col overflow-hidden bg-[#1e1e1e]">
                <div className="bg-[#0c0c0e] px-4 py-2.5 flex items-center justify-between border-b border-slate-800">
                  <div className="flex items-center gap-3">
                    <span className="font-mono text-slate-400 text-xs font-bold">
                      SOLUTION
                    </span>
                    <span className="px-2 py-0.5 rounded bg-slate-800 text-slate-300 text-[10px] font-mono border border-slate-700">
                      {language === "cpp"
                        ? "C++"
                        : language === "javascript"
                          ? "JavaScript"
                          : language}
                    </span>
                  </div>
                  <select
                    value={language}
                    onChange={(e) => setLanguage(e.target.value)}
                    className="bg-slate-800 text-slate-200 font-mono text-xs px-3 py-1.5 rounded border border-slate-700 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500"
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
                      fontSize: 14,
                      fontFamily: "'JetBrains Mono', 'Fira Code', Consolas, monospace",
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
                        useShadows: false,
                      },
                      padding: { top: 16, bottom: 16 },
                    }}
                  />
                </div>

                {/* Submit Button */}
                <div className="p-4 bg-[#0c0c0e] border-t border-slate-800">
                  <button
                    onClick={handleSubmit}
                    disabled={isSubmitting || remainingAttempts <= 0}
                    className="w-full bg-emerald-600 hover:bg-emerald-500 disabled:bg-slate-700 disabled:text-slate-500 text-white font-bold py-3 px-4 rounded-lg transition-all duration-200 flex items-center justify-center gap-2 shadow-sm active:transform active:scale-[0.99]"
                  >
                    {isSubmitting ? (
                      <>
                        <Loader className="w-4 h-4 animate-spin" />
                        <span className="font-mono text-sm">Submitting...</span>
                      </>
                    ) : (
                      <>
                        <Send className="w-4 h-4" />
                        <span className="font-mono text-sm uppercase tracking-wide">
                          Submit Solution <span className="opacity-70 normal-case ml-1">({remainingAttempts} left)</span>
                        </span>
                      </>
                    )}
                  </button>
                </div>
              </div>

              {/* Output & Test Results */}
              <div className="bg-[#0c0c0e] overflow-hidden flex flex-col">
                <div className="bg-[#0c0c0e] px-4 py-3 flex items-center justify-between border-b border-slate-800">
                  <div className="flex items-center gap-2">
                    <div className="p-1 bg-blue-500/10 rounded">
                      <Play className="w-3.5 h-3.5 text-blue-500" />
                    </div>
                    <h3 className="font-mono text-xs text-slate-200 font-bold uppercase tracking-wider">
                      Test Results
                    </h3>
                  </div>
                  {testResults && (
                    <span className="font-mono text-xs text-slate-400 bg-slate-800 px-2 py-0.5 rounded border border-slate-700">
                      {testResults.passedTests}/{testResults.totalTests} passed
                    </span>
                  )}
                </div>

                <div className="flex-1 overflow-y-auto p-4 custom-scrollbar">
                  {output ? (
                    <div className="space-y-4">
                      <div
                        className={`p-4 rounded-lg border flex items-start gap-3 ${output.success
                            ? "bg-emerald-500/5 border-emerald-500/20"
                            : "bg-red-500/5 border-red-500/20"
                          }`}
                      >
                        {output.success ? (
                          <CheckCircle className="w-5 h-5 text-emerald-500 shrink-0 mt-0.5" />
                        ) : (
                          <XCircle className="w-5 h-5 text-red-500 shrink-0 mt-0.5" />
                        )}
                        <div>
                          <p
                            className={`font-mono text-sm font-bold ${output.success ? "text-emerald-400" : "text-red-400"
                              }`}
                          >
                            {output.message}
                          </p>
                          {output.allPassed && (
                            <p className="text-slate-400 text-xs mt-1 font-sans">
                              Excellent work! All test cases passed successfully.
                            </p>
                          )}
                        </div>
                      </div>

                      {testResults && testResults.results && (
                        <div className="space-y-2">
                          {testResults.results.map((result, idx) => (
                            <div
                              key={idx}
                              className={`p-3 rounded-lg border flex items-center gap-3 transition-colors ${result.passed
                                  ? "bg-emerald-500/5 border-emerald-500/10 hover:border-emerald-500/30"
                                  : "bg-red-500/5 border-red-500/10 hover:border-red-500/30"
                                }`}
                            >
                              {result.passed ? (
                                <div className="w-5 h-5 rounded-full bg-emerald-500/20 flex items-center justify-center shrink-0">
                                  <CheckCircle className="w-3.5 h-3.5 text-emerald-500" />
                                </div>
                              ) : (
                                <div className="w-5 h-5 rounded-full bg-red-500/20 flex items-center justify-center shrink-0">
                                  <XCircle className="w-3.5 h-3.5 text-red-500" />
                                </div>
                              )}
                              <div className="flex-1 min-w-0">
                                <div className="flex items-center justify-between mb-0.5">
                                  <p className="font-mono text-xs font-bold text-slate-300">
                                    Test Case {idx + 1}
                                  </p>
                                  <span className={`text-[10px] font-mono uppercase font-bold ${result.passed ? "text-emerald-500" : "text-red-500"
                                    }`}>
                                    {result.passed ? "Passed" : "Failed"}
                                  </span>
                                </div>
                                {!result.passed && result.error && (
                                  <p className="text-xs text-red-400/80 font-mono truncate">
                                    Error: {result.error}
                                  </p>
                                )}
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  ) : (
                    <div className="text-center py-20 flex flex-col items-center">
                      <div className="w-16 h-16 bg-slate-800/50 rounded-full flex items-center justify-center mb-4 border border-slate-800">
                        <Code className="w-8 h-8 text-slate-600" strokeWidth={1.5} />
                      </div>
                      <p className="text-slate-300 text-sm font-bold font-mono mb-1">
                        Awaiting Submission
                      </p>
                      <p className="text-slate-500 text-xs font-sans">
                        Run your code to see the test results here.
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
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-[#0c0c0e] border border-slate-800 rounded-xl p-8 max-w-md w-full shadow-2xl">
            <div className="flex items-center gap-4 mb-6">
              <div className="w-12 h-12 rounded-full bg-red-500/10 border border-red-500/20 flex items-center justify-center">
                <LogOut className="w-6 h-6 text-red-500" />
              </div>
              <div>
                <h3 className="font-mono text-xl font-bold text-slate-100">
                  Forfeit Match?
                </h3>
                <p className="text-sm text-slate-500 font-sans">
                  This action cannot be undone
                </p>
              </div>
            </div>

            <p className="text-slate-300 mb-8 leading-relaxed font-sans">
              Are you sure you want to forfeit this match? You will lose rating
              points and the match will be recorded as a loss.
            </p>

            <div className="flex gap-3">
              <button
                onClick={cancelForfeit}
                className="flex-1 bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold py-3 px-4 rounded-lg transition-all duration-200 border border-slate-700"
              >
                <span className="font-mono">Cancel</span>
              </button>
              <button
                onClick={confirmForfeit}
                className="flex-1 bg-red-600 hover:bg-red-500 text-white font-bold py-3 px-4 rounded-lg transition-all duration-200 flex items-center justify-center gap-2 shadow-lg shadow-red-500/20"
              >
                <LogOut className="w-4 h-4" />
                <span className="font-mono">Forfeit</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
