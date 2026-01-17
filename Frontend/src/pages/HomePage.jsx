import React from "react";
import { useAuth } from "../context/AuthContext";
import { Navigate } from "react-router-dom";
import Sidebar from "../components/home-page/Sidebar";
import TopBar from "../components/home-page/TopBarUserP";
import Main1v1 from "../components/home-page/Main1v1";
import GetFriends from "../components/home-page/GetFriends";

const HomePage = () => {
  return (
    <div className="w-full h-screen">
      <Sidebar />
      <div className="ml-56 flex flex-col h-screen">
        <TopBar />
        <div className="flex-1 bg-[#1e1e20] p-6 overflow-y-auto">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 h-full">
            {/* Main 1v1 Section - Takes 2 columns */}
            <div className="lg:col-span-2">
              <Main1v1 />
            </div>

            {/* Friends List Section - Takes 1 column */}
            <div className="lg:col-span-1">
              <GetFriends />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default HomePage;
