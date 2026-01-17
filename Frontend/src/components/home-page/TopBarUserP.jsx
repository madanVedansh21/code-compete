import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import Streak from "./Streak";
import SearchBar from "./search-bar";

export default function TopBarUserP() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const userProfileImgUrl = user?.avatarUrl || "/default-profile.png";
  const userName = user?.username || "Guest User";
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);

  const handleProfileClick = () => {
    // Toggle dropdown or navigate to profile
    setIsDropdownOpen(!isDropdownOpen);
    // Uncomment when profile page is ready:
    // navigate('/profile');
  };

  return (
    <div className="flex items-center justify-between gap-4 px-4 py-3 bg-[#2a2a2e] border-b border-slate-700/50">
      <div className="flex items-center gap-3">
        <button
          onClick={handleProfileClick}
          className="flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-slate-700/30 transition-colors group"
        >
          {/* Profile Image */}
          <div className="w-9 h-9 rounded-full overflow-hidden bg-slate-600 flex items-center justify-center shrink-0 ring-2 ring-slate-700 group-hover:ring-slate-500 transition-all">
            <img
              src={userProfileImgUrl}
              alt={userName}
              className="w-full h-full object-cover"
              onError={(e) => {
                e.target.src = "/default-profile.png";
              }}
            />
          </div>

          {/* Username and Flag */}
          <div className="flex items-center gap-2">
            <span className="pixel-font text-sm text-slate-200 group-hover:text-white transition-colors">
              {userName}
            </span>
          </div>
        </button>
      </div>

      {/* Search Bar - Centered with flex-1 */}
      <SearchBar />

      {/* Streak Display - Right side */}
      <Streak />
    </div>
  );
}
