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
    <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 px-4 backdrop-blur-sm">
      <div className="bg-[#0c0c0e] rounded-xl border border-slate-800 max-w-md w-full shadow-2xl animate-in fade-in zoom-in duration-200">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-5 border-b border-slate-800">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-red-500/10 rounded-lg flex items-center justify-center border border-red-500/20">
              <AlertTriangle className="w-5 h-5 text-red-500" strokeWidth={2} />
            </div>
            <h2 className="font-mono text-lg text-slate-100 font-bold tracking-tight">
              Remove Friend
            </h2>
          </div>
          <button
            onClick={onClose}
            disabled={isRemoving}
            className="p-2 hover:bg-slate-800 rounded-lg transition-colors disabled:opacity-50 group"
          >
            <X className="w-5 h-5 text-slate-500 group-hover:text-slate-300" strokeWidth={2} />
          </button>
        </div>

        {/* Content */}
        <div className="px-6 py-6">
          <p className="text-slate-300 text-base mb-2 font-sans">
            Are you sure you want to remove{" "}
            <span className="text-slate-100 font-bold font-mono">{friendName}</span> from your
            friends list?
          </p>
          <p className="text-slate-500 text-sm font-sans">
            This action will remove them from your friends and you from theirs.
            You can send a friend request again later.
          </p>
        </div>

        {/* Actions */}
        <div className="px-6 py-5 border-t border-slate-800 flex gap-3 bg-[#0c0c0e]">
          <button
            onClick={onClose}
            disabled={isRemoving}
            className="flex-1 px-4 py-2.5 bg-slate-900 hover:bg-slate-800 text-slate-300 rounded-lg transition-colors font-mono text-sm border border-slate-800 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Cancel
          </button>
          <button
            onClick={onConfirm}
            disabled={isRemoving}
            className="flex-1 px-4 py-2.5 bg-red-500 hover:bg-red-600 text-white shadow-sm shadow-red-500/20 rounded-lg transition-colors font-mono text-sm font-bold disabled:opacity-50 disabled:cursor-not-allowed border border-transparent"
          >
            {isRemoving ? "Removing..." : "Remove Friend"}
          </button>
        </div>
      </div>
    </div>
  );
}
