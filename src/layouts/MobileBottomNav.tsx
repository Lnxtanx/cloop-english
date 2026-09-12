import React from "react";
import { Link, useLocation } from "react-router-dom";
import { Home, Mic, MessageCircle, BarChart3, User } from "lucide-react";

export const MobileBottomNav: React.FC = () => {
  const location = useLocation();

  const navItems = [
    {
      title: "Home",
      url: "/dashboard",
      icon: Home,
      isActive: location.pathname === "/dashboard",
    },
    {
      title: "Spoken",
      url: "/assessment",
      icon: Mic,
      isActive:
        location.pathname.startsWith("/assessment") ||
        location.pathname.startsWith("/practice"),
    },
    {
      title: "Written",
      url: "/modules",
      icon: MessageCircle,
      isActive:
        location.pathname.startsWith("/modules") ||
        location.pathname.startsWith("/subjects") ||
        location.pathname.startsWith("/chapters") ||
        location.pathname.startsWith("/tutor-chat"),
    },
    {
      title: "Dashboard",
      url: "/fluency-dashboard",
      icon: BarChart3,
      isActive:
        location.pathname === "/fluency-dashboard" ||
        location.pathname === "/mistakes",
    },
    {
      title: "Profile",
      url: "/profile",
      icon: User,
      isActive: location.pathname.startsWith("/profile"),
    },
  ];

  return (
    <nav
      aria-label="Mobile Navigation"
      className="fixed bottom-0 left-0 right-0 z-40 bg-[#0a110e]/95 backdrop-blur-lg [-webkit-backdrop-filter:blur(16px)] border-t border-[#18261e] md:hidden px-1.5 py-1.5 flex items-center justify-around shadow-[0_-4px_20px_rgba(0,0,0,0.5)] select-none [-webkit-tap-highlight-color:transparent]"
      style={{ paddingBottom: "max(0.375rem, env(safe-area-inset-bottom))" }}
    >
      {navItems.map((item) => {
        const Icon = item.icon;
        return (
          <Link
            key={item.title}
            to={item.url}
            className={`flex flex-col items-center justify-center min-w-[56px] py-1 px-2 rounded-xl transition-all ${
              item.isActive
                ? "text-[#34d399] font-bold"
                : "text-[#768a7f] hover:text-white font-medium"
            }`}
          >
            <div className="relative">
              <Icon
                className={`w-5 h-5 transition-transform ${
                  item.isActive ? "scale-110 stroke-[2.5]" : "stroke-[1.8]"
                }`}
              />
              {item.isActive && (
                <span className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-1 h-1 bg-[#34d399] rounded-full shadow-[0_0_6px_#34d399]" />
              )}
            </div>
            <span className="text-[10px] mt-1 tracking-tight leading-none">
              {item.title}
            </span>
          </Link>
        );
      })}
    </nav>
  );
};

export default MobileBottomNav;
