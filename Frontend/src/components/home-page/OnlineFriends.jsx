import React, { useState, useEffect } from "react";
import { useAuth } from "../../context/AuthContext";
import { Users, Swords, Circle } from "lucide-react";

export default function OnlineFriends() {
  const { user } = useAuth();
  const [onlineFriends, setOnlineFriends] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchOnlineFriends = async () => {
      try {
        setLoading(true);
        const token = localStorage.getItem("token");
        if (!token) {
          setLoading(false);
          return;
        }

        const baseUrl =
          import.meta.env.VITE_BACKEND_URL || "http://localhost:8000";
        const response = await fetch(`${baseUrl}/api/user/onlineFriends`, {
          method: "GET",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          credentials: "include",
        });

        if (response.ok) {
          const data = await response.json();
          setOnlineFriends(data.data || []);
        }
      } catch (err) {
        console.error("Error fetching online friends:", err);
      } finally {
        setLoading(false);
      }
    };

    if (user) {
      // Initial fetch
      fetchOnlineFriends();

      // Poll every 10 seconds
      const interval = setInterval(fetchOnlineFriends, 10000);

      // Cleanup interval on unmount
      return () => clearInterval(interval);
    }
  }, [user]);

  const handleChallenge = (friend) => {
    console.log("Challenging friend:", friend);
    // TODO: Implement challenge logic
  };

  const handleImageError = (e) => {
    e.target.src = "/profile.png";
  };

  if (loading) {
    return (
      <div className="bg-[#2a2a2e] rounded-xl border border-slate-700/50 p-6">
        <div className="flex items-center gap-2 mb-4">
          <Circle
            className="w-5 h-5 text-emerald-400 fill-emerald-400"
            strokeWidth={2}
          />
          <h2 className="code-font text-sm text-white">Online Friends</h2>
        </div>
        <div className="flex items-center justify-center py-8">
          <div className="inline-block w-6 h-6 border-2 border-slate-600 border-t-emerald-500 rounded-full animate-spin"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-[#2a2a2e] rounded-xl border border-slate-700/50 p-6">
      <div className="flex items-center gap-2 mb-4">
        <Circle
          className="w-5 h-5 text-emerald-400 fill-emerald-400 animate-pulse shrink-0"
          strokeWidth={2}
        />
        <h2 className="code-font text-sm text-white flex-1">Online Friends</h2>
        <span className="ml-auto bg-emerald-500/20 text-emerald-400 text-xs code-font px-2 py-1 rounded shrink-0">
          {onlineFriends.length}
        </span>
      </div>
      <div className="space-y-3 flex-1 overflow-y-auto pr-2 custom-scrollbar">
        {onlineFriends.length === 0 ? (
          <div className="text-center py-8">
            <Users
              className="w-10 h-10 text-slate-600 mx-auto mb-2"
              strokeWidth={1.5}
            />
            <p className="code-font text-sm text-slate-400">
              No friends online
            </p>
            <p className="text-xs text-slate-500 mt-1">
              Friends will appear here when online
            </p>
          </div>
        ) : (
          onlineFriends.map((friend) => (
            <div
              key={friend._id}
              className="bg-slate-800/40 rounded-lg p-3 border border-slate-700/50 hover:bg-slate-800/60 transition-all duration-200"
            >
              <div className="flex items-center gap-3 mb-2">
                {/* Avatar with online indicator */}
                <div className="relative w-10 h-10 shrink-0">
                  <img
                    src={friend.avatarUrl || "/profile.png"}
                    alt={friend.fullName}
                    onError={handleImageError}
                    className="w-full h-full rounded-lg object-cover border border-slate-700/50"
                  />
                  <div className="absolute -bottom-0.5 -right-0.5 w-3 h-3 bg-emerald-400 rounded-full border-2 border-[#2a2a2e]"></div>
                </div>

                {/* Friend Info */}
                <div className="flex-1 min-w-0">
                  <h3 className="code-font text-xs text-white truncate">
                    {friend.fullName}
                  </h3>
                  <div className="flex items-center gap-1.5 mt-0.5">
                    <span className="text-slate-500 text-xs">Rating:</span>
                    <span className="text-emerald-400 text-xs code-font font-bold">
                      {friend.rating || 1000}
                    </span>
                  </div>
                </div>
              </div>

              {/* Challenge Button */}
              <button
                onClick={() => handleChallenge(friend)}
                className="w-full py-2 bg-emerald-600/80 hover:bg-emerald-600 rounded-lg code-font text-xs text-white font-semibold transition-all flex items-center justify-center gap-2 group"
              >
                <Swords
                  className="w-3.5 h-3.5 group-hover:scale-110 transition-transform"
                  strokeWidth={2}
                />
                Challenge
              </button>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
