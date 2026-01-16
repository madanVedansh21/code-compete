import React from "react";
import Navbar from "../components/Navbar";
import Sidebar from "../components/home-page/Sidebar";
import TopBar from "../components/home-page/TopBarUserP";

const LandingPage = () => {
  return (
    <div className="w-full h-screen">
      <Sidebar />
      <div className="ml-56 flex flex-col h-screen">
        <TopBar />
        <div className="flex-1 bg-[#1e1e20] p-6 overflow-y-auto">
          {/* Main content goes here */}
        </div>
      </div>
    </div>
  );
};

export default LandingPage;
