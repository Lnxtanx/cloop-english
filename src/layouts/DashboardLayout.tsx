import React, { useState, useEffect } from "react";
import { AppSidebar } from "./AppSidebar";
import { ChevronLeft, Bell } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { getCurrentUser } from "@/lib/api/auth";

interface DashboardLayoutProps {
  children: React.ReactNode;
  title?: string;
  subtitle?: string;
  mainClassName?: string;
}

export const DashboardLayout: React.FC<DashboardLayoutProps> = ({ children, title, mainClassName }) => {
  const navigate = useNavigate();
  const user = getCurrentUser();
  const [userInitials, setUserInitials] = useState("VK");

  useEffect(() => {
    if (user?.name) {
      const parts = user.name.trim().split(/\s+/);
      if (parts.length >= 2) {
        setUserInitials((parts[0][0] + parts[1][0]).toUpperCase());
      } else {
        setUserInitials(user.name.slice(0, 2).toUpperCase());
      }
    }
  }, [user]);

  return (
    <div className="min-h-screen bg-[#F0F2F8] text-gray-900 flex font-['Inter',system-ui,sans-serif]">
      {/* Sidebar */}
      <AppSidebar />

      {/* Main Content Area */}
      <div className="flex-1 ml-64 flex flex-col min-w-0 h-screen overflow-hidden">
        {/* Top Header - Solid Black / Gradient Header */}
        <header className="h-12 sm:h-14 shrink-0 border-b border-zinc-800 bg-gradient-to-r from-black via-zinc-900 to-zinc-950 flex items-center justify-between px-4 sm:px-6 z-10 shadow-md">
          {/* Left: Back Arrow + Title */}
          <div className="flex items-center gap-2">
            <button
              onClick={() => navigate(-1)}
              className="w-8 h-8 hover:bg-white/10 rounded-lg flex items-center justify-center text-white transition cursor-pointer"
              title="Go Back"
            >
              <ChevronLeft className="w-5 h-5 text-white" />
            </button>
            <h1 className="text-sm sm:text-base font-bold text-white tracking-tight">
              {title || "Dashboard"}
            </h1>
          </div>

          {/* Right: Notifications + User Profile Circle */}
          <div className="flex items-center gap-3">
            <button
              onClick={() => navigate("/statistics")}
              className="relative w-8 h-8 sm:w-9 sm:h-9 hover:bg-white/10 rounded-lg flex items-center justify-center text-white transition cursor-pointer"
              title="Notifications"
            >
              <Bell className="w-4 h-4 sm:w-5 sm:h-5 text-white" />
              <span className="absolute top-1 right-1 min-w-[14px] h-3.5 px-1 flex items-center justify-center bg-red-500 text-white text-[9px] font-extrabold rounded-full border border-black">
                9+
              </span>
            </button>

            <button
              onClick={() => navigate("/profile")}
              className="w-8 h-8 sm:w-9 sm:h-9 rounded-full border-2 border-gray-400 bg-zinc-800 text-white font-bold text-xs flex items-center justify-center hover:opacity-90 transition cursor-pointer"
              title="Profile"
            >
              {userInitials}
            </button>
          </div>
        </header>

        {/* Dynamic Page Content */}
        <main className={mainClassName || "flex-1 p-6 md:p-8 overflow-y-auto"}>
          {children}
        </main>
      </div>
    </div>
  );
};
