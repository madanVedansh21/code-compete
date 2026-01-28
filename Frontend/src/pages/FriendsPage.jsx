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
    <div className="w-full h-screen bg-[#09090b]">
      <Sidebar />
      <div className="ml-56 flex flex-col h-screen">
        <TopBar />
        <div className="flex-1 overflow-y-auto custom-scrollbar">
          <div className="max-w-7xl mx-auto px-8 py-8">
            {/* Header */}
            <div className="mb-8 flex items-end justify-between">
              <div>
                <h1 className="font-mono text-3xl text-slate-100 font-bold mb-2 tracking-tight">
                  Friends
                </h1>
                <p className="text-slate-400 text-sm font-sans">
                  Connect with fellow coders and challenge them to duels
                </p>
              </div>

              <div className="flex items-center gap-2">
                <div className="bg-[#0c0c0e] border border-slate-800 rounded-lg px-4 py-2 flex items-center gap-2">
                  <Users className="w-4 h-4 text-emerald-500" />
                  <span className="text-slate-200 font-mono font-bold">{totalFriends}</span>
                  <span className="text-slate-500 text-xs">Total</span>
                </div>
              </div>
            </div>

            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
              <div className="bg-[#0c0c0e] rounded-xl border border-slate-800 p-6 flex items-center gap-4">
                <div className="p-3 bg-emerald-500/10 rounded-xl border border-emerald-500/20">
                  <Users className="w-6 h-6 text-emerald-500" strokeWidth={2} />
                </div>
                <div>
                  <p className="text-slate-500 text-xs font-mono uppercase tracking-wider mb-1">Total Friends</p>
                  <p className="font-mono text-2xl text-slate-100 font-bold">{totalFriends}</p>
                </div>
              </div>

              <div className="bg-[#0c0c0e] rounded-xl border border-slate-800 p-6 flex items-center gap-4">
                <div className="p-3 bg-amber-500/10 rounded-xl border border-amber-500/20">
                  <Zap className="w-6 h-6 text-amber-500" strokeWidth={2} />
                </div>
                <div>
                  <p className="text-slate-500 text-xs font-mono uppercase tracking-wider mb-1">Average Rating</p>
                  <p className="font-mono text-2xl text-slate-100 font-bold">{avgRating}</p>
                </div>
              </div>

              <div className="bg-[#0c0c0e] rounded-xl border border-slate-800 p-6 flex items-center gap-4">
                <div className="p-3 bg-blue-500/10 rounded-xl border border-blue-500/20">
                  <Star className="w-6 h-6 text-blue-500" strokeWidth={2} />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-slate-500 text-xs font-mono uppercase tracking-wider mb-1">Top Friend</p>
                  <p className="font-mono text-lg text-slate-100 font-bold truncate">
                    {highestRatedFriend ? highestRatedFriend.fullName : "N/A"}
                  </p>
                </div>
              </div>
            </div>

            {/* Search Bar */}
            <div className="mb-8">
              <div className="relative group">
                <Search
                  className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-500 group-focus-within:text-emerald-500 transition-colors"
                  strokeWidth={2}
                />
                <input
                  type="text"
                  placeholder="Search friends by name..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full bg-[#0c0c0e] border border-slate-800 rounded-xl pl-12 pr-4 py-4 text-slate-200 placeholder-slate-600 focus:outline-none focus:border-emerald-500/50 focus:ring-1 focus:ring-emerald-500/50 transition-all font-sans"
                />
              </div>
            </div>

            {/* Friends List */}
            {loading ? (
              <div className="flex items-center justify-center py-20">
                <div className="inline-block w-8 h-8 border-4 border-slate-700 border-t-emerald-500 rounded-full animate-spin"></div>
              </div>
            ) : error ? (
              <div className="bg-red-500/10 border border-red-500/20 rounded-xl p-8 text-center">
                <p className="text-red-400 text-lg font-mono">{error}</p>
              </div>
            ) : filteredFriends.length === 0 ? (
              <div className="bg-[#0c0c0e] rounded-xl border border-slate-800 p-16 text-center">
                {searchQuery ? (
                  <>
                    <div className="w-16 h-16 bg-slate-800/50 rounded-full flex items-center justify-center mx-auto mb-4 border border-slate-800">
                      <Search className="w-8 h-8 text-slate-600" strokeWidth={1.5} />
                    </div>
                    <h2 className="font-mono text-xl text-slate-200 mb-2 font-bold">
                      No friends found
                    </h2>
                    <p className="text-slate-500 text-sm font-sans">
                      Try searching with a different name
                    </p>
                  </>
                ) : (
                  <>
                    <div className="w-16 h-16 bg-slate-800/50 rounded-full flex items-center justify-center mx-auto mb-4 border border-slate-800">
                      <UserPlus className="w-8 h-8 text-slate-600" strokeWidth={1.5} />
                    </div>
                    <h2 className="font-mono text-xl text-slate-200 mb-2 font-bold">
                      No friends yet
                    </h2>
                    <p className="text-slate-500 text-sm mb-6 font-sans">
                      Visit other profiles and send friend requests to connect
                    </p>
                    <button
                      onClick={() => navigate("/leaderboard")}
                      className="px-6 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg transition-all shadow-lg shadow-emerald-500/20 font-mono text-sm font-bold"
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
                    className="group bg-[#0c0c0e] rounded-xl border border-slate-800 p-5 hover:border-slate-700 transition-all duration-200 hover:shadow-lg hover:shadow-black/20"
                  >
                    <div className="flex items-start gap-4">
                      {/* Avatar */}
                      <div
                        className="w-16 h-16 rounded-xl overflow-hidden bg-slate-800 border-2 border-slate-700 group-hover:border-emerald-500/50 transition-colors cursor-pointer shrink-0"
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
                          className="font-mono text-base text-slate-100 font-bold truncate mb-1 cursor-pointer hover:text-emerald-400 transition-colors"
                          onClick={() => handleFriendClick(friend.fullName)}
                        >
                          {friend.fullName}
                        </h3>
                        <div className="flex items-center gap-2 mb-4">
                          <div className="flex items-center gap-1.5 px-2 py-0.5 rounded bg-emerald-500/10 border border-emerald-500/20">
                            <Zap className="w-3 h-3 text-emerald-500" strokeWidth={2} />
                            <span className="font-mono text-xs font-bold text-emerald-500">
                              {friend.rating || 800}
                            </span>
                          </div>
                        </div>

                        {/* Action Buttons */}
                        <div className="flex gap-2">
                          <button
                            onClick={() => handleFriendClick(friend.fullName)}
                            className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg transition-colors text-xs font-mono border border-slate-700 hover:border-slate-600"
                          >
                            <span>Profile</span>
                            <ChevronRight className="w-3 h-3" strokeWidth={2} />
                          </button>
                          <button
                            onClick={() =>
                              handleRemoveFriend(friend._id, friend.fullName)
                            }
                            disabled={removingId === friend._id}
                            className="px-3 py-2 bg-slate-800 hover:bg-red-500/20 text-slate-400 hover:text-red-400 rounded-lg transition-colors border border-slate-700 hover:border-red-500/30 disabled:opacity-50 disabled:cursor-not-allowed"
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
