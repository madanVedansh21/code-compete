import React from "react";
import { Link, useLocation } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import {
  Code2,
  Trophy,
  BookOpen,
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
    { icon: Code2, label: "1v1 Duel", path: "/duel" },
    { icon: Trophy, label: "Compete", path: "/compete" },
    { icon: BookOpen, label: "Learn", path: "/learn" },
    { icon: History, label: "History", path: "/history" },
    { icon: Users, label: "Community", path: "/community" },
  ];

  return (
    <aside className="fixed left-0 top-0 h-screen w-56 bg-[#2a2a2e] border-r border-slate-700/50">
      <div className="h-full flex flex-col">
        <div className="px-5 py-6">
          <Link to="/" className="flex items-start gap-2">
            <div className="w-9 h-9 bg-emerald-500 rounded flex items-center justify-center">
              <Code2 className="w-5 h-5" strokeWidth={2.5} />
            </div>
            <p className="pixel-font text-[10px] text-slate-50 leading-tight">
              Code
              <br />
              Compete
              <br />
              Learn
            </p>
          </Link>
        </div>

        <nav className="flex-1 px-3">
          {navItems.map(({ icon: Icon, label, path }) => (
            <Link
              key={path}
              to={path}
              className={`flex items-center gap-3 px-3 py-2.5 mb-1 rounded text-[15px] ${
                location.pathname === path
                  ? "bg-slate-700/60 text-white"
                  : "text-slate-300 hover:bg-slate-700/30"
              }`}
            >
              <Icon className="w-5 h-5" strokeWidth={2} />
              <span className="pixel-font text-sm font-medium">{label}</span>
            </Link>
          ))}
        </nav>

        <div className="border-t border-slate-700/50 p-3">
          <button className="w-full flex items-center gap-2 px-3 py-2 mb-3 rounded text-slate-300 hover:bg-slate-700/30">
            <Search className="w-5 h-5" strokeWidth={2} />
            <span className="pixel-font text-sm">Search</span>
          </button>

          <div className="flex items-center gap-2">
            <Link
              to="/profile"
              className="flex items-center gap-2 px-2 py-1.5 rounded hover:bg-slate-700/30 flex-1 min-w-0"
            >
              <div className="w-7 h-7 bg-slate-600 rounded-full flex items-center justify-center shrink-0">
                <User className="w-4 h-4 text-slate-300" strokeWidth={2} />
              </div>
              <span className="pixel-font text-xs truncate">
                {user?.username || "Guest"}
              </span>
            </Link>

            <button className="p-1.5 hover:bg-slate-700/30 rounded relative">
              <Bell className="w-4.25 h-4.25 text-slate-400" strokeWidth={2} />
              <span className="absolute top-0.5 right-0.5 w-1.5 h-1.5 bg-red-500 rounded-full"></span>
            </button>
            <button className="p-1.5 hover:bg-slate-700/30 rounded">
              <Settings
                className="w-4.25 h-4.25 text-slate-400"
                strokeWidth={2}
              />
            </button>
          </div>
        </div>
      </div>
    </aside>
  );
}
  