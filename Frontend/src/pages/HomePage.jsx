import React from "react";
import { useAuth } from "../context/AuthContext";
import { Navigate } from "react-router-dom";
import Sidebar from "../components/home-page/Sidebar";
import TopBar from "../components/home-page/TopBarUserP";
import Main1v1 from "../components/home-page/Main1v1";

const HomePage = () => {
  return (
    <div className="w-full h-screen">
      <Sidebar />
      <div className="ml-56 flex flex-col h-screen">
        <TopBar />
        <div className="flex-1 bg-[#1e1e20] p-6 overflow-y-auto">
          <Main1v1 />
        </div>
      </div>
    </div>
  );
};

export default HomePage;
