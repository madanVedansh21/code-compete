import React, { useEffect, useState, useRef } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { User, LogOut, ChevronDown, Menu, X } from "lucide-react";


const Navbar = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const [scrolled, setScrolled] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { user, setUser } = useAuth();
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

  const handleLogout = () => {
    localStorage.removeItem("token");
    setUser(null);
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
    window.location.href = `${import.meta.env.VITE_BACKEND_URL}/auth/google`;
  };

  return (
    <nav className="fixed left-0 right-0 top-4 z-50 transition-all duration-300 pointer-events-none">
      <div className="w-[min(1200px,calc(100%-2rem))] mx-auto pointer-events-auto">
        <div
          className={`rounded-2xl px-4 sm:px-6 lg:px-8 py-2 transition-colors duration-300 flex items-center justify-between ${
            scrolled
              ? "bg-white/90 backdrop-blur border border-gray-200 shadow-lg"
              : "bg-white/85 backdrop-blur-sm border border-transparent"
          }`}
        >
          <Link
            to={user ? "/dashboard" : "/"}
            className="flex items-center gap-2 group"
          >
            <div>
              <span className="block text-lg font-extrabold text-gray-900 leading-none">
                CodeCompete
              </span>
              <span className="block text-sm font-extrabold text-[#084422] -mt-0.7">
                Compete • Code • Conquer
              </span>
            </div>
          </Link>
          <div className="hidden md:flex items-center gap-3">
            {navLinks.map(({ to, label, isHome }) => (
              <NavLink
                key={to}
                to={to}
                active={location.pathname === to}
                isHome={isHome}
              >
                {label}
              </NavLink>
            ))}
            {user ? (
              <div className="relative" ref={dropdownRef}>
                <button
                  onClick={() => setDropdownOpen(!dropdownOpen)}
                  className="flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-gray-100 transition-colors"
                >
                  <img
                    src={user.avatarUrl}
                    alt="avatar"
                    className="w-8 h-8 rounded-full border-2 border-gray-200"
                  />
                  <span className="text-sm font-medium text-gray-700">
                    {user.fullName?.split(" ")[0] || "User"}
                  </span>
                  <ChevronDown
                    className={`w-4 h-4 text-gray-500 transition-transform ${
                      dropdownOpen ? "rotate-180" : ""
                    }`}
                  />
                </button>

                {/* Dropdown Menu */}
                {dropdownOpen && (
                  <div className="absolute right-0 mt-2 w-56 bg-white rounded-xl shadow-lg border border-gray-200 py-2 z-50">
                    <div className="px-4 py-3 border-b border-gray-100">
                      <p className="text-sm font-semibold text-gray-900">
                        {user.fullName}
                      </p>
                      <p className="text-xs text-gray-500 truncate">
                        {user.email}
                      </p>
                    </div>
                    <button
                      onClick={handleProfileClick}
                      className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50 transition-colors"
                    >
                      <User className="w-4 h-4" />
                      <span>View Profile</span>
                    </button>
                    <button
                      onClick={handleLogout}
                      className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-red-600 hover:bg-red-50 transition-colors"
                    >
                      <LogOut className="w-4 h-4" />
                      <span>Logout</span>
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <button
                onClick={handleLogin}
                className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition"
              >
                Login with Google
              </button>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
};

const NavLink = ({ to, active, children, isHome = false }) => {
  const base =
    "px-4 py-2 rounded-lg font-medium transition-all duration-300 relative overflow-hidden before:absolute before:inset-0 before:-translate-x-full before:bg-gradient-to-r before:from-transparent before:via-white/30 before:to-transparent hover:before:translate-x-full before:transition-transform before:duration-700";
  const activeClass = isHome
    ? "bg-[#ff9c3f]/70 text-primary-700"
    : "bg-primary-50 text-primary-700";
  const inactiveClass = "text-gray-800 hover:bg-gray-100 hover:text-gray-900";
  return (
    <Link to={to} className={`${base} ${active ? activeClass : inactiveClass}`}>
      {children}
    </Link>
  );
};

export default Navbar;
