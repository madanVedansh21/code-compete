import React from "react";
import { Link, useLocation } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import LogoutButton from "./LogoutButton";
import {
  Code2,
  Trophy,
  History,
  Users,
  Settings,
  Search,
  Bell,
  User,
} from "lucide-react";

export default function Sidebar() {
  const { user } = useAuth();
  const location = useLocation();

  const navItems = [
    { icon: Trophy, label: "Home", path: "/dashboard" },
    { icon: Trophy, label: "Leaderboard", path: "/leaderboard" },
    { icon: Users, label: "Friends", path: "/friends" },
    { icon: History, label: "History", path: "/history" },
  ];

  return (
    <aside className="fixed left-0 top-0 h-screen w-56 bg-[#0c0c0e] border-r border-slate-800">
      <div className="h-full flex flex-col">
        <div className="px-6 py-6">
          <Link to="/" className="flex items-center gap-2 group">
            <div className="w-5 h-5 bg-emerald-500 rounded-sm"></div>
            <div className="flex flex-col">
              <span className="font-mono font-bold text-lg text-slate-100 leading-none group-hover:text-emerald-400 transition-colors">
                CodeCompete
              </span>
            </div>
          </Link>
        </div>

        <nav className="flex-1 px-4 space-y-1">
          {navItems.map(({ icon: Icon, label, path }) => (
            <Link
              key={path}
              to={path}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 ${location.pathname === path
                ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20"
                : "text-slate-400 hover:bg-slate-800/50 hover:text-emerald-500 hover:border-transparent border border-transparent"
                }`}
            >
              <Icon className="w-4 h-4" strokeWidth={2} />
              <span className="font-sans">{label}</span>
            </Link>
          ))}
        </nav>

        <div className="border-t border-slate-800 p-4">
          <div className="flex items-center gap-3">
            <Link
              to="/profile"
              className="flex items-center gap-3 px-2 py-2 rounded-lg hover:bg-slate-800/50 flex-1 min-w-0 transition-colors group"
            >
              {user?.avatarUrl ? (
                <img
                  src={user.avatarUrl}
                  alt={user.fullName}
                  className="w-8 h-8 rounded-full object-cover border border-slate-700 group-hover:border-emerald-500/50 transition-colors"
                />
              ) : (
                <div className="w-8 h-8 rounded-full bg-slate-800 flex items-center justify-center text-slate-400 border border-slate-700 group-hover:border-emerald-500/50 transition-colors">
                  <User className="w-4 h-4" />
                </div>
              )}
              <div className="flex flex-col min-w-0">
                <span className="text-sm font-medium text-slate-300 truncate group-hover:text-emerald-400 transition-colors">
                  {user?.fullName || "Guest"}
                </span>
                <span className="text-xs text-slate-500 truncate">View Profile</span>
              </div>
            </Link>
          </div>
        </div>
      </div>
    </aside>
  );
}
