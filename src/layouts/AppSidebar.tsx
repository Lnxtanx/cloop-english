import React from "react";
import { Link, useLocation } from "react-router-dom";
import { 
  Home, 
  MessageCircle, 
  BarChart3, 
  User, 
  LogOut,
  Mic,
  X,
  Wallet
} from "lucide-react";
import { logoutUser, getCurrentUser } from "@/lib/api/auth";

interface AppSidebarProps {
  isOpen?: boolean;
  onClose?: () => void;
}

export const AppSidebar: React.FC<AppSidebarProps> = ({ isOpen = false, onClose }) => {
  const location = useLocation();
  const user = getCurrentUser();

  const navItems = [
    { title: "Home", url: "/dashboard", icon: Home },
    { title: "Practice Spoken English", url: "/assessment", icon: Mic },
    { title: "Practice Written English", url: "/modules", icon: MessageCircle },
    { title: "Dashboard", url: "/fluency-dashboard", icon: BarChart3 },
    { title: "Billing", url: "/billing", icon: Wallet },
    { title: "Profile", url: "/profile", icon: User },
  ];

  const renderNavLinks = (isMobile = false) => (
    <nav className="flex-1 px-2.5 py-4 space-y-1.5 overflow-y-auto">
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
            onClick={() => {
              if (isMobile && onClose) onClose();
            }}
            className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-semibold transition-all ${
              isActive
                ? "bg-[#13221b] text-white border-l-4 border-[#34d399] shadow-xs"
                : "text-white/80 hover:bg-[#111c16] hover:text-white"
            }`}
          >
            <Icon className={`w-5 h-5 shrink-0 ${isActive ? "text-[#34d399]" : "text-white/60"}`} />
            <span className="truncate">{item.title}</span>
          </Link>
        );
      })}
    </nav>
  );

  const renderFooter = () => (
    <div className="p-3 border-t border-[#18261e] bg-[#0c1410] shrink-0 space-y-2.5">
      <div className="flex items-center gap-2.5 overflow-hidden px-1">
        <div className="w-8 h-8 rounded-full bg-[#16271e] text-[#34d399] font-extrabold text-xs flex items-center justify-center shrink-0 border border-[#233d2f]">
          {user?.name ? user.name.charAt(0).toUpperCase() : "V"}
        </div>
        <div className="truncate flex-1 min-w-0">
          <span className="block text-xs font-bold text-white truncate">{user?.name || "vivek"}</span>
          <span className="block text-[10px] text-white/70 truncate">{user?.email || "learner@cloopapp.com"}</span>
        </div>
      </div>

      <button
        type="button"
        onClick={() => logoutUser()}
        className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-xl text-xs sm:text-sm font-bold text-rose-400 hover:text-white bg-rose-950/30 hover:bg-rose-600/90 border border-rose-900/40 hover:border-rose-500 transition-all cursor-pointer shadow-xs active:scale-[0.98]"
        title="Log Out of your account"
      >
        <LogOut className="w-4 h-4 shrink-0" />
        <span className="tracking-wide">Log Out</span>
      </button>
    </div>
  );

  return (
    <>
      {/* ── Desktop Permanent Sidebar (hidden on mobile) ── */}
      <aside className="hidden md:flex w-64 bg-[#0a110e] border-r border-[#18261e] flex-col h-screen fixed left-0 top-0 z-30 shadow-lg">
        {/* Header with Cloop logo */}
        <div className="h-14 flex items-center justify-between px-4 border-b border-[#18261e] bg-[#070c09] shrink-0">
          <Link to="/dashboard" className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-emerald-600 flex items-center justify-center text-white font-extrabold text-base shadow-sm shrink-0">
              C.
            </div>
            <div className="flex items-baseline gap-1.5">
              <span className="text-lg font-extrabold text-white tracking-tight">Cloop</span>
              <span className="text-[10px] font-extrabold text-emerald-300 bg-emerald-950/80 border border-emerald-800/60 px-1.5 py-0.5 rounded uppercase tracking-wider">
                English
              </span>
            </div>
          </Link>
        </div>

        {/* Navigation Menu */}
        {renderNavLinks(false)}

        {/* User Footer */}
        {renderFooter()}
      </aside>

      {/* ── Mobile Slide-over Drawer + Backdrop (only on mobile when open) ── */}
      {isOpen && (
        <div className="fixed inset-0 z-50 md:hidden flex">
          {/* Backdrop overlay */}
          <div 
            className="fixed inset-0 bg-black/75 backdrop-blur-xs transition-opacity"
            onClick={onClose}
          />

          {/* Slide-out Drawer Panel */}
          <aside className="relative w-72 max-w-[85vw] bg-[#0a110e] border-r border-[#18261e] flex flex-col h-full z-10 shadow-2xl animate-in slide-in-from-left duration-200">
            {/* Header with Cloop logo and Close button */}
            <div className="h-14 flex items-center justify-between px-4 border-b border-[#18261e] bg-[#070c09] shrink-0">
              <Link to="/dashboard" onClick={onClose} className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-emerald-600 flex items-center justify-center text-white font-extrabold text-base shadow-sm shrink-0">
                  C.
                </div>
                <div className="flex items-baseline gap-1.5">
                  <span className="text-lg font-extrabold text-white tracking-tight">Cloop</span>
                  <span className="text-[10px] font-extrabold text-emerald-300 bg-emerald-950/80 border border-emerald-800/60 px-1.5 py-0.5 rounded uppercase tracking-wider">
                    English
                  </span>
                </div>
              </Link>

              <button
                onClick={onClose}
                className="w-8 h-8 rounded-lg flex items-center justify-center text-[#8ea096] hover:text-white hover:bg-[#16271e] transition cursor-pointer"
                title="Close Menu"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Navigation Menu */}
            {renderNavLinks(true)}

            {/* User Footer */}
            {renderFooter()}
          </aside>
        </div>
      )}
    </>
  );
};

export default AppSidebar;
