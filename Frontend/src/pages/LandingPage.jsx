import React from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import Navbar from "../components/Navbar";

const LandingPage = () => {
  const { user } = useAuth();

  return (
    <div className="w-full h-screen">
      <Navbar />
      <div className="flex items-center justify-center h-full bg-gradient-dark-green">
        <div className="text-center">
          <h1 className="pixel-font text-6xl text-white mb-4">
            Welcome to Code Compete
          </h1>
          <p className="text-slate-300 text-xl font-mono mb-8">
            The ultimate coding battle arena
          </p>

          {user ? (
            <div className="flex flex-col items-center gap-4">
              <p className="text-emerald-400 text-lg font-bold">
                Logged in as {user.fullName || "User"}
              </p>
              <Link
                to="/home"
                className="inline-block px-8 py-3 bg-emerald-500 hover:bg-emerald-600 text-white font-bold rounded-lg transition-colors duration-200"
              >
                Go to Dashboard
              </Link>
            </div>
          ) : (
            <Link
              to="/auth"
              className="inline-block px-8 py-3 bg-emerald-500 hover:bg-emerald-600 text-white font-bold rounded-lg transition-colors duration-200"
            >
              Login to Code Compete
            </Link>
          )}
        </div>
      </div>
    </div>
  );
};

export default LandingPage;
