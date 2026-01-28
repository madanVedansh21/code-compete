import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import Streak from "./Streak";
import SearchBar from "./search-bar";
import LogoutButton from "./LogoutButton";

export default function TopBarUserP() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const userProfileImgUrl = user?.avatarUrl || "/default-profile.png";
  const userName = user?.fullName || "Guest User";
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);

  const handleProfileClick = () => {
    // Navigate to profile page
    navigate("/profile");
  };

  return (
    <div className="flex items-center justify-between gap-6 px-6 py-4 bg-[#09090b] border-b border-slate-800 sticky top-0 z-40 backdrop-blur-md bg-opacity-90">

      {/* Search Bar - Expanded */}
      <div className="flex-1 max-w-2xl">
        <SearchBar />
      </div>

      {/* Right side - Streak and Actions */}
      <div className="flex items-center gap-4">
        <Streak />
        <div className="h-6 w-px bg-slate-800"></div>
        <LogoutButton />
      </div>
    </div>
  );
}
