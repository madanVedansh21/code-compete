import React from "react";
import { useAuth } from "../context/AuthContext";
import { Navigate } from "react-router-dom";
import Navbar from "../components/Navbar";
import Hero from "../components/AuroraMain";

const HomePage = () => {
  return (
    <div className="w-full h-screen">
      <Navbar />
      <Hero />
    </div>
  );
};

export default HomePage;
