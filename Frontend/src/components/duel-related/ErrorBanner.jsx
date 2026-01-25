import React from "react";
import { AlertCircle, X } from "lucide-react";

export default function ErrorBanner({ error, onClose }) {
  if (!error) return null;

  return (
    <div className="bg-black border border-red-500/50 rounded-lg p-4 flex items-start gap-4 shadow-lg">
      {/* Error Icon */}
      <div className="shrink-0">
        <div className="w-10 h-10 rounded-full bg-red-500/10 border border-red-500/30 flex items-center justify-center">
          <AlertCircle className="w-5 h-5 text-red-500" strokeWidth={2} />
        </div>
      </div>

      {/* Error Content */}
      <div className="flex-1 min-w-0">
        <h4 className="text-red-500 font-semibold code-font text-sm mb-1">
          Error
        </h4>
        <p className="text-red-400/90 text-sm leading-relaxed wrap-break-words">
          {error}
        </p>
      </div>

      {/* Close Button */}
      <button
        onClick={onClose}
        className="shrink-0 text-red-500/70 hover:text-red-500 transition-colors duration-200 p-1"
        aria-label="Close error"
      >
        <X className="w-5 h-5" strokeWidth={2} />
      </button>
    </div>
  );
}
