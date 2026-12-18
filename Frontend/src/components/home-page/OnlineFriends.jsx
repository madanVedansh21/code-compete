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
          <h2 className="code-font text-sm text-white">Recently Active Friends</h2>
        </div>
        <div className="flex items-center justify-center py-8">
          <div className="inline-block w-6 h-6 border-2 border-slate-600 border-t-emerald-500 rounded-full animate-spin"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-[#0c0c0e] rounded-xl border border-slate-800 p-6 flex flex-col">
      <div className="flex items-center gap-3 mb-6">
        <div className="relative">
          <div className="w-2 h-2 bg-emerald-500 rounded-full absolute top-0 right-0 animate-pulse"></div>
          <Users className="w-5 h-5 text-slate-400" strokeWidth={2} />
        </div>
        <h2 className="font-mono text-sm text-slate-100 font-bold uppercase tracking-wider flex-1">Recently Active Friends</h2>
        <span className="bg-emerald-500/10 border border-emerald-500/20 text-emerald-500 text-xs font-mono font-bold px-2 py-1 rounded">
          {onlineFriends.length}
        </span>
      </div>

      <div className="space-y-2 overflow-y-auto pr-2 custom-scrollbar min-h-0">
        {onlineFriends.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-40 text-center bg-slate-900/20 rounded-lg border border-slate-800/50 border-dashed">
            <Users
              className="w-8 h-8 text-slate-700 mx-auto mb-3"
              strokeWidth={1.5}
            />
            <p className="text-sm text-slate-400 font-medium">
              No recently active friends
            </p>
          </div>
        ) : (
          onlineFriends.map((friend) => (
            <div
              key={friend._id}
              className="group flex items-center gap-3 p-3 rounded-lg hover:bg-slate-800/50 border border-transparent hover:border-slate-800 transition-all duration-200 cursor-pointer"
            >
              {/* Avatar with online indicator */}
              <div className="relative w-9 h-9 shrink-0">
                <img
                  src={friend.avatarUrl || "/profile.png"}
                  alt={friend.fullName}
                  onError={handleImageError}
                  className="w-full h-full rounded-full object-cover border border-slate-700 group-hover:border-slate-600 transition-colors"
                />
                <div className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-emerald-500 rounded-full ring-2 ring-[#0c0c0e]"></div>
              </div>

              {/* Friend Info */}
              <div className="flex-1 min-w-0">
                <h3 className="text-sm font-medium text-slate-200 truncate font-sans">
                  {friend.fullName}
                </h3>
                <div className="flex items-center gap-1.5">
                  <span className="text-slate-500 text-xs">Rating</span>
                  <span className="text-emerald-500 text-xs font-mono font-bold">
                    {friend.rating || 1000}
                  </span>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
