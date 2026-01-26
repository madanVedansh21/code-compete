import React, { useState, useEffect } from "react";
import { useAuth } from "../../context/AuthContext";
import { useNavigate } from "react-router-dom";
import { Users, Clock, Zap } from "lucide-react";
import { io } from "socket.io-client";
import LoadingAnimation from "../duel-related/LoadingAnimation.jsx";

const Main1v1 = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [isSearching, setIsSearching] = useState(false);
  const [socket, setSocket] = useState(null);
  const [searchTime, setSearchTime] = useState(0);
  const [error, setError] = useState(null);
  const [isConnecting, setIsConnecting] = useState(false);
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

  // Connect to Socket.IO server
  const connectWebSocket = () => {
    if (socket?.connected) return socket; // Already connected
    if (isConnecting) return null; // Connection in progress

    setIsConnecting(true);
    const apiBaseUrl =
      import.meta.env.VITE_BACKEND_URL || "http://localhost:8000";

    // Connect to Socket.IO server with credentials
    const socketConnection = io(apiBaseUrl, {
      withCredentials: true,
      transports: ["websocket", "polling"],
    });

    socketConnection.on("connect", () => {
      console.log("Socket.IO connected for matchmaking");
      setError(null);
      setIsConnecting(false);
    });

    socketConnection.on("match:start", (data) => {
      console.log(" MATCH FOUND!", data);
      setIsSearching(false);
      setError(null);
      setMatchFound(data);
      setShowLoadingAnimation(true);
    });

    socketConnection.on("queue:error", (data) => {
      console.error("Queue error:", data.message);
      setError(data.message);
      setIsSearching(false);
    });

    socketConnection.on("connect_error", (error) => {
      console.error("Socket.IO connection error:", error);
      setError("Failed to connect to matchmaking server");
      setIsSearching(false);
      setIsConnecting(false);
    });

    socketConnection.on("disconnect", () => {
      console.log("Socket.IO disconnected");
      setSocket(null);
      setIsConnecting(false);
    });

    setSocket(socketConnection);
    return socketConnection;
  };

  // Cleanup Socket.IO on unmount
  useEffect(() => {
    return () => {
      if (socket) {
        socket.disconnect();
        setSocket(null);
      }
    };
  }, [socket]);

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
    setError(null); // Clear any previous errors
    setSearchTime(0);

    // Connect to Socket.IO if not already connected
    if (!socket || !socket.connected) {
      const socketConnection = connectWebSocket();

      if (!socketConnection) {
        setError("Connection in progress, please wait...");
        return;
      }

      // Set up a timeout to catch connection failures
      const connectTimeout = setTimeout(() => {
        if (!socketConnection.connected) {
          console.error("Failed to establish Socket.IO connection");
          setError("Failed to connect to matchmaking server");
          socketConnection.disconnect();
        }
      }, 5000); // 5 second timeout

      // Wait for connection, then join queue
      socketConnection.once("connect", () => {
        clearTimeout(connectTimeout);
        console.log("Emitting queue:join event after connection");
        setIsSearching(true);
        socketConnection.emit("queue:join");
      });

      return;
    }

    setIsSearching(true);
    // Send queue:join event
    console.log("Emitting queue:join event to backend");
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
      <div className="bg-[#2a2a2e] rounded-xl border border-slate-700/50 overflow-hidden">
        {/* Header Section */}
        <div className="text-center px-6 py-8 border-b border-slate-700/50">
          <h1 className="code-font text-3xl text-white mb-2 leading-tight">
            1v1 Code Duel
          </h1>
          <p className="text-slate-400 text-sm font-medium">
            Challenge opponents in real-time coding battles
          </p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-3 gap-3 p-6 border-b border-slate-700/50">
          <div className="flex flex-col items-center gap-2 p-4 bg-slate-800/40 rounded-lg">
            <img
              src="/match.png"
              alt="Wins Today"
              className="w-10 h-10 object-contain"
            />
            <span className="code-font text-xs text-slate-400">Wins Today</span>
            <span className="code-font text-2xl text-white">{dailyWins}</span>
          </div>
          <div className="flex flex-col items-center gap-2 p-4 bg-slate-800/40 rounded-lg">
            <Zap className="w-6 h-6 text-amber-400" strokeWidth={2} />
            <span className="code-font text-xs text-slate-400">Rating</span>
            <span className="code-font text-2xl text-white">
              {user?.rating || 800}
            </span>
          </div>
          <div className="flex flex-col items-center gap-2 p-4 bg-slate-800/40 rounded-lg">
            <Users className="w-6 h-6 text-emerald-400" strokeWidth={2} />
            <span className="code-font text-xs text-slate-400">
              Total Matches
            </span>
            <span className="code-font text-2xl text-white">
              {totalMatches}
            </span>
          </div>
        </div>

        {/* Main Action Area */}
        <div className="p-8">
          <div className="flex flex-col items-center gap-5">
            <button
              onClick={handleFindMatch}
              className="group relative w-full bg-linear-to-r from-emerald-500 to-emerald-600 hover:from-emerald-400 hover:to-emerald-500 text-white font-bold py-4 px-8 rounded-xl transition-all duration-300 overflow-hidden"
            >
              <div className="flex items-center justify-center gap-3 relative z-10">
                <img
                  src="/match.png"
                  alt="Find Match"
                  className="w-10 h-10 object-contain"
                />
                <span className="code-font text-lg">
                  {isSearching ? "Searching..." : "Find Match"}
                </span>
              </div>

              {/* Glassy shine effect */}
              <div className="absolute inset-0 bg-linear-to-r from-transparent via-white/30 to-transparent transform -skew-x-12 -translate-x-full group-hover:translate-x-full transition-transform duration-1000 ease-in-out"></div>
            </button>

            <div className="text-center space-y-2 w-full">
              <p className="text-slate-400 text-sm font-medium">
                {isSearching
                  ? `Searching for ${formatTime(searchTime)}...`
                  : "Click to join the matchmaking queue"}
              </p>
              <p className="text-slate-500 text-xs">
                {isSearching
                  ? "Finding the perfect match for you"
                  : "You'll be matched with a player of similar rating"}
              </p>

              {/* Error Message */}
              {error && (
                <div className="mt-3 p-3 bg-red-500/10 border border-red-500/30 rounded-lg">
                  <p className="text-red-400 text-sm code-font">{error}</p>
                </div>
              )}

              {isSearching && (
                <button
                  onClick={handleCancelSearch}
                  className="mt-4 px-6 py-2 bg-slate-700 hover:bg-slate-600 text-white rounded-lg transition-all duration-200 text-sm code-font"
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
