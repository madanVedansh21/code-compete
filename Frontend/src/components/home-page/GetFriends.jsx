import React, { useState, useEffect } from "react";
import { useAuth } from "../../context/AuthContext";
import { useNavigate } from "react-router-dom";
import { Users, ChevronRight, UserCircle2 } from "lucide-react";

export default function GetFriends() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [friends, setFriends] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchFriends = async () => {
      try {
        setLoading(true);
        const token = localStorage.getItem("token");
        if (!token) {
          throw new Error("No authentication token found");
        }

        const baseUrl =
          import.meta.env.VITE_BACKEND_URL || "http://localhost:8000";
        // console.log("sending request to fetch the user ");
        const response = await fetch(`${baseUrl}/api/user/friendlist`, {
          method: "GET",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
        });

        if (!response.ok) {
          throw new Error("Failed to fetch friends");
        }

        const data = await response.json();
        setFriends(data.data || []);
      } catch (err) {
        setError(err.message);
        console.error("Error fetching friends:", err);
      } finally {
        setLoading(false);
      }
    };

    if (user) {
      fetchFriends();
    }
  }, [user]);

  const handleImageError = (e) => {
    e.target.src = "/profile.png";
  };

  const handleFriendClick = (friendName) => {
    navigate(`/profile/${encodeURIComponent(friendName)}`);
  };

  if (loading) {
    return (
      <div className="bg-[#2a2a2e] rounded-xl border border-slate-700/50 p-6">
        <div className="flex items-center gap-2 mb-4">
          <Users className="w-5 h-5 text-emerald-400" strokeWidth={2} />
          <h2 className="pixel-font text-lg text-white">Friends</h2>
        </div>
        <div className="flex items-center justify-center py-12">
          <div className="inline-block w-6 h-6 border-2 border-slate-600 border-t-emerald-500 rounded-full animate-spin"></div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-[#2a2a2e] rounded-xl border border-slate-700/50 p-6">
        <div className="flex items-center gap-2 mb-4">
          <Users className="w-5 h-5 text-emerald-400" strokeWidth={2} />
          <h2 className="pixel-font text-lg text-white">Friends</h2>
        </div>
        <div className="text-center text-red-400 text-sm pixel-font py-4">
          {error}
        </div>
      </div>
    );
  }

  return (
    <div className="bg-[#2a2a2e] rounded-xl border border-slate-700/50 p-6 flex flex-col h-full min-h-100]">
      <div className="flex items-center gap-2 mb-4">
        <Users className="w-5 h-5 text-emerald-400" strokeWidth={2} />
        <h2 className="pixel-font text-lg text-white">Friends</h2>
        <span className="ml-auto text-slate-400 text-sm pixel-font">
          {friends.length}
        </span>
      </div>

      <div className="space-y-3 overflow-y-auto flex-1 pr-2 custom-scrollbar">
        {friends.length === 0 ? (
          <div className="text-center py-12">
            <UserCircle2
              className="w-16 h-16 text-slate-600 mx-auto mb-4"
              strokeWidth={1.5}
            />
            <p className="pixel-font text-sm text-slate-400 font-semibold">
              No friends yet
            </p>
            <p className="pixel-font text-xs text-slate-500 mt-2 px-4">
              Visit other profiles and send friend requests
            </p>
          </div>
        ) : (
          friends.map((friend) => (
            <div
              key={friend._id}
              onClick={() => handleFriendClick(friend.fullName)}
              className="group flex items-center gap-3 p-3 bg-slate-800/40 rounded-lg hover:bg-emerald-500/10 hover:border-emerald-500/30 transition-all duration-200 border border-slate-700/50 cursor-pointer"
            >
              {/* Avatar */}
              <div className="w-12 h-12 shrink-0">
                <img
                  src={friend.avatarUrl || "/profile.png"}
                  alt={friend.fullName}
                  onError={handleImageError}
                  className="w-full h-full rounded-lg object-cover border-2 border-slate-700/50 group-hover:border-emerald-500/50 transition-colors"
                />
              </div>

              {/* Friend Info */}
              <div className="flex-1 min-w-0">
                <h3 className="pixel-font text-sm text-white truncate group-hover:text-emerald-400 transition-colors">
                  {friend.fullName}
                </h3>
                <div className="flex items-center gap-2 mt-1">
                  <span className="text-slate-500 text-xs pixel-font">
                    Rating:
                  </span>
                  <span className="text-emerald-400 text-xs pixel-font font-bold">
                    {friend.rating || 800}
                  </span>
                </div>
              </div>

              {/* Chevron Icon */}
              <div className="shrink-0 opacity-0 group-hover:opacity-100 transition-opacity">
                <ChevronRight
                  className="w-4 h-4 text-emerald-400"
                  strokeWidth={2}
                />
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
