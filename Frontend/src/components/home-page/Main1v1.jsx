import React, { useState, useEffect } from "react";
import { useAuth } from "../../context/AuthContext";
import { useNavigate } from "react-router-dom";
import { Users, Clock, Zap, Trophy } from "lucide-react";
import { io } from "socket.io-client";
import DuelFriend from "./duel-Friend.jsx";
import LoadingAnimation from "../duel-related/LoadingAnimation.jsx";

const Main1v1 = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [isSearching, setIsSearching] = useState(false);
  const [socket, setSocket] = useState(null);
  const [searchTime, setSearchTime] = useState(0);
  const [error, setError] = useState(null);
  const [connected, setConnected] = useState(false);
  const [matchFound, setMatchFound] = useState(null);
  const [showLoadingAnimation, setShowLoadingAnimation] = useState(false);
  const [dailyWins, setDailyWins] = useState(0);
  const [totalMatches, setTotalMatches] = useState(0);

  // Fetch daily wins count and total matches
  useEffect(() => {
    const fetchStats = async () => {
      if (!user?._id) return;

      try {
        const apiBaseUrl =
          import.meta.env.VITE_BACKEND_URL || "http://localhost:8000";
        const token = localStorage.getItem("token");

        // Fetch total matches from stats endpoint
        const statsRes = await fetch(
          `${apiBaseUrl}/api/user/stats/${user._id}`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
            credentials: "include",
          },
        );

        if (statsRes.ok) {
          const statsData = await statsRes.json();
          setTotalMatches(statsData.data?.totalMatches || 0);
        }

        // Fetch daily wins from match history
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        const res = await fetch(
          `${apiBaseUrl}/api/user/getMatchesHistory?page=1&limit=100`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
            credentials: "include",
          },
        );

        if (res.ok) {
          const data = await res.json();
          const todayWins = data.matches.filter((match) => {
            const matchDate = new Date(match.playedAt);
            matchDate.setHours(0, 0, 0, 0);
            return (
              match.result === "win" && matchDate.getTime() === today.getTime()
            );
          }).length;
          setDailyWins(todayWins);
        }
      } catch (error) {
        console.error("Error fetching stats:", error);
      }
    };

    fetchStats();
  }, [user]);

  useEffect(() => {
    const apiBaseUrl =
      import.meta.env.VITE_BACKEND_URL || "http://localhost:8000";
    const connection = io(apiBaseUrl, {
      withCredentials: true,
      auth: (callback) => callback({
        token: localStorage.getItem("token"),
        dashboard: true,
      }),
      transports: ["websocket", "polling"],
    });

    connection.on("connect", () => {
      setConnected(true);
      setError(null);
    });
    connection.on("match:start", (data) => {
      setIsSearching(false);
      setError(null);
      setMatchFound(data);
      setShowLoadingAnimation(true);
    });
    connection.on("queue:error", ({ message }) => {
      setError(message);
      setIsSearching(false);
    });
    connection.on("connect_error", () => {
      setError("Could not connect to matchmaking.");
    });
    connection.on("disconnect", () => {
      setConnected(false);
      setIsSearching(false);
    });

    setSocket(connection);
    return () => { connection.disconnect(); };
  }, []);

  useEffect(() => {
    if (!socket || !isSearching) return;
    const heartbeat = setInterval(() => {
      if (socket.connected) socket.emit("presence:ping");
    }, 5000);
    return () => clearInterval(heartbeat);
  }, [socket, isSearching]);

  // Search timer
  useEffect(() => {
    let interval;
    if (isSearching) {
      interval = setInterval(() => {
        setSearchTime((prev) => prev + 1);
      }, 1000);
    } else {
      setSearchTime(0);
    }

    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isSearching]);

  const handleFindMatch = () => {
    if (!socket?.connected || isSearching) return;
    setError(null);
    setSearchTime(0);
    setIsSearching(true);
    socket.emit("queue:join");
  };

  const handleCancelSearch = () => {
    setError(null); // Clear error when canceling
    if (socket && socket.connected) {
      // Send queue:leave event
      socket.emit("queue:leave");
    }
    setIsSearching(false);
  };

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, "0")}`;
  };

  const handleLoadingComplete = (matchData) => {
    // Navigate to coding arena after loading animation completes
    navigate("/coding-arena", { state: { matchData } });
  };

  // Show loading animation when match is found
  if (showLoadingAnimation && matchFound) {
    return (
      <LoadingAnimation
        matchData={matchFound}
        onComplete={handleLoadingComplete}
      />
    );
  }

  return (
    <div className="w-full">
      {/* Main Card */}
      <div className="bg-[#0c0c0e] rounded-xl border border-slate-800 overflow-hidden shadow-sm">
        {/* Header Section */}
        <div className="text-center px-6 py-8 border-b border-slate-800 bg-[#0c0c0e]">
          <h1 className="font-mono text-xl sm:text-2xl text-slate-100 mb-2 font-bold tracking-tight">
            1v1 Code Duel
          </h1>
          <p className="text-slate-400 text-sm">
            Challenge opponents in real-time coding Battles
          </p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-3 gap-px bg-slate-800 border-b border-slate-800">
          <div className="flex flex-col items-center gap-2 p-6 bg-[#0c0c0e] hover:bg-[#121214] transition-colors group">
            <div className="w-8 h-8 rounded-full bg-emerald-500/10 flex items-center justify-center mb-1 group-hover:bg-emerald-500/20 transition-colors">
              <Trophy className="w-4 h-4 text-emerald-500" />
            </div>
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Wins Today</span>
            <span className="font-mono text-2xl text-slate-100 font-bold">{dailyWins}</span>
          </div>
          <div className="flex flex-col items-center gap-2 p-6 bg-[#0c0c0e] hover:bg-[#121214] transition-colors group">
            <div className="w-8 h-8 rounded-full bg-amber-500/10 flex items-center justify-center mb-1 group-hover:bg-amber-500/20 transition-colors">
              <Zap className="w-4 h-4 text-amber-500" strokeWidth={2} />
            </div>
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Rating</span>
            <span className="font-mono text-2xl text-slate-100 font-bold">
              {user?.rating || 800}
            </span>
          </div>
          <div className="flex flex-col items-center gap-2 p-6 bg-[#0c0c0e] hover:bg-[#121214] transition-colors group">
            <div className="w-8 h-8 rounded-full bg-blue-500/10 flex items-center justify-center mb-1 group-hover:bg-blue-500/20 transition-colors">
              <div className="w-4 h-4 rounded-sm border-2 border-blue-500/50"></div>
            </div>
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
              Total Matches
            </span>
            <span className="font-mono text-2xl text-slate-100 font-bold">
              {totalMatches}
            </span>
          </div>
        </div>

        {/* Main Action Area */}
        <div className="p-8 bg-[#0c0c0e]">
          <div className="flex flex-col items-center gap-6">
            <button
              onClick={handleFindMatch}
              disabled={!connected || isSearching}
              className="w-full bg-emerald-600 hover:bg-emerald-500 text-white font-bold py-4 px-8 rounded-lg transition-all duration-200 shadow-sm hover:shadow-md active:transform active:scale-[0.99] border hover:border-emerald-400 border-transparent"
            >
              <div className="flex items-center justify-center gap-3">
                <span className="font-mono text-lg tracking-wide">
                  {isSearching ? "SEARCHING..." : "FIND MATCH"}
                </span>
                {!isSearching && <span className="text-xl">→</span>}
              </div>
            </button>

            <div className="text-center space-y-2 w-full">
              <p className="text-slate-400 text-sm font-medium">
                {isSearching
                  ? `Searching for ${formatTime(searchTime)}...`
                  : "Click to join the matchmaking queue"}
              </p>


              <DuelFriend socket={socket} connected={connected} />

              {/* Error Message */}
              {error && (
                <div className="mt-3 p-3 bg-red-500/5 border border-red-500/20 rounded-lg">
                  <p className="text-red-400 text-sm font-mono">{error}</p>
                </div>
              )}

              {isSearching && (
                <button
                  onClick={handleCancelSearch}
                  className="mt-4 px-6 py-2 text-slate-400 hover:text-slate-200 hover:bg-slate-800/50 rounded transition-colors text-sm font-medium"
                >
                  Cancel Search
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Main1v1;
