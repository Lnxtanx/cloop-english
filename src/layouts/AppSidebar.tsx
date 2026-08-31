import React from "react";
import { Link, useLocation } from "react-router-dom";
import { 
  Home, 
  BookOpen, 
  MessageCircle, 
  BarChart3, 
  BookMarked, 
  User, 
  LogOut,
  Mic
} from "lucide-react";
import { logoutUser, getCurrentUser } from "@/lib/api/auth";

export const AppSidebar: React.FC = () => {
  const location = useLocation();
  const user = getCurrentUser();

  const navItems = [
    { title: "Home", url: "/dashboard", icon: Home },
    { title: "Chat with AI Tutor", url: "/modules", icon: MessageCircle },
    { title: "Speak with AI Tutor", url: "/assessment", icon: Mic },
    { title: "Fluency Dashboard", url: "/statistics", icon: BarChart3 },
    { title: "Vocabulary Vault", url: "/vocabulary", icon: BookMarked },
    { title: "Profile", url: "/profile", icon: User },
  ];

  return (
    <aside className="w-64 bg-white border-r border-gray-200 flex flex-col h-screen fixed left-0 top-0 z-30 shadow-sm">
      {/* Header with Cloop logo */}
      <div className="h-14 flex items-center justify-between px-4 border-b border-zinc-800 bg-gradient-to-r from-black via-zinc-900 to-zinc-950 shrink-0">
        <Link to="/dashboard" className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-purple-600 flex items-center justify-center text-white font-bold text-base shadow-sm shrink-0">
            C.
          </div>
          <div className="flex items-baseline gap-1">
            <span className="text-lg font-bold text-white tracking-tight">Cloop</span>
            <span className="text-[10px] font-bold text-purple-300 bg-purple-900/60 px-1.5 py-0.2 rounded uppercase">
              English
            </span>
          </div>
        </Link>
      </div>

      {/* Navigation Menu */}
      <nav className="flex-1 px-2 py-3 space-y-1 overflow-y-auto">
        {navItems.map((item) => {
          const isActive =
            location.pathname === item.url ||
            (item.url !== "/dashboard" && location.pathname.startsWith(item.url)) ||
            (item.url === "/modules" && (location.pathname.startsWith("/subjects") || location.pathname.startsWith("/tutor-chat") || location.pathname.startsWith("/chapters")));
          const Icon = item.icon;
          return (
            <Link
              key={item.title}
              to={item.url}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-semibold transition-all ${
                isActive
                  ? "bg-zinc-100 text-black border-l-4 border-black"
                  : "text-gray-700 hover:bg-zinc-100 hover:text-black"
              }`}
            >
              <Icon className={`w-5 h-5 shrink-0 ${isActive ? "text-black" : "text-gray-500"}`} />
              <span>{item.title}</span>
            </Link>
          );
        })}
      </nav>

      {/* User Footer */}
      <div className="p-3 border-t border-gray-100 bg-white">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5 overflow-hidden">
            <div className="w-8 h-8 rounded-full bg-purple-100 text-purple-700 font-bold text-xs flex items-center justify-center shrink-0 border border-purple-200">
              {user?.name ? user.name.charAt(0).toUpperCase() : "E"}
            </div>
            <div className="truncate">
              <span className="block text-xs font-bold text-gray-900 truncate">{user?.name || "English Learner"}</span>
              <span className="block text-[10px] text-gray-500 truncate">{user?.email || "learner@cloopapp.com"}</span>
            </div>
          </div>

          <button
            onClick={() => logoutUser()}
            className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
            title="Log Out"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>
    </aside>
  );
};

export default AppSidebar;
