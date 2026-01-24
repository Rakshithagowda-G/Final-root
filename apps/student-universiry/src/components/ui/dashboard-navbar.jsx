import React, { useState } from "react";
import { Search, MessageCircle, LogOut } from "lucide-react";
import { useLocation } from "react-router-dom";
import { cn } from "@/lib/utils";
import { ChatBox } from "./chat-box";
import { useDarkMode } from "../../contexts/DarkModeContext";
import { logout as apiLogout } from "@/lib/api";

export const DashboardNavbar = ({ onProfileClick }) => {
  const location = useLocation();
  const { darkMode } = useDarkMode();
  const [isChatOpen, setIsChatOpen] = useState(false);

  const handleLogout = async () => {
    try {
      if (window.confirm("Are you sure you want to logout?")) {
        await apiLogout();
        window.location.href = "http://localhost:3000";
      }
    } catch (error) {
      console.error("Logout failed:", error);
    }
  };

  let pageTitle = "Dashboard";
  if (location.pathname === "/courses") {
    pageTitle = "Courses";
  } else if (location.pathname === "/attendance") {
    pageTitle = "Attendance";
  } else if (location.pathname === "/events") {
    pageTitle = "Events";
  } else if (location.pathname === "/courses-detail") {
    pageTitle = "Course Details";
  } else if (location.pathname === "/assignments") {
    pageTitle = "Assignment";
  } else if (location.pathname === "/elibrary") {
    pageTitle = "E-Library";
  } else if (location.pathname === "/results") {
    pageTitle = "Results";
  } else if (location.pathname === "/profile") {
    pageTitle = "Profile";
  }

  return (
    <>
      <nav className={`h-[70px] w-full border-b flex items-center justify-between px-4 md:px-6 flex-shrink-0 min-w-0 transition-colors duration-200
        ${darkMode ? '!bg-[#141E5A] border-white/10' : '!bg-[#141E5A] md:!bg-white border-white/10 md:border-gray-200'}
      `}>
        {/* Left side - Page title */}
        <div className="flex items-center min-w-0 flex-shrink">
          <h1 className={`text-lg font-semibold truncate ${darkMode ? 'text-white' : 'text-white md:text-gray-800'}`}>
            {pageTitle}
          </h1>
        </div>

        {/* Right side - Logout Icon */}
        <div className="flex items-center gap-2 md:gap-4 min-w-0 flex-shrink-0">
          {/* Logout icon */}
          <div className="relative flex-shrink-0">
            <button
              onClick={handleLogout}
              className={cn(
                "relative w-9 h-9 md:w-10 md:h-10 rounded-full",
                "flex items-center justify-center",
                "transition-colors duration-200",
                darkMode ? "bg-red-500/20 hover:bg-red-500/30 text-red-500" : "bg-red-50 md:bg-red-500/10 hover:bg-red-100 md:hover:bg-red-500/20 text-red-600"
              )}
              title="Logout"
            >
              <LogOut className="h-4 w-4 md:h-5 md:w-5" />
            </button>
          </div>
        </div>
      </nav>
    </>
  );
};






