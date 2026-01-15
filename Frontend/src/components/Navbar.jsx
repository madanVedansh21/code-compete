import React, { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";

const Navbar = () => {
  const location = useLocation();
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const navLinks = [
    { to: "/", label: "Home", isHome: true },
    { to: "/dashboard", label: "Dashboard" },
    { to: "/history", label: "History" },
  ];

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
          <Link to="/" className="flex items-center gap-2 group">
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
