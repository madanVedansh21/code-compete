import React from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { LogOut } from "lucide-react";

export default function LogoutButton() {
  const navigate = useNavigate();
  const { logout } = useAuth();

  const handleLogout = async () => {
    await logout();
    localStorage.clear();
    navigate("/");
  };

  return (
    <button
      onClick={handleLogout}
      className="w-full flex items-center gap-2 px-3 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg transition-colors pixel-font text-sm font-medium justify-center"
      title="Logout"
    >
      <LogOut className="w-4 h-4" strokeWidth={2} />
      <span>Logout</span>
    </button>
  );
}
