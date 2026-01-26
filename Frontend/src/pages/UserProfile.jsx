import React, { useState, useEffect } from "react";
import { useAuth } from "../context/AuthContext";
import { useNavigate, useParams } from "react-router-dom";
import Sidebar from "../components/home-page/Sidebar";
import TopBar from "../components/home-page/TopBarUserP";
import RatingGraph from "../components/profile-page/RatingGraph";
import Heatmap from "../components/profile-page/Heatmap";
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
  const { user: loggedInUser, loading: authLoading } = useAuth();
  const { fullName } = useParams();
  const navigate = useNavigate();
  const [profileUser, setProfileUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [stats, setStats] = useState({
    totalMatches: 0,
    victories: 0,
    defeats: 0,
    winRate: 0,
    avgRating: 0,
    bestStreak: 0,
    currentStreak: 0,
    matchesThisWeek: 0,
    weeklyChange: 0,
  });
  const [statsLoading, setStatsLoading] = useState(true);

  useEffect(() => {
    if (!authLoading && !loggedInUser) {
      navigate("/");
    }
  }, [loggedInUser, authLoading, navigate]);

  // Fetch profile data
  useEffect(() => {
    const fetchProfileData = async () => {
      if (authLoading) return;

      try {
        setLoading(true);
        setError(null);

        // If no fullName param, show logged in user's profile
        if (!fullName) {
          setProfileUser(loggedInUser);
          setLoading(false);
          return;
        }

        // Fetch other user's profile by fullName
        const apiBaseUrl =
          import.meta.env.VITE_BACKEND_URL || "http://localhost:8000";
        const token = localStorage.getItem("token");

        const res = await fetch(
          `${apiBaseUrl}/api/user/getuserbyname/${encodeURIComponent(fullName)}`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
            credentials: "include",
          },
        );

        if (!res.ok) {
          throw new Error("User not found");
        }

        const data = await res.json();
        setProfileUser(data.data);
      } catch (err) {
        console.error("Error fetching profile:", err);
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchProfileData();
  }, [fullName, loggedInUser, authLoading]);

  // Fetch user statistics
  useEffect(() => {
    const fetchUserStats = async () => {
      if (authLoading || loading) return;

      const user = profileUser || loggedInUser;
      if (!user || !user._id) return;

      try {
        setStatsLoading(true);
        const apiBaseUrl =
          import.meta.env.VITE_BACKEND_URL || "http://localhost:8000";
        const token = localStorage.getItem("token");

        const res = await fetch(`${apiBaseUrl}/api/user/stats/${user._id}`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
          credentials: "include",
        });

        if (!res.ok) {
          throw new Error("Failed to fetch stats");
        }

        const data = await res.json();
        setStats(data.data);
      } catch (err) {
        console.error("Error fetching stats:", err);
        // Keep default stats on error
      } finally {
        setStatsLoading(false);
      }
    };

    fetchUserStats();
  }, [profileUser, loggedInUser, authLoading, loading]);

  if (authLoading || loading) {
    return (
      <div className="flex items-center justify-center h-screen bg-[#1e1e20]">
        <div className="inline-block w-8 h-8 border-4 border-slate-600 border-t-emerald-500 rounded-full animate-spin"></div>
      </div>
    );
  }

  if (!loggedInUser) return null;

  if (error) {
    return (
      <div className="w-full h-screen">
        <Sidebar />
        <div className="ml-56 flex flex-col h-screen">
          <TopBar />
          <div className="flex-1 bg-[#1e1e20] flex items-center justify-center">
            <div className="text-center">
              <p className="text-red-400 text-xl mb-4">{error}</p>
              <button
                onClick={() => navigate("/dashboard")}
                className="px-6 py-2 bg-emerald-500 hover:bg-emerald-600 text-white rounded-lg transition-colors"
              >
                Back to Dashboard
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const user = profileUser || loggedInUser;
  const isOwnProfile = !fullName || user._id === loggedInUser._id;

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
            {isOwnProfile && (
              <button
                onClick={() => navigate("/settings")}
                className="absolute top-6 right-6 p-2 hover:bg-white/10 rounded-lg transition-colors"
              >
                <Settings className="w-5 h-5 text-white" strokeWidth={2} />
              </button>
            )}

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

              {statsLoading ? (
                <div className="flex items-center justify-center py-20">
                  <div className="inline-block w-8 h-8 border-4 border-slate-600 border-t-emerald-500 rounded-full animate-spin"></div>
                </div>
              ) : (
                <>
                  {/* Stats Grid - Unified Layout */}
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-4">
                    {/* Total Matches */}
                    <div className="bg-[#232328] rounded-2xl border border-slate-700/60 p-7 flex flex-col items-center shadow-md">
                      <div className="w-12 h-12 bg-blue-500/10 rounded-lg flex items-center justify-center mb-3">
                        <Swords
                          className="w-6 h-6 text-blue-400"
                          strokeWidth={2}
                        />
                      </div>
                      <p className="text-slate-400 text-sm mb-1">
                        Total Matches
                      </p>
                      <p className="code-font text-3xl text-white font-bold">
                        {stats.totalMatches}
                      </p>
                    </div>
                    {/* Victories */}
                    <div className="bg-[#232328] rounded-2xl border border-slate-700/60 p-7 flex flex-col items-center shadow-md">
                      <div className="w-12 h-12 bg-emerald-500/10 rounded-lg flex items-center justify-center mb-3">
                        <Trophy
                          className="w-6 h-6 text-emerald-400"
                          strokeWidth={2}
                        />
                      </div>
                      <p className="text-slate-400 text-sm mb-1">Victories</p>
                      <p className="code-font text-3xl text-white font-bold">
                        {stats.victories}
                      </p>
                    </div>
                    {/* Defeats */}
                    <div className="bg-[#232328] rounded-2xl border border-slate-700/60 p-7 flex flex-col items-center shadow-md">
                      <div className="w-12 h-12 bg-red-500/10 rounded-lg flex items-center justify-center mb-3">
                        <Target
                          className="w-6 h-6 text-red-400"
                          strokeWidth={2}
                        />
                      </div>
                      <p className="text-slate-400 text-sm mb-1">Defeats</p>
                      <p className="code-font text-3xl text-white font-bold">
                        {stats.defeats}
                      </p>
                    </div>
                    {/* Win Rate & Streaks */}
                    <div className="bg-[#232328] rounded-2xl border border-slate-700/60 p-7 flex flex-col items-center shadow-md w-full">
                      <div className="flex w-full justify-between mb-3">
                        <div className="flex items-center gap-2">
                          <Trophy
                            className="w-5 h-5 text-emerald-400"
                            strokeWidth={2}
                          />
                          <span className="code-font text-xs text-slate-400 uppercase tracking-wider">
                            Win Rate
                          </span>
                        </div>
                        <div className="flex items-center gap-2">
                          <Flame
                            className="w-5 h-5 text-orange-400"
                            strokeWidth={2}
                          />
                          <span className="code-font text-xs text-slate-400 uppercase tracking-wider">
                            Best Streak
                          </span>
                        </div>
                      </div>
                      <div className="flex w-full justify-between items-end mb-2">
                        <div>
                          <p className="code-font text-2xl text-white font-bold mb-1">
                            {stats.winRate}%
                          </p>
                          <div className="flex items-center gap-2">
                            <span className="code-font text-sm text-emerald-400">
                              {stats.victories}W
                            </span>
                            <span className="code-font text-sm text-red-400">
                              {stats.defeats}L
                            </span>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="code-font text-2xl text-white font-bold mb-1">
                            {stats.bestStreak}
                          </p>
                          <span className="text-slate-400 text-xs">
                            Current: {stats.currentStreak}
                          </span>
                        </div>
                      </div>
                      {/* Progress Bar */}
                      <div className="w-full bg-slate-700/50 rounded-full h-2 overflow-hidden mt-2">
                        <div
                          className="bg-linear-to-r from-emerald-500 to-emerald-400 h-full rounded-full transition-all duration-500"
                          style={{ width: `${stats.winRate}%` }}
                        ></div>
                      </div>
                    </div>
                  </div>
                </>
              )}
            </div>

            {/* Rating Graph */}
            <div className="mb-8">
              <RatingGraph userId={user._id} />
            </div>

            {/* Activity Heatmap */}
            <div className="mb-8">
              <Heatmap userId={user._id} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
