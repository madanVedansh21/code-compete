import React, { useState, useEffect } from "react";
import { X, Check, XIcon, User } from "lucide-react";

export default function FriendRequestsModal({ isOpen, onClose }) {
  const [friendRequests, setFriendRequests] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (isOpen) {
      fetchFriendRequests();
    }
  }, [isOpen]);

  const fetchFriendRequests = async () => {
    try {
      setLoading(true);
      const apiBaseUrl =
        import.meta.env.VITE_BACKEND_URL || "http://localhost:8000";
      const token = localStorage.getItem("token");

      const res = await fetch(`${apiBaseUrl}/api/user/friend-requests`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
        credentials: "include",
      });

      if (!res.ok) {
        throw new Error("Failed to fetch friend requests");
      }

      const data = await res.json();
      setFriendRequests(data.data || []);
    } catch (error) {
      console.error("Error fetching friend requests:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleAccept = async (requestId) => {
    try {
      const apiBaseUrl =
        import.meta.env.VITE_BACKEND_URL || "http://localhost:8000";
      const token = localStorage.getItem("token");

      const res = await fetch(
        `${apiBaseUrl}/api/user/friend-request/accept/${requestId}`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
          },
          credentials: "include",
        },
      );

      if (!res.ok) {
        throw new Error("Failed to accept friend request");
      }

      // Remove from local state
      setFriendRequests((prev) => prev.filter((req) => req._id !== requestId));
    } catch (error) {
      console.error("Error accepting friend request:", error);
    }
  };

  const handleReject = async (requestId) => {
    try {
      const apiBaseUrl =
        import.meta.env.VITE_BACKEND_URL || "http://localhost:8000";
      const token = localStorage.getItem("token");

      const res = await fetch(
        `${apiBaseUrl}/api/user/friend-request/reject/${requestId}`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
          },
          credentials: "include",
        },
      );

      if (!res.ok) {
        throw new Error("Failed to reject friend request");
      }

      // Remove from local state
      setFriendRequests((prev) => prev.filter((req) => req._id !== requestId));
    } catch (error) {
      console.error("Error rejecting friend request:", error);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 px-4">
      <div className="bg-[#232328] rounded-2xl border border-slate-700/60 max-w-2xl w-full max-h-[80vh] flex flex-col shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-700/60">
          <h2 className="code-font text-xl text-white font-bold">
            Friend Requests
          </h2>
          <button
            onClick={onClose}
            className="p-2 hover:bg-slate-700/30 rounded-lg transition-colors"
          >
            <X className="w-5 h-5 text-slate-400" strokeWidth={2} />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto px-6 py-4">
          {loading ? (
            <div className="flex items-center justify-center py-12">
              <div className="inline-block w-8 h-8 border-4 border-slate-600 border-t-emerald-500 rounded-full animate-spin"></div>
            </div>
          ) : friendRequests.length === 0 ? (
            <div className="text-center py-12">
              <User className="w-16 h-16 text-slate-600 mx-auto mb-4" />
              <p className="text-slate-400 text-lg">No friend requests</p>
              <p className="text-slate-500 text-sm mt-2">
                When someone sends you a friend request, it will appear here
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {friendRequests.map((request) => (
                <div
                  key={request._id}
                  className="bg-[#1e1e20] rounded-xl border border-slate-700/60 p-4 flex items-center gap-4"
                >
                  {/* Avatar */}
                  <div className="w-12 h-12 rounded-lg overflow-hidden bg-slate-800 shrink-0">
                    <img
                      src={request.from.avatarUrl || "/default-profile.png"}
                      alt={request.from.fullName}
                      className="w-full h-full object-cover"
                      onError={(e) => {
                        e.target.src = "/default-profile.png";
                      }}
                    />
                  </div>

                  {/* User Info */}
                  <div className="flex-1 min-w-0">
                    <h3 className="text-white font-semibold truncate">
                      {request.from.fullName}
                    </h3>
                    <p className="text-slate-400 text-sm truncate">
                      {request.from.email}
                    </p>
                    <p className="text-slate-500 text-xs mt-1">
                      Rating: {request.from.rating || 800}
                    </p>
                  </div>

                  {/* Actions */}
                  <div className="flex gap-2 shrink-0">
                    <button
                      onClick={() => handleAccept(request._id)}
                      className="p-2 bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 rounded-lg transition-colors"
                      title="Accept"
                    >
                      <Check className="w-5 h-5" strokeWidth={2} />
                    </button>
                    <button
                      onClick={() => handleReject(request._id)}
                      className="p-2 bg-red-500/10 hover:bg-red-500/20 text-red-400 rounded-lg transition-colors"
                      title="Reject"
                    >
                      <XIcon className="w-5 h-5" strokeWidth={2} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-slate-700/60">
          <button
            onClick={onClose}
            className="w-full px-4 py-2 bg-slate-700/30 hover:bg-slate-700/50 text-white rounded-lg transition-colors"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
