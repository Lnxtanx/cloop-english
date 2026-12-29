import React, { useState, useEffect } from "react";
import { AppSidebar } from "./AppSidebar";
import { MobileBottomNav } from "./MobileBottomNav";
import { ChevronLeft, Bell, Menu, Wallet } from "lucide-react";
import { useWallet } from "@/hooks/useWallet";
import { useNavigate, useLocation } from "react-router-dom";
import { getCurrentUser } from "@/lib/api/auth";
import { getUnreadCount, subscribeToNotifications } from "@/features/notifications/notifications-store";

interface DashboardLayoutProps {
  children: React.ReactNode;
  title?: string;
  subtitle?: string;
  mainClassName?: string;
  hideBottomNav?: boolean;
}

export const DashboardLayout: React.FC<DashboardLayoutProps> = ({ 
  children, 
  title, 
  mainClassName,
  hideBottomNav = false
}) => {
  const navigate = useNavigate();
  const location = useLocation();
  const user = getCurrentUser();
  const [userInitials, setUserInitials] = useState("VK");
  const [unreadCount, setUnreadCount] = useState<number>(() => getUnreadCount());
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);
  const { data: walletData } = useWallet(true);

  useEffect(() => {
    const handleUpdate = () => {
      setUnreadCount(getUnreadCount());
    };
    const unsubscribe = subscribeToNotifications(handleUpdate);
    return () => unsubscribe();
  }, []);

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

  // Determine if on top-level home tab
  const isRootDashboard = location.pathname === "/dashboard";

  return (
    <div className="min-h-screen min-h-[100dvh] bg-[#0e1612] text-slate-100 flex font-['Plus_Jakarta_Sans','Inter',system-ui,sans-serif]">
      {/* Sidebar (Desktop Permanent + Mobile Slide Drawer) */}
      <AppSidebar 
        isOpen={isMobileSidebarOpen} 
        onClose={() => setIsMobileSidebarOpen(false)} 
      />

      {/* Main Content Area - ml-0 on mobile, ml-64 on md desktop */}
      <div className="flex-1 ml-0 md:ml-64 flex flex-col min-w-0 h-screen h-[100dvh] overflow-hidden bg-[#0e1612] relative">
        {/* Top Header - Dark Translucent Header */}
        <header className="h-12 sm:h-14 shrink-0 border-b border-[#18261e] bg-[#0a110e]/90 backdrop-blur-md [-webkit-backdrop-filter:blur(12px)] flex items-center justify-between px-3.5 sm:px-6 z-10 shadow-sm">
          {/* Left: Mobile Menu / Back Arrow + Title */}
          <div className="flex items-center gap-2 min-w-0">
            {/* Mobile Hamburger toggle */}
            <button
              type="button"
              onClick={() => setIsMobileSidebarOpen(true)}
              className="md:hidden w-8 h-8 hover:bg-[#16271e] rounded-lg flex items-center justify-center text-white/80 hover:text-white transition cursor-pointer shrink-0 [-webkit-tap-highlight-color:transparent]"
              title="Open Navigation Menu"
            >
              <Menu className="w-5 h-5" />
            </button>

            {/* Back button (shown on desktop or on sub-pages) */}
            {!isRootDashboard && (
              <button
                type="button"
                onClick={() => navigate(-1)}
                className="w-8 h-8 hover:bg-[#16271e] rounded-lg flex items-center justify-center text-white/80 hover:text-white transition cursor-pointer shrink-0"
                title="Go Back"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
            )}

            {/* Title & Brand Mark */}
            <div className="flex items-center gap-2 min-w-0">
              {isRootDashboard && (
                <div className="md:hidden w-6 h-6 rounded-md bg-emerald-600 flex items-center justify-center text-white font-black text-xs shrink-0 shadow-xs">
                  C.
                </div>
              )}
              <h1 className="text-sm sm:text-base font-bold text-white tracking-tight truncate">
                {title || "Dashboard"}
              </h1>
            </div>
          </div>

          {/* Right: Wallet + Notifications + User Profile Circle */}
          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <button
              type="button"
              onClick={() => navigate("/billing")}
              className={`inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-full border text-xs font-extrabold transition cursor-pointer ${
                walletData?.wallet && !walletData.wallet.can_start_ai
                  ? "bg-amber-950/40 border-amber-600/60 text-amber-300 hover:bg-amber-900/40"
                  : "bg-[#16271e] border-[#233d2f] text-[#34d399] hover:border-[#34d399]"
              }`}
              title="Billing & Credits"
            >
              <Wallet className="w-3.5 h-3.5 shrink-0" />
              <span>{walletData?.wallet ? `₹${walletData.wallet.balance_inr.toFixed(0)}` : "Billing"}</span>
            </button>

            <button
              onClick={() => navigate("/notifications")}
              className="relative w-8 h-8 sm:w-9 sm:h-9 hover:bg-[#16271e] rounded-lg flex items-center justify-center text-white/80 hover:text-white transition cursor-pointer"
              title="Notifications"
            >
              <Bell className="w-4 h-4 sm:w-4.5 sm:h-4.5" />
              {unreadCount > 0 && (
                <span className="absolute top-1 right-1 min-w-[14px] h-3.5 px-1 flex items-center justify-center bg-orange-500 text-white text-[9px] font-extrabold rounded-full border border-[#0a110e] shadow-xs">
                  {unreadCount > 9 ? "9+" : unreadCount}
                </span>
              )}
            </button>

            <button
              onClick={() => navigate("/profile")}
              className="w-8 h-8 sm:w-9 sm:h-9 rounded-full border border-[#233d2f] bg-[#16271e] text-[#34d399] font-bold text-xs flex items-center justify-center hover:border-[#34d399] transition cursor-pointer"
              title="Profile"
            >
              {userInitials}
            </button>
          </div>
        </header>

        {/* Dynamic Page Content */}
        <main 
          className={
            mainClassName 
              ? `${mainClassName} ${!hideBottomNav ? 'pb-20 md:pb-8' : ''}`
              : `flex-1 p-3.5 sm:p-6 md:p-8 overflow-y-auto bg-[#0e1612] ${!hideBottomNav ? 'pb-20 md:pb-8' : ''}`
          }
        >
          {children}
        </main>

        {/* Sleek Mobile Bottom Navigation Bar (md:hidden) */}
        {!hideBottomNav && <MobileBottomNav />}
      </div>
    </div>
  );
};
