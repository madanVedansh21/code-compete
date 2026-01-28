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
    <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 px-4 backdrop-blur-sm">
      <div className="bg-[#0c0c0e] rounded-xl border border-slate-800 max-w-2xl w-full max-h-[80vh] flex flex-col shadow-2xl animate-in fade-in zoom-in duration-200">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-5 border-b border-slate-800">
          <h2 className="font-mono text-xl text-slate-100 font-bold tracking-tight">
            Friend Requests
          </h2>
          <button
            onClick={onClose}
            className="p-2 hover:bg-slate-800 rounded-lg transition-colors group"
          >
            <X className="w-5 h-5 text-slate-500 group-hover:text-slate-300" strokeWidth={2} />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto px-6 py-6 custom-scrollbar">
          {loading ? (
            <div className="flex items-center justify-center py-12">
              <div className="inline-block w-8 h-8 border-4 border-slate-700 border-t-emerald-500 rounded-full animate-spin"></div>
            </div>
          ) : friendRequests.length === 0 ? (
            <div className="text-center py-12">
              <div className="w-16 h-16 bg-slate-900 rounded-full flex items-center justify-center mx-auto mb-4 border border-slate-800">
                <User className="w-8 h-8 text-slate-600" />
              </div>
              <p className="text-slate-400 text-lg font-medium">No friend requests</p>
              <p className="text-slate-500 text-sm mt-2 font-mono">
                Requests sent to you will appear here
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {friendRequests.map((request) => (
                <div
                  key={request._id}
                  className="bg-slate-900/30 rounded-xl border border-slate-800 p-4 flex items-center gap-4 hover:border-slate-700 transition-colors"
                >
                  {/* Avatar */}
                  <div className="w-12 h-12 rounded-lg overflow-hidden bg-slate-800 shrink-0 border border-slate-700">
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
                    <h3 className="text-slate-200 font-semibold truncate font-sans">
                      {request.from.fullName}
                    </h3>
                    <p className="text-slate-500 text-xs mt-1 font-mono">
                      Rating: <span className="text-emerald-500 font-bold">{request.from.rating || 800}</span>
                    </p>
                  </div>

                  {/* Actions */}
                  <div className="flex gap-2 shrink-0">
                    <button
                      onClick={() => handleAccept(request._id)}
                      className="p-2.5 bg-emerald-500 hover:bg-emerald-600 text-white rounded-lg transition-colors shadow-sm"
                      title="Accept"
                    >
                      <Check className="w-4 h-4" strokeWidth={3} />
                    </button>
                    <button
                      onClick={() => handleReject(request._id)}
                      className="p-2.5 bg-slate-800 hover:bg-red-500/20 text-slate-400 hover:text-red-400 border border-slate-700 hover:border-red-500/30 rounded-lg transition-all"
                      title="Reject"
                    >
                      <XIcon className="w-4 h-4" strokeWidth={3} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-5 border-t border-slate-800 bg-[#0c0c0e]">
          <button
            onClick={onClose}
            className="w-full px-4 py-3 bg-slate-900 hover:bg-slate-800 text-slate-300 rounded-lg transition-colors font-mono text-sm border border-slate-800"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
