import React, { useEffect, useState, useRef } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { User, LogOut, ChevronDown, Menu, X } from "lucide-react";


const Navbar = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const [scrolled, setScrolled] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const { user, logout } = useAuth();
  const dropdownRef = useRef(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setDropdownOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleLogout = async () => {
    await logout();
    setDropdownOpen(false);
    navigate("/");
  };

  const handleProfileClick = () => {
    setDropdownOpen(false);
    navigate("/profile");
  };

  const navLinks = [
    ...(user ? [{ to: "/dashboard", label: "Dashboard" }] : []),
  ];

  const handleLogin = () => {
    navigate("/login");
  };

  const handleSignup = () => {
    navigate("/signup");
  };

  return (
    <nav className="fixed left-0 right-0 top-0 z-50 transition-all duration-300 pointer-events-none sticky top-0">
      <div className={`w-full transition-all duration-300 border-b ${scrolled
        ? "bg-[#09090b]/80 backdrop-blur-md border-slate-800"
        : "bg-transparent border-transparent"
        } pointer-events-auto`}>
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <Link
            to={user ? "/dashboard" : "/"}
            className="flex items-center gap-2 group"
          >
            <div className="flex items-center gap-3">
              <div className="w-5 h-5 bg-emerald-500 rounded-sm"></div>
              <span className="font-mono font-bold tracking-tight text-xl text-slate-100">
                CodeCompete_
              </span>
            </div>
          </Link>
          <div className="flex items-center gap-6">
            {navLinks.map(({ to, label, isHome }) => (
              <NavLink
                key={to}
                to={to}
                active={location.pathname === to}
              >
                {label}
              </NavLink>
            ))}
            {user ? (
              <div className="relative" ref={dropdownRef}>
                <button
                  onClick={() => setDropdownOpen(!dropdownOpen)}
                  className="flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-slate-800/50 transition-colors border border-transparent hover:border-slate-700"
                >
                  <img
                    src={user.avatarUrl || "/default-profile.png"}
                    alt="avatar"
                    className="w-8 h-8 rounded-full border border-slate-600 object-cover"
                  />
                  <span className="text-sm font-medium text-slate-300 hidden sm:block">
                    {user.fullName?.split(" ")[0] || "User"}
                  </span>
                  <ChevronDown
                    className={`w-4 h-4 text-slate-500 transition-transform ${dropdownOpen ? "rotate-180" : ""
                      }`}
                  />
                </button>

                {/* Dropdown Menu */}
                {dropdownOpen && (
                  <div className="absolute right-0 mt-2 w-56 bg-[#0c0c0e] rounded-xl shadow-xl border border-slate-800 py-2 z-50 overflow-hidden">
                    <div className="px-4 py-3 border-b border-slate-800/50 bg-slate-900/20">
                      <p className="text-sm font-semibold text-slate-200">
                        {user.fullName}
                      </p>
                      <p className="text-xs text-slate-500 truncate mt-0.5">
                        {user.email}
                      </p>
                    </div>
                    <button
                      onClick={handleProfileClick}
                      className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-slate-300 hover:bg-emerald-500/10 hover:text-emerald-400 transition-colors"
                    >
                      <User className="w-4 h-4" />
                      <span>View Profile</span>
                    </button>
                    <button
                      onClick={handleLogout}
                      className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-red-400 hover:bg-red-500/10 hover:text-red-300 transition-colors"
                    >
                      <LogOut className="w-4 h-4" />
                      <span>Logout</span>
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <div className="flex items-center gap-3">
                <button
                  onClick={handleLogin}
                  className="px-4 py-2 border border-slate-700 hover:border-emerald-500 text-slate-200 text-sm font-medium rounded transition-colors"
                >
                  Login
                </button>
                <button
                  onClick={handleSignup}
                  className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-medium rounded transition-colors"
                >
                  Sign Up
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
};

const NavLink = ({ to, active, children }) => {
  return (
    <Link
      to={to}
      className={`text-sm font-medium transition-colors duration-200 ${active ? "text-emerald-400" : "text-slate-400 hover:text-emerald-500"
        }`}
    >
      {children}
    </Link>
  );
};

export default Navbar;
