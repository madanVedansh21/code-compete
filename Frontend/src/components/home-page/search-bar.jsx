import React, { useState, useEffect, useRef } from "react";
import { useAuth } from "../../context/AuthContext";
import { Search, X, User } from "lucide-react";

export default function SearchBar() {
    const { user } = useAuth();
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
                const res = await fetch(`/api/search/users?q=${query}`, {
                    headers: {
                        Authorization: `Bearer ${user?.token}`,
                    },
                });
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
        <div ref={searchRef} className="relative flex-1 max-w-md">
            {/* Search Input */}
            <div className="relative">
                <Search
                    className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400"
                    strokeWidth={2}
                />
                <input
                    type="text"
                    value={query}
                    onChange={(e) => {
                        setQuery(e.target.value);
                        setIsOpen(true);
                    }}
                    onFocus={() => setIsOpen(true)}
                    placeholder="Search users..."
                    className="w-full pl-10 pr-10 py-2 bg-slate-700/30 border border-slate-700/50 rounded-lg text-slate-200 placeholder-slate-500 pixel-font text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500/50 focus:border-emerald-500/50 transition-all"
                />
                {query && (
                    <button
                        onClick={handleClear}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-200 transition-colors"
                    >
                        <X className="w-4 h-4" strokeWidth={2} />
                    </button>
                )}
            </div>

            {/* Search Results Dropdown */}
            {isOpen && query && (
                <div className="absolute top-full mt-2 w-full bg-[#2a2a2e] border border-slate-700/50 rounded-lg shadow-xl max-h-80 overflow-y-auto z-50">
                    {loading ? (
                        <div className="p-4 text-center">
                            <div className="inline-block w-5 h-5 border-2 border-slate-600 border-t-emerald-500 rounded-full animate-spin"></div>
                            <p className="pixel-font text-xs text-slate-400 mt-2">
                                Searching...
                            </p>
                        </div>
                    ) : results.length > 0 ? (
                        <div className="py-2">
                            {results.map((result) => (
                                <button
                                    key={result.id}
                                    className="w-full flex items-center gap-3 px-4 py-3 hover:bg-slate-700/30 transition-colors text-left"
                                    onClick={() => {
                                        // Navigate to user profile or handle selection
                                        console.log("Selected user:", result);
                                        setIsOpen(false);
                                    }}
                                >
                                    <div className="w-8 h-8 rounded-full bg-slate-600 flex items-center justify-center shrink-0 ring-2 ring-slate-700">
                                        {result.avatarUrl ? (
                                            <img
                                                src={result.avatarUrl}
                                                alt={result.username}
                                                className="w-full h-full rounded-full object-cover"
                                            />
                                        ) : (
                                            <User className="w-4 h-4 text-slate-400" strokeWidth={2} />
                                        )}
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <p className="pixel-font text-xs text-slate-200 truncate">
                                            {result.username}
                                        </p>
                                        {result.rating && (
                                            <p className="pixel-font text-[10px] text-slate-500">
                                                Rating: {result.rating}
                                            </p>
                                        )}
                                    </div>
                                </button>
                            ))}
                        </div>
                    ) : (
                        <div className="p-4 text-center">
                            <Search className="w-8 h-8 text-slate-600 mx-auto mb-2" strokeWidth={2} />
                            <p className="pixel-font text-xs text-slate-400">No users found</p>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}
