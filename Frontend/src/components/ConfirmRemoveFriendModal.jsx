import React from "react";
import { AlertTriangle, X } from "lucide-react";

export default function ConfirmRemoveFriendModal({
  isOpen,
  onClose,
  onConfirm,
  friendName,
  isRemoving,
}) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 px-4">
      <div className="bg-[#232328] rounded-2xl border border-slate-700/60 max-w-md w-full shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-700/60">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-red-500/20 rounded-lg flex items-center justify-center">
              <AlertTriangle className="w-5 h-5 text-red-400" strokeWidth={2} />
            </div>
            <h2 className="code-font text-lg text-white font-bold">
              Remove Friend
            </h2>
          </div>
          <button
            onClick={onClose}
            disabled={isRemoving}
            className="p-2 hover:bg-slate-700/30 rounded-lg transition-colors disabled:opacity-50"
          >
            <X className="w-5 h-5 text-slate-400" strokeWidth={2} />
          </button>
        </div>

        {/* Content */}
        <div className="px-6 py-6">
          <p className="text-slate-300 text-base mb-2">
            Are you sure you want to remove{" "}
            <span className="text-white font-bold">{friendName}</span> from your
            friends list?
          </p>
          <p className="text-slate-500 text-sm">
            This action will remove them from your friends and you from theirs.
            You can send a friend request again later.
          </p>
        </div>

        {/* Actions */}
        <div className="px-6 py-4 border-t border-slate-700/60 flex gap-3">
          <button
            onClick={onClose}
            disabled={isRemoving}
            className="flex-1 px-4 py-2.5 bg-slate-700/30 hover:bg-slate-700/50 text-white rounded-lg transition-colors code-font text-sm disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Cancel
          </button>
          <button
            onClick={onConfirm}
            disabled={isRemoving}
            className="flex-1 px-4 py-2.5 bg-red-500/20 hover:bg-red-500/30 text-red-400 border border-red-500/30 rounded-lg transition-colors code-font text-sm font-bold disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isRemoving ? "Removing..." : "Remove Friend"}
          </button>
        </div>
      </div>
    </div>
  );
}
