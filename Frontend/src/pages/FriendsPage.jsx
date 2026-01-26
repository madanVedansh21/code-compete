import React, { useState, useEffect } from "react";
import { useAuth } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";
import Sidebar from "../components/home-page/Sidebar";
import TopBar from "../components/home-page/TopBarUserP";
import ConfirmRemoveFriendModal from "../components/ConfirmRemoveFriendModal";
import {
  Users,
  UserPlus,
  Search,
  Star,
  Zap,
  ChevronRight,
  UserX,
  Loader2,
} from "lucide-react";

export default function FriendsPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [friends, setFriends] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [removingId, setRemovingId] = useState(null);
  const [showRemoveModal, setShowRemoveModal] = useState(false);
  const [friendToRemove, setFriendToRemove] = useState(null);

  useEffect(() => {
    fetchFriends();
  }, [user]);

  const fetchFriends = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem("token");
      if (!token) {
        throw new Error("No authentication token found");
      }

      const baseUrl =
        import.meta.env.VITE_BACKEND_URL || "http://localhost:8000";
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

  const handleRemoveFriend = async (friendId, friendName) => {
    setFriendToRemove({ id: friendId, name: friendName });
    setShowRemoveModal(true);
  };

  const confirmRemoveFriend = async () => {
    if (!friendToRemove) return;

    try {
      setRemovingId(friendToRemove.id);
      const baseUrl =
        import.meta.env.VITE_BACKEND_URL || "http://localhost:8000";
      const token = localStorage.getItem("token");

      const response = await fetch(`${baseUrl}/api/user/removeFriend`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ friendId: friendToRemove.id }),
      });

      if (!response.ok) {
        throw new Error("Failed to remove friend");
      }

      // Remove from local state
      setFriends((prev) => prev.filter((f) => f._id !== friendToRemove.id));
      setShowRemoveModal(false);
      setFriendToRemove(null);
    } catch (error) {
      console.error("Error removing friend:", error);
      alert("Failed to remove friend. Please try again.");
    } finally {
      setRemovingId(null);
    }
  };

  const handleFriendClick = (friendName) => {
    navigate(`/profile/${encodeURIComponent(friendName)}`);
  };

  const handleImageError = (e) => {
    e.target.src = "/profile.png";
  };

  const filteredFriends = friends.filter((friend) =>
    friend.fullName.toLowerCase().includes(searchQuery.toLowerCase()),
  );

  // Calculate stats
  const totalFriends = friends.length;
  const avgRating =
    friends.length > 0
      ? Math.round(
          friends.reduce((sum, f) => sum + (f.rating || 800), 0) /
            friends.length,
        )
      : 0;
  const highestRatedFriend =
    friends.length > 0
      ? friends.reduce(
          (max, f) => (f.rating > max.rating ? f : max),
          friends[0],
        )
      : null;

  return (
    <div className="w-full h-screen">
      <Sidebar />
      <div className="ml-56 flex flex-col h-screen">
        <TopBar />
        <div className="flex-1 bg-[#1e1e20] overflow-y-auto">
          <div className="max-w-7xl mx-auto px-8 py-8">
            {/* Header */}
            <div className="mb-8">
              <h1 className="code-font text-3xl text-white font-bold mb-2">
                Friends
              </h1>
              <p className="text-slate-400 text-sm">
                Connect with fellow coders and challenge them to duels
              </p>
            </div>

            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
              <div className="bg-[#232328] rounded-xl border border-slate-700/60 p-6">
                <div className="flex items-center gap-3 mb-2">
                  <div className="w-10 h-10 bg-emerald-500/20 rounded-lg flex items-center justify-center">
                    <Users
                      className="w-5 h-5 text-emerald-400"
                      strokeWidth={2}
                    />
                  </div>
                  <div>
                    <p className="text-slate-400 text-xs">Total Friends</p>
                    <p className="code-font text-2xl text-white font-bold">
                      {totalFriends}
                    </p>
                  </div>
                </div>
              </div>

              <div className="bg-[#232328] rounded-xl border border-slate-700/60 p-6">
                <div className="flex items-center gap-3 mb-2">
                  <div className="w-10 h-10 bg-amber-500/20 rounded-lg flex items-center justify-center">
                    <Zap className="w-5 h-5 text-amber-400" strokeWidth={2} />
                  </div>
                  <div>
                    <p className="text-slate-400 text-xs">Average Rating</p>
                    <p className="code-font text-2xl text-white font-bold">
                      {avgRating}
                    </p>
                  </div>
                </div>
              </div>

              <div className="bg-[#232328] rounded-xl border border-slate-700/60 p-6">
                <div className="flex items-center gap-3 mb-2">
                  <div className="w-10 h-10 bg-blue-500/20 rounded-lg flex items-center justify-center">
                    <Star className="w-5 h-5 text-blue-400" strokeWidth={2} />
                  </div>
                  <div>
                    <p className="text-slate-400 text-xs">Top Friend</p>
                    <p className="code-font text-lg text-white font-bold truncate">
                      {highestRatedFriend ? highestRatedFriend.fullName : "N/A"}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Search Bar */}
            <div className="mb-6">
              <div className="relative">
                <Search
                  className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400"
                  strokeWidth={2}
                />
                <input
                  type="text"
                  placeholder="Search friends by name..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full bg-[#232328] border border-slate-700/60 rounded-xl pl-12 pr-4 py-3 text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500/50 transition-colors"
                />
              </div>
            </div>

            {/* Friends List */}
            {loading ? (
              <div className="flex items-center justify-center py-20">
                <div className="inline-block w-8 h-8 border-4 border-slate-600 border-t-emerald-500 rounded-full animate-spin"></div>
              </div>
            ) : error ? (
              <div className="bg-red-500/10 border border-red-500/30 rounded-xl p-8 text-center">
                <p className="text-red-400 text-lg">{error}</p>
              </div>
            ) : filteredFriends.length === 0 ? (
              <div className="bg-[#232328] rounded-xl border border-slate-700/60 p-12 text-center">
                {searchQuery ? (
                  <>
                    <Search
                      className="w-16 h-16 text-slate-600 mx-auto mb-4"
                      strokeWidth={1.5}
                    />
                    <h2 className="code-font text-xl text-white mb-2">
                      No friends found
                    </h2>
                    <p className="text-slate-400 text-sm">
                      Try searching with a different name
                    </p>
                  </>
                ) : (
                  <>
                    <UserPlus
                      className="w-16 h-16 text-slate-600 mx-auto mb-4"
                      strokeWidth={1.5}
                    />
                    <h2 className="code-font text-xl text-white mb-2">
                      No friends yet
                    </h2>
                    <p className="text-slate-400 text-sm mb-6">
                      Visit other profiles and send friend requests to connect
                    </p>
                    <button
                      onClick={() => navigate("/leaderboard")}
                      className="px-6 py-2 bg-emerald-500 hover:bg-emerald-600 text-white rounded-lg transition-colors code-font text-sm"
                    >
                      Find Coders
                    </button>
                  </>
                )}
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {filteredFriends.map((friend) => (
                  <div
                    key={friend._id}
                    className="group bg-[#232328] rounded-xl border border-slate-700/60 p-5 hover:border-emerald-500/30 hover:bg-[#232328]/80 transition-all duration-200"
                  >
                    <div className="flex items-start gap-4">
                      {/* Avatar */}
                      <div
                        className="w-16 h-16 rounded-xl overflow-hidden bg-slate-800 border-2 border-slate-700/50 group-hover:border-emerald-500/50 transition-colors cursor-pointer shrink-0"
                        onClick={() => handleFriendClick(friend.fullName)}
                      >
                        <img
                          src={friend.avatarUrl || "/profile.png"}
                          alt={friend.fullName}
                          onError={handleImageError}
                          className="w-full h-full object-cover"
                        />
                      </div>

                      {/* Info */}
                      <div className="flex-1 min-w-0">
                        <h3
                          className="code-font text-base text-white font-bold truncate mb-1 cursor-pointer hover:text-emerald-400 transition-colors"
                          onClick={() => handleFriendClick(friend.fullName)}
                        >
                          {friend.fullName}
                        </h3>
                        <div className="flex items-center gap-2 mb-3">
                          <Zap
                            className="w-4 h-4 text-amber-400"
                            strokeWidth={2}
                          />
                          <span className="code-font text-sm text-slate-400">
                            Rating:{" "}
                            <span className="text-emerald-400 font-bold">
                              {friend.rating || 800}
                            </span>
                          </span>
                        </div>

                        {/* Action Buttons */}
                        <div className="flex gap-2">
                          <button
                            onClick={() => handleFriendClick(friend.fullName)}
                            className="flex-1 flex items-center justify-center gap-1.5 px-3 py-1.5 bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-400 rounded-lg transition-colors text-xs code-font"
                          >
                            <span>View Profile</span>
                            <ChevronRight
                              className="w-3.5 h-3.5"
                              strokeWidth={2}
                            />
                          </button>
                          <button
                            onClick={() =>
                              handleRemoveFriend(friend._id, friend.fullName)
                            }
                            disabled={removingId === friend._id}
                            className="px-3 py-1.5 bg-red-500/20 hover:bg-red-500/30 text-red-400 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                            title="Remove Friend"
                          >
                            {removingId === friend._id ? (
                              <Loader2
                                className="w-4 h-4 animate-spin"
                                strokeWidth={2}
                              />
                            ) : (
                              <UserX className="w-4 h-4" strokeWidth={2} />
                            )}
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Confirm Remove Friend Modal */}
      <ConfirmRemoveFriendModal
        isOpen={showRemoveModal}
        onClose={() => {
          setShowRemoveModal(false);
          setFriendToRemove(null);
        }}
        onConfirm={confirmRemoveFriend}
        friendName={friendToRemove?.name || ""}
        isRemoving={removingId === friendToRemove?.id}
      />
    </div>
  );
}
