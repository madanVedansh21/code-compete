import React, { useState, useEffect } from "react";
import { useAuth } from "../../context/AuthContext";
import { Swords, User, Trophy } from "lucide-react";

export default function DuelFriend() {
  const { user } = useAuth();
  const [friendData, setFriendData] = useState(null);
  const [loading, setLoading] = useState(true);
  const friends = user?.friends || [];

  useEffect(() => {
    const fetchRandomFriend = async () => {
      if (friends.length === 0) {
        setLoading(false);
        return;
      }

      try {
        const randomFriendId =
          friends[Math.floor(Math.random() * friends.length)];
        const res = await fetch(`/api/user/getuser/${randomFriendId}`, {
          headers: {
            Authorization: `Bearer ${user?.token}`,
          },
        });
        const data = await res.json();
        if (data.success) {
          setFriendData(data.data);
        }
      } catch (error) {
        console.error("Failed to fetch friend data:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchRandomFriend();
  }, [user, friends.length]);

  const handleDuel = () => {
    // Navigate to duel page or initiate duel with this friend
    console.log("Initiating duel with:", friendData);
    // You can add the duel logic here
  };

  return (
    <div className="bg-[#2a2a2e] rounded-xl border border-slate-700/50 p-6 backdrop-blur-sm min-h-75 flex flex-col">
      {/* Header */}
      <div className="flex items-center gap-2 mb-4">
        <Swords className="w-5 h-5 text-emerald-500" strokeWidth={2} />
        <h2 className="pixel-font text-lg text-white font-semibold">
          Challenge a Friend
        </h2>
      </div>

      {/* Content */}
      <div className="flex-1 flex flex-col">
        {loading ? (
          <div className="flex items-center justify-center flex-1">
            <div className="inline-block w-6 h-6 border-2 border-slate-600 border-t-emerald-500 rounded-full animate-spin"></div>
          </div>
        ) : friendData ? (
          <div className="space-y-4 flex-1 flex flex-col justify-between">
            {/* Friend Card */}
            <div className="bg-slate-700/30 border border-slate-700/50 rounded-lg p-4">
              <div className="flex items-center gap-4">
                {/* Avatar */}
                <div className="w-16 h-16 rounded-full bg-slate-600 flex items-center justify-center shrink-0 ring-2 ring-slate-700">
                  {friendData.avatarUrl ? (
                    <img
                      src={friendData.avatarUrl}
                      alt={friendData.fullName}
                      className="w-full h-full rounded-full object-cover"
                    />
                  ) : (
                    <User className="w-8 h-8 text-slate-400" strokeWidth={2} />
                  )}
                </div>

                {/* Friend Info */}
                <div className="flex-1 min-w-0">
                  <p className="pixel-font text-sm text-slate-200 truncate font-semibold">
                    {friendData.fullName}
                  </p>
                  <div className="flex items-center gap-1.5 mt-1">
                    <Trophy
                      className="w-3.5 h-3.5 text-emerald-500"
                      strokeWidth={2}
                    />
                    <p className="pixel-font text-xs text-emerald-500">
                      Rating: {friendData.rating || "N/A"}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Duel Button */}
            <button
              onClick={handleDuel}
              className="w-full py-3 bg-emerald-600 hover:bg-emerald-500 border border-emerald-500/50 rounded-lg pixel-font text-xs text-white font-semibold transition-all transform hover:scale-[1.02] active:scale-[0.98] flex items-center justify-center gap-2"
            >
              <Swords className="w-4 h-4" strokeWidth={2} />
              Challenge to Duel
            </button>
          </div>
        ) : (
          <div className="text-center flex-1 flex flex-col items-center justify-center">
            <User
              className="w-12 h-12 text-slate-600 mx-auto mb-3"
              strokeWidth={1.5}
            />
            <p className="pixel-font text-xs text-slate-400">
              No friends available
            </p>
            <p className="pixel-font text-[10px] text-slate-500 mt-1">
              Add friends to challenge them to duels
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
