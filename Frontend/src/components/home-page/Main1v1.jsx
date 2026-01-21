import React, { useState, useEffect } from "react";
import { useAuth } from "../../context/AuthContext";
import { useNavigate } from "react-router-dom";
import { Swords, Users, Clock, Zap } from "lucide-react";

const Main1v1 = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [isSearching, setIsSearching] = useState(false);
  const [socket, setSocket] = useState(null);
  const [searchTime, setSearchTime] = useState(0);

  // Connect to WebSocket only when needed
  const connectWebSocket = () => {
    if (socket) return; // Already connected

    // Connect to WebSocket server
    const ws = new WebSocket("ws://localhost:8000"); // Backend WebSocket port

    ws.onopen = () => {
      console.log("WebSocket connected for matchmaking");
    };

    ws.onmessage = (event) => {
      const data = JSON.parse(event.data);

      // Handle match start event
      if (data.type === "match:start") {
        console.log("Match found!", data);
        setIsSearching(false);
        // Navigate to queue/match page when ready
        // navigate('/queue', { state: { matchData: data } });
      }
    };

    ws.onerror = (error) => {
      console.error("WebSocket error:", error);
    };

    ws.onclose = () => {
      console.log("WebSocket disconnected");
      setSocket(null); // Reset socket state when disconnected
    };

    setSocket(ws);
  };

  // Cleanup WebSocket on unmount
  useEffect(() => {
    return () => {
      if (socket) {
        socket.close();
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
    // Connect to WebSocket if not already connected
    if (!socket || socket.readyState !== WebSocket.OPEN) {
      connectWebSocket();
      // Wait a moment for connection to establish
      setTimeout(() => {
        if (socket && socket.readyState === WebSocket.OPEN) {
          setIsSearching(true);
          socket.send(JSON.stringify({ type: "queue:join" }));
        } else {
          console.error("Failed to establish WebSocket connection");
        }
      }, 500);
      return;
    }

    setIsSearching(true);
    // Send queue:join event
    socket.send(JSON.stringify({ type: "queue:join" }));
  };

  const handleCancelSearch = () => {
    if (socket && socket.readyState === WebSocket.OPEN) {
      // Send queue:leave event
      socket.send(JSON.stringify({ type: "queue:leave" }));
    }
    setIsSearching(false);
  };

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, "0")}`;
  };

  return (
    <div className="w-full">
      <div className="w-full">
        {/* Hero Section */}
        <div className="text-center mb-8">
          <h1 className="pixel-font text-4xl text-white mb-3 leading-tight">
            1v1 Code Duel
          </h1>
          <p className="text-slate-400 text-base pixel-font">
            Challenge opponents in real-time coding battles
          </p>
        </div>

        {/* Main Card */}
        <div className="bg-[#2a2a2e] rounded-xl border border-slate-700/50 overflow-hidden">
          {/* Stats Grid */}
          <div className="grid grid-cols-3 gap-4 p-6 border-b border-slate-700/50">
            <div className="flex flex-col items-center gap-2 p-4 bg-slate-800/40 rounded-lg">
              <Swords className="w-7 h-7 text-emerald-400" strokeWidth={2} />
              <span className="pixel-font text-sm text-slate-400">
                Wins Today
              </span>
              <span className="pixel-font text-3xl text-white">
                {user?.wins || 0}
              </span>
            </div>
            <div className="flex flex-col items-center gap-2 p-4 bg-slate-800/40 rounded-lg">
              <Users className="w-7 h-7 text-blue-400" strokeWidth={2} />
              <span className="pixel-font text-sm text-slate-400">Online</span>
              <span className="pixel-font text-3xl text-white">127</span>
            </div>
            <div className="flex flex-col items-center gap-2 p-4 bg-slate-800/40 rounded-lg">
              <Zap className="w-7 h-7 text-amber-400" strokeWidth={2} />
              <span className="pixel-font text-sm text-slate-400">Rating</span>
              <span className="pixel-font text-3xl text-white">
                {user?.rating || 1000}
              </span>
            </div>
          </div>

          {/* Main Action Area */}
          <div className="p-8">
            {!isSearching ? (
              <div className="flex flex-col items-center gap-5">
                <button
                  onClick={handleFindMatch}
                  className="group relative w-full bg-linear-to-r from-emerald-500 to-emerald-600 hover:from-emerald-400 hover:to-emerald-500 text-white font-bold py-5 px-8 rounded-xl transition-all duration-200 hover:scale-105 active:scale-95"
                >
                  <div className="flex items-center justify-center gap-3">
                    <Swords className="w-7 h-7" strokeWidth={2.5} />
                    <span className="pixel-font text-xl">Find Match</span>
                  </div>
                  <div className="absolute inset-0 rounded-xl bg-white/20 opacity-0 group-hover:opacity-100 transition-opacity duration-200"></div>
                </button>

                <div className="text-center space-y-2">
                  <p className="text-slate-400 text-sm pixel-font">
                    Click to join the matchmaking queue
                  </p>
                  <p className="text-slate-500 text-xs pixel-font">
                    You'll be matched with a player of similar rating
                  </p>
                </div>
              </div>
            ) : (
              <div className="flex flex-col items-center gap-6">
                {/* Searching Animation */}
                <div className="relative">
                  <div className="w-24 h-24 border-4 border-slate-700 border-t-emerald-500 rounded-full animate-spin"></div>
                  <div className="absolute inset-0 flex items-center justify-center">
                    <Clock
                      className="w-10 h-10 text-emerald-400"
                      strokeWidth={2}
                    />
                  </div>
                </div>

                <div className="text-center space-y-3">
                  <h3 className="pixel-font text-xl text-white">
                    Searching for opponent...
                  </h3>
                  <p className="pixel-font text-emerald-400 text-2xl">
                    {formatTime(searchTime)}
                  </p>
                  <p className="text-slate-400 text-sm pixel-font">
                    Finding the perfect match for you
                  </p>
                </div>

                <button
                  onClick={handleCancelSearch}
                  className="w-full bg-slate-700 hover:bg-slate-600 text-white font-bold py-4 px-8 rounded-xl transition-all duration-200"
                >
                  <span className="pixel-font text-lg">Cancel Search</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Main1v1;
