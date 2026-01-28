import React, { useState, useEffect, useRef } from "react";
import { useAuth } from "../../context/AuthContext";
import { useNavigate } from "react-router-dom";
import { Search, X, User } from "lucide-react";

export default function SearchBar() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [query, setQuery] = useState("");
  const [results, setResults] = useState([]);
  const [isOpen, setIsOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const searchRef = useRef(null);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (searchRef.current && !searchRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Debounced search
  useEffect(() => {
    if (!query.trim()) {
      setResults([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    const timer = setTimeout(async () => {
      try {
        const apiBaseUrl =
          import.meta.env.VITE_BACKEND_URL || "http://localhost:8000";
        const token = localStorage.getItem("token");

        const res = await fetch(
          `${apiBaseUrl}/api/user/searchUser?q=${encodeURIComponent(query)}`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
            credentials: "include",
          },
        );
        const data = await res.json();
        setResults(data || []);
      } catch (error) {
        console.error("Search error:", error);
        setResults([]);
      } finally {
        setLoading(false);
      }
    }, 300); // debounce

    return () => clearTimeout(timer);
  }, [query, user]);

  const handleClear = () => {
    setQuery("");
    setResults([]);
    setIsOpen(false);
  };

  return (
    <div ref={searchRef} className="relative w-full max-w-lg">
      {/* Search Input */}
      <div className="relative group">
        <input
          type="text"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setIsOpen(true);
          }}
          onFocus={() => setIsOpen(true)}
          placeholder="Search users..."
          className="w-full pl-10 pr-10 py-2.5 bg-[#0c0c0e] border border-slate-800 rounded-lg text-slate-200 placeholder-slate-500 font-sans text-sm focus:outline-none focus:ring-1 focus:ring-emerald-500/50 focus:border-emerald-500/50 transition-all shadow-sm group-hover:border-slate-700"
        />
        <Search
          className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500 pointer-events-none group-hover:text-slate-400 transition-colors"
          strokeWidth={2}
        />
        {query && (
          <button
            onClick={handleClear}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300 transition-colors"
          >
            <X className="w-4 h-4" strokeWidth={2} />
          </button>
        )}
      </div>

      {/* Search Results Dropdown */}
      {isOpen && query && (
        <div className="absolute top-full mt-2 w-full bg-[#0c0c0e] border border-slate-800 rounded-xl shadow-2xl max-h-80 overflow-y-auto z-50">
          {loading ? (
            <div className="p-6 text-center">
              <div className="inline-block w-5 h-5 border-2 border-slate-700 border-t-emerald-500 rounded-full animate-spin"></div>
              <p className="font-mono text-xs text-slate-500 mt-2">
                Searching...
              </p>
            </div>
          ) : results.length > 0 ? (
            <div className="py-1">
              <div className="px-3 py-2 text-xs font-bold text-slate-500 uppercase tracking-wider font-mono">Users</div>
              {results.map((result) => (
                <button
                  key={result._id}
                  className="w-full flex items-center gap-3 px-4 py-3 hover:bg-slate-900/50 hover:border-l-2 hover:border-emerald-500 transition-all text-left group border-l-2 border-transparent"
                  onClick={() => {
                    setIsOpen(false);
                    // Navigate to selected user's profile
                    navigate(`/profile/${result.fullName}`);
                  }}
                >
                  <div className="w-8 h-8 rounded-full bg-slate-800 flex items-center justify-center shrink-0 border border-slate-700 group-hover:border-emerald-500/30 transition-colors overflow-hidden">
                    {result.avatarUrl ? (
                      <img
                        src={result.avatarUrl}
                        alt={result.fullName}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <User
                        className="w-4 h-4 text-slate-400"
                        strokeWidth={2}
                      />
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-slate-200 truncate font-sans group-hover:text-emerald-400 transition-colors">
                      {result.fullName}
                    </p>
                    {result.rating && (
                      <div className="flex items-center gap-1 mt-0.5">
                        <div className="w-1.5 h-1.5 rounded-full bg-emerald-500/50"></div>
                        <p className="font-mono text-xs text-slate-500">
                          {result.rating} Elo
                        </p>
                      </div>
                    )}
                  </div>
                </button>
              ))}
            </div>
          ) : (
            <div className="p-8 text-center">
              <Search
                className="w-8 h-8 text-slate-700 mx-auto mb-2"
                strokeWidth={1.5}
              />
              <p className="text-sm text-slate-400 font-medium">
                No users found
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
