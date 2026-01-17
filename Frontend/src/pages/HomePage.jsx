import React from "react";
import { useAuth } from "../context/AuthContext";
import { Navigate } from "react-router-dom";
import Sidebar from "../components/home-page/Sidebar";
import TopBar from "../components/home-page/TopBarUserP";
import Main1v1 from "../components/home-page/Main1v1";
import GetFriends from "../components/home-page/GetFriends";
import DuelFriend from "../components/home-page/duel-Friend";
import MatchesHistory from "../components/home-page/Matches-his";
import SearchBar from "../components/home-page/search-bar";

const HomePage = () => {
  return (
    <div className="w-full h-screen">
      <Sidebar />
      <div className="ml-56 flex flex-col h-screen">
        <TopBar />
        <div className="flex-1 bg-[#1e1e20] p-6 overflow-y-auto">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Left Column - Takes 2 columns */}
            <div className="lg:col-span-2 space-y-6">
              <Main1v1 />
              <MatchesHistory />
            </div>

            {/* Right Column - Takes 1 column */}
            <div className="lg:col-span-1 space-y-6">
              <GetFriends />
              <DuelFriend />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default HomePage;
