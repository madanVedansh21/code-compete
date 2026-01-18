import React from "react";
import Navbar from "../components/Navbar";

const LandingPage = () => {
  return (
    <div className="w-full h-screen">
      <Navbar />
      <div className="flex items-center justify-center h-full bg-gradient-dark-green">
        <div className="text-center">
          <h1 className="pixel-font text-6xl text-white mb-4">
            Welcome to Code Compete
          </h1>
          <p className="text-slate-300 text-xl font-mono">
            The ultimate coding battle arena
          </p>
        </div>
      </div>
    </div>
  );
};

export default LandingPage;
