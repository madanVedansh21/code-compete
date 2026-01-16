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

  // Connect to WebSocket on mount
  useEffect(() => {
    if (!user) return;

    // Connect to WebSocket server
    const ws = new WebSocket("ws://localhost:3000"); // Adjust port as needed

    ws.onopen = () => {
      console.log("WebSocket connected");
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
    };

    setSocket(ws);

    return () => {
      if (ws) {
        ws.close();
      }
    };
  }, [user]);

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
    if (!socket || socket.readyState !== WebSocket.OPEN) {
      console.error("WebSocket not connected");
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
    <div className="w-full h-full flex items-center justify-center px-4">
      <div className="max-w-xl w-full">
        {/* Hero Section */}
        <div className="text-center mb-6">
          <h1 className="pixel-font text-3xl text-white mb-2 leading-tight">
            1v1 Code Duel
          </h1>
          <p className="text-slate-400 text-sm pixel-font">
            Challenge opponents in real-time coding battles
          </p>
        </div>

        {/* Main Card */}
        <div className="bg-[#2a2a2e] rounded-xl border border-slate-700/50 overflow-hidden">
          {/* Stats Grid */}
          <div className="grid grid-cols-3 gap-3 p-4 border-b border-slate-700/50">
            <div className="flex flex-col items-center gap-1 p-3 bg-slate-800/40 rounded-lg">
              <Swords className="w-6 h-6 text-emerald-400" strokeWidth={2} />
              <span className="pixel-font text-xs text-slate-400">
                Wins Today
              </span>
              <span className="pixel-font text-2xl text-white">
                {user?.wins || 0}
              </span>
            </div>
            <div className="flex flex-col items-center gap-2 p-4 bg-slate-800/40 rounded-lg">
              <Users className="w-6 h-6 text-blue-400" strokeWidth={2} />
              <span className="pixel-font text-xs text-slate-400">Online</span>
              <span className="pixel-font text-2xl text-white">127</span>
            </div>
            <div className="flex flex-col items-center gap-2 p-4 bg-slate-800/40 rounded-lg">
              <Zap className="w-6 h-6 text-amber-400" strokeWidth={2} />
              <span className="pixel-font text-xs text-slate-400">Rating</span>
              <span className="pixel-font text-2xl text-white">
                {user?.rating || 1000}
              </span>
            </div>
          </div>

          {/* Main Action Area */}
          <div className="p-5">
            {!isSearching ? (
              <div className="flex flex-col items-center gap-4">
                <button
                  onClick={handleFindMatch}
                  className="group relative w-full max-w-md bg-linear-to-r from-emerald-500 to-emerald-600 hover:from-emerald-400 hover:to-emerald-500 text-white font-bold py-4 px-6 rounded-xl transition-all duration-200 hover:scale-105 active:scale-95"
                >
                  <div className="flex items-center justify-center gap-3">
                    <Swords className="w-6 h-6" strokeWidth={2.5} />
                    <span className="pixel-font text-lg">Find Match</span>
                  </div>
                  <div className="absolute inset-0 rounded-xl bg-white/20 opacity-0 group-hover:opacity-100 transition-opacity duration-200"></div>
                </button>

                <div className="text-center space-y-1">
                  <p className="text-slate-400 text-[6px] pixel-font">
                    Click to join the matchmaking queue
                  </p>
                  <p className="text-slate-500 text-[5px] pixel-font">
                    You'll be matched with a player of similar rating
                  </p>
                </div>
              </div>
            ) : (
              <div className="flex flex-col items-center gap-4">
                {/* Searching Animation */}
                <div className="relative">
                  <div className="w-20 h-20 border-4 border-slate-700 border-t-emerald-500 rounded-full animate-spin"></div>
                  <div className="absolute inset-0 flex items-center justify-center">
                    <Clock
                      className="w-8 h-8 text-emerald-400"
                      strokeWidth={2}
                    />
                  </div>
                </div>

                <div className="text-center space-y-2">
                  <h3 className="pixel-font text-lg text-white">
                    Searching for opponent...
                  </h3>
                  <p className="pixel-font text-emerald-400 text-xl">
                    {formatTime(searchTime)}
                  </p>
                  <p className="text-slate-400 text-xs font-mono">
                    Finding the perfect match for you
                  </p>
                </div>

                <button
                  onClick={handleCancelSearch}
                  className="w-full max-w-md bg-slate-700 hover:bg-slate-600 text-white font-bold py-3 px-6 rounded-xl transition-all duration-200"
                >
                  <span className="pixel-font">Cancel Search</span>
                </button>
              </div>
            )}
          </div>

          {/* Info Footer */}
          <div className="px-4 py-3 bg-slate-800/40 border-t border-slate-700/50">
            <div className="flex items-center justify-between text-[10px] text-slate-400 font-mono">
              <span>Average wait time: 30s</span>
              <span>Fair matching</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Main1v1;
