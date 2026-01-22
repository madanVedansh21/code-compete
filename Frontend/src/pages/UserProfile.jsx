import React, { useState, useEffect } from "react";
import { useAuth } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";
import Sidebar from "../components/home-page/Sidebar";
import TopBar from "../components/home-page/TopBarUserP";
import {
  Mail,
  Calendar,
  Swords,
  Trophy,
  Target,
  Flame,
  TrendingUp,
  Settings,
  Award,
} from "lucide-react";

export default function UserProfile() {
  const { user, loading } = useAuth();
  const navigate = useNavigate();
  const [stats, setStats] = useState({
    totalMatches: 15,
    victories: 9,
    defeats: 6,
    winRate: 60,
    avgRating: 8,
    bestStreak: 5,
    currentStreak: 1,
    matchesThisWeek: 15,
    weeklyChange: 100,
  });

  useEffect(() => {
    if (!loading && !user) {
      navigate("/");
    }
  }, [user, loading, navigate]);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen bg-[#1e1e20]">
        <div className="inline-block w-8 h-8 border-4 border-slate-600 border-t-emerald-500 rounded-full animate-spin"></div>
      </div>
    );
  }

  if (!user) return null;

  const joinedDate = user.createdAt
    ? new Date(user.createdAt).toLocaleDateString("en-US", {
        month: "short",
        year: "numeric",
      })
    : "Jan 2026";

  return (
    <div className="w-full h-screen">
      <Sidebar />
      <div className="ml-56 flex flex-col h-screen">
        <TopBar />
        <div className="flex-1 bg-[#1e1e20] overflow-y-auto">
          {/* Hero Section */}
          <div className="bg-linear-to-br from-emerald-500 to-emerald-600 px-8 py-12 relative">
            <button
              onClick={() => navigate("/settings")}
              className="absolute top-6 right-6 p-2 hover:bg-white/10 rounded-lg transition-colors"
            >
              <Settings className="w-5 h-5 text-white" strokeWidth={2} />
            </button>

            <div className="max-w-350 mx-auto flex items-end gap-6">
              {/* Avatar */}
              <div className="relative">
                <div className="w-32 h-32 rounded-2xl overflow-hidden bg-slate-800 border-4 border-white shadow-xl">
                  <img
                    src={user.avatarUrl || "/default-profile.png"}
                    alt={user.fullName}
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      e.target.src = "/default-profile.png";
                    }}
                  />
                </div>
                {/* Rating Badge */}
                <div className="absolute -bottom-3 left-1/2 -translate-x-1/2 bg-white px-3 py-1.5 rounded-full shadow-lg flex items-center gap-1.5">
                  <Flame className="w-4 h-4 text-amber-500" strokeWidth={2} />
                  <span className="code-font text-sm font-bold text-slate-900">
                    {user.rating || 807}
                  </span>
                </div>
              </div>

              {/* User Info */}
              <div className="flex-1 pb-2">
                <h1 className="code-font text-3xl text-white font-bold mb-2">
                  {user.fullName || "User"}
                </h1>
                <div className="flex items-center gap-6 text-white/90">
                  <div className="flex items-center gap-2">
                    <Mail className="w-4 h-4" strokeWidth={2} />
                    <span className="text-sm">{user.email}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Calendar className="w-4 h-4" strokeWidth={2} />
                    <span className="text-sm">Joined {joinedDate}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Main Content */}
          <div className="max-w-7xl mx-auto px-8 py-8">
            {/* Performance Overview */}
            <div className="mb-8">
              <h2 className="code-font text-2xl text-white font-bold mb-2">
                Performance Overview
              </h2>
              <p className="text-slate-400 text-sm mb-6">
                Track your competitive coding journey
              </p>

              {/* Stats Grid - Top Row */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-4">
                {/* Total Matches */}
                <div className="bg-[#2a2a2e] rounded-xl border border-slate-700/50 p-6">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-12 h-12 bg-blue-500/10 rounded-lg flex items-center justify-center">
                      <Swords
                        className="w-6 h-6 text-blue-400"
                        strokeWidth={2}
                      />
                    </div>
                    <div>
                      <p className="text-slate-400 text-sm">Total Matches</p>
                      <p className="code-font text-3xl text-white font-bold">
                        {stats.totalMatches}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Victories */}
                <div className="bg-[#2a2a2e] rounded-xl border border-slate-700/50 p-6">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-12 h-12 bg-emerald-500/10 rounded-lg flex items-center justify-center">
                      <Trophy
                        className="w-6 h-6 text-emerald-400"
                        strokeWidth={2}
                      />
                    </div>
                    <div>
                      <p className="text-slate-400 text-sm">Victories</p>
                      <p className="code-font text-3xl text-white font-bold">
                        {stats.victories}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Defeats */}
                <div className="bg-[#2a2a2e] rounded-xl border border-slate-700/50 p-6">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-12 h-12 bg-red-500/10 rounded-lg flex items-center justify-center">
                      <Target
                        className="w-6 h-6 text-red-400"
                        strokeWidth={2}
                      />
                    </div>
                    <div>
                      <p className="text-slate-400 text-sm">Defeats</p>
                      <p className="code-font text-3xl text-white font-bold">
                        {stats.defeats}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Win Rate */}
                <div className="bg-linear-to-br from-purple-900/40 to-purple-800/20 rounded-xl border border-purple-500/30 p-6">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-12 h-12 bg-purple-500/20 rounded-lg flex items-center justify-center">
                      <TrendingUp
                        className="w-6 h-6 text-purple-400"
                        strokeWidth={2}
                      />
                    </div>
                    <div>
                      <p className="text-purple-300 text-sm">Win Rate</p>
                      <p className="code-font text-3xl text-white font-bold">
                        {stats.winRate}%
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Detailed Stats Grid - Bottom Row */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {/* Total Matches Detail */}
                <div className="bg-[#2a2a2e] rounded-xl border border-slate-700/50 p-6">
                  <div className="flex items-center gap-2 mb-3">
                    <Swords className="w-5 h-5 text-blue-400" strokeWidth={2} />
                    <span className="code-font text-xs text-slate-400 uppercase tracking-wider">
                      Total Matches
                    </span>
                  </div>
                  <p className="code-font text-3xl text-white font-bold mb-2">
                    {stats.matchesThisWeek}
                  </p>
                  <div className="flex items-center gap-2">
                    <span className="text-emerald-400 text-sm">
                      +{stats.weeklyChange}% this week
                    </span>
                  </div>
                  <div className="mt-2 flex items-center gap-1">
                    <TrendingUp
                      className="w-3 h-3 text-emerald-400"
                      strokeWidth={2}
                    />
                    <span className="code-font text-xs text-emerald-400">
                      +100%
                    </span>
                  </div>
                </div>

                {/* Win Rate Detail */}
                <div className="bg-[#2a2a2e] rounded-xl border border-slate-700/50 p-6">
                  <div className="flex items-center gap-2 mb-3">
                    <Trophy
                      className="w-5 h-5 text-emerald-400"
                      strokeWidth={2}
                    />
                    <span className="code-font text-xs text-slate-400 uppercase tracking-wider">
                      Win Rate
                    </span>
                  </div>
                  <p className="code-font text-3xl text-white font-bold mb-2">
                    {stats.winRate}%
                  </p>
                  <div className="flex items-center gap-2 mb-3">
                    <span className="code-font text-sm text-emerald-400">
                      {stats.victories}W
                    </span>
                    <span className="code-font text-sm text-red-400">
                      {stats.defeats}L
                    </span>
                  </div>
                  {/* Progress Bar */}
                  <div className="w-full bg-slate-700/50 rounded-full h-2 overflow-hidden">
                    <div
                      className="bg-linear-to-r from-emerald-500 to-emerald-400 h-full rounded-full transition-all duration-500"
                      style={{ width: `${stats.winRate}%` }}
                    ></div>
                  </div>
                </div>

                {/* Avg Rating */}
                <div className="bg-[#2a2a2e] rounded-xl border border-slate-700/50 p-6">
                  <div className="flex items-center gap-2 mb-3">
                    <TrendingUp
                      className="w-5 h-5 text-blue-400"
                      strokeWidth={2}
                    />
                    <span className="code-font text-xs text-slate-400 uppercase tracking-wider">
                      Avg Rating
                    </span>
                  </div>
                  <p className="code-font text-3xl text-white font-bold mb-2">
                    +{stats.avgRating}
                  </p>
                  <span className="text-slate-400 text-sm">per match</span>
                </div>

                {/* Best Streak */}
                <div className="bg-[#2a2a2e] rounded-xl border border-slate-700/50 p-6">
                  <div className="flex items-center gap-2 mb-3">
                    <Flame
                      className="w-5 h-5 text-orange-400"
                      strokeWidth={2}
                    />
                    <span className="code-font text-xs text-slate-400 uppercase tracking-wider">
                      Best Streak
                    </span>
                  </div>
                  <p className="code-font text-3xl text-white font-bold mb-2">
                    {stats.bestStreak}
                  </p>
                  <span className="text-slate-400 text-sm">
                    Current: {stats.currentStreak}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
