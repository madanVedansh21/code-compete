import React from "react";
import { useAuth } from "../context/AuthContext";
import { Navigate } from "react-router-dom";
import Sidebar from "../components/home-page/Sidebar";
import TopBar from "../components/home-page/TopBarUserP";
import Main1v1 from "../components/home-page/Main1v1";
import OnlineFriends from "../components/home-page/OnlineFriends";
import MiniLeaderboard from "../components/home-page/MiniLeaderboard";
import MatchesHistory from "../components/home-page/Matches-his";

const HomePage = () => {
  return (
    <div className="w-full h-screen">
      <Sidebar />
      <div className="ml-56 flex flex-col h-screen">
        <TopBar />
        <div className="flex-1 bg-[#1e1e20] p-6 overflow-y-auto">
          <div className="max-w-400 mx-auto space-y-6">
            {/* Top Row - 2 Columns */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Left Column */}
              <div className="space-y-6">
                <Main1v1 />
                <MatchesHistory />
              </div>

              {/* Right Column */}
              <div className="space-y-6">
                <OnlineFriends />
                <MiniLeaderboard />
              </div>
            </div>

            {/* Bottom Row - Full Width */}
            <div className="w-full"></div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default HomePage;
