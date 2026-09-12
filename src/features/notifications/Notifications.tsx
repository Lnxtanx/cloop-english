import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { DashboardLayout } from "@/layouts/DashboardLayout";
import {
  Bell,
  CheckCheck,
  Flame,
  Trophy,
  Sparkles,
  CheckCircle2,
  MessageCircle,
  Lightbulb,
  BarChart3,
  Trash2,
  ArrowRight,
  Inbox
} from "lucide-react";
import {
  getNotifications,
  markNotificationAsRead,
  markAllNotificationsAsRead,
  deleteNotification,
  subscribeToNotifications,
  NotificationItem,
} from "./notifications-store";

export const Notifications: React.FC = () => {
  const navigate = useNavigate();
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [filter, setFilter] = useState<"all" | "unread" | "practice" | "feedback" | "milestone" | "tip">("all");

  const loadData = () => {
    setNotifications(getNotifications());
  };

  useEffect(() => {
    loadData();
    const unsubscribe = subscribeToNotifications(loadData);
    return () => unsubscribe();
  }, []);

  const handleMarkAllRead = () => {
    const updated = markAllNotificationsAsRead();
    setNotifications(updated);
  };

  const handleItemClick = (item: NotificationItem) => {
    if (!item.read) {
      markNotificationAsRead(item.id);
    }
    if (item.link) {
      navigate(item.link);
    }
  };

  const handleDelete = (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    const updated = deleteNotification(id);
    setNotifications(updated);
  };

  const unreadCount = notifications.filter((n) => !n.read).length;

  const filteredNotifications = notifications.filter((n) => {
    if (filter === "unread") return !n.read;
    if (filter === "all") return true;
    return n.category === filter;
  });

  const getIcon = (icon: NotificationItem["icon"]) => {
    switch (icon) {
      case "flame":
        return <Flame className="w-5 h-5 text-amber-400" />;
      case "trophy":
        return <Trophy className="w-5 h-5 text-amber-300" />;
      case "check":
        return <CheckCircle2 className="w-5 h-5 text-[#34d399]" />;
      case "message":
        return <MessageCircle className="w-5 h-5 text-sky-400" />;
      case "lightbulb":
        return <Lightbulb className="w-5 h-5 text-yellow-300" />;
      case "barChart":
        return <BarChart3 className="w-5 h-5 text-[#34d399]" />;
      case "sparkles":
      default:
        return <Sparkles className="w-5 h-5 text-[#34d399]" />;
    }
  };

  const getCategoryBadge = (category: NotificationItem["category"]) => {
    switch (category) {
      case "practice":
        return "bg-amber-950/50 text-amber-300 border-amber-800/60";
      case "feedback":
        return "bg-emerald-950/60 text-emerald-300 border-emerald-800/60";
      case "milestone":
        return "bg-purple-950/50 text-purple-300 border-purple-800/60";
      case "tip":
        return "bg-sky-950/50 text-sky-300 border-sky-800/60";
      default:
        return "bg-[#16271e] text-[#8ea096] border-[#233d2f]";
    }
  };

  return (
    <DashboardLayout title="Notifications" mainClassName="flex-1 p-4 sm:p-6 md:p-8 overflow-y-auto bg-[#0e1612]">
      <div className="max-w-4xl mx-auto space-y-6 pb-16 font-['Plus_Jakarta_Sans','Inter',system-ui,sans-serif]">
        
        {/* Header Section */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2.5">
              <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
                Notifications
              </h1>
              {unreadCount > 0 && (
                <span className="px-2.5 py-0.5 rounded-full bg-orange-500 text-white text-xs font-extrabold shadow-sm animate-pulse">
                  {unreadCount} new
                </span>
              )}
            </div>
            <p className="text-xs sm:text-sm text-[#8ea096] font-medium leading-relaxed">
              Stay updated on your speaking streaks, practice summaries, and fluency milestones.
            </p>
          </div>

          {unreadCount > 0 && (
            <button
              onClick={handleMarkAllRead}
              className="self-start sm:self-auto inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#14201a] hover:bg-[#18261f] border border-[#1e2f25] text-xs font-bold text-[#8ea096] hover:text-white transition cursor-pointer shadow-xs"
            >
              <CheckCheck className="w-4 h-4 text-[#34d399]" />
              <span>Mark all as read</span>
            </button>
          )}
        </div>

        {/* Filter Pills */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
          {[
            { key: "all", label: "All", count: notifications.length },
            { key: "unread", label: "Unread", count: unreadCount },
            { key: "practice", label: "Practice & Streaks" },
            { key: "feedback", label: "Feedback & Reports" },
            { key: "milestone", label: "Milestones" },
            { key: "tip", label: "Tips" },
          ].map((tab) => {
            const isActive = filter === tab.key;
            return (
              <button
                key={tab.key}
                onClick={() => setFilter(tab.key as any)}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition cursor-pointer border ${
                  isActive
                    ? "bg-[#16271e] text-[#34d399] border-[#34d399]/60 shadow-xs"
                    : "bg-[#14201a] text-[#8ea096] border-[#1e2f25] hover:text-white hover:bg-[#18261f]"
                }`}
              >
                <span>{tab.label}</span>
                {tab.count !== undefined && tab.count > 0 && (
                  <span className={`ml-1.5 px-1.5 py-0.2 rounded-full text-[10px] font-extrabold ${
                    isActive ? "bg-[#34d399] text-[#063321]" : "bg-[#1e2f25] text-white"
                  }`}>
                    {tab.count}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Notifications List */}
        {filteredNotifications.length === 0 ? (
          <div className="bg-[#14201a] rounded-3xl p-12 border border-[#1e2f25] text-center space-y-4 shadow-sm">
            <div className="w-14 h-14 rounded-2xl bg-[#16271e] border border-[#233d2f] text-[#34d399] flex items-center justify-center mx-auto shadow-sm">
              <Inbox className="w-7 h-7" />
            </div>
            <div className="space-y-1">
              <h3 className="text-lg font-black text-white">
                {filter === "unread" ? "No unread notifications!" : "You're all caught up! 🎉"}
              </h3>
              <p className="text-xs sm:text-sm text-[#8ea096] max-w-sm mx-auto">
                {filter === "unread"
                  ? "You've read all your notifications. Great job staying on top of your learning."
                  : "No notifications right now. Keep practicing with Cloop to earn new milestones and streaks."}
              </p>
            </div>
            <button
              onClick={() => navigate("/assessment")}
              className="mt-2 px-5 py-2.5 rounded-xl bg-[#34d399] hover:bg-[#2ecc8f] text-[#063321] text-xs font-extrabold shadow-sm transition cursor-pointer inline-flex items-center gap-1.5"
            >
              <span>Start Speaking Practice</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        ) : (
          <div className="space-y-3">
            {filteredNotifications.map((item) => (
              <div
                key={item.id}
                onClick={() => handleItemClick(item)}
                className={`group relative rounded-2xl p-4 sm:p-5 border transition-all cursor-pointer ${
                  item.read
                    ? "bg-[#14201a] hover:bg-[#18261f] border-[#1e2f25] hover:border-[#2b4234]"
                    : "bg-[#14241c] hover:bg-[#162a1f] border-[#254231] shadow-xs"
                }`}
              >
                <div className="flex items-start gap-3.5 sm:gap-4">
                  {/* Category Icon */}
                  <div className={`w-10 h-10 sm:w-11 sm:h-11 rounded-xl flex items-center justify-center shrink-0 border ${
                    item.read
                      ? "bg-[#101914] border-[#1e2f25]"
                      : "bg-[#16271e] border-[#34d399]/40 shadow-xs"
                  }`}>
                    {getIcon(item.icon)}
                  </div>

                  {/* Main Content */}
                  <div className="flex-1 min-w-0 space-y-1.5">
                    <div className="flex items-center justify-between gap-2 flex-wrap">
                      <div className="flex items-center gap-2 flex-wrap">
                        <h4 className={`text-sm sm:text-base font-bold tracking-tight ${
                          item.read ? "text-white" : "text-white font-extrabold"
                        }`}>
                          {item.title}
                        </h4>
                        <span className={`text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full border ${getCategoryBadge(item.category)}`}>
                          {item.category}
                        </span>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <span className="text-[11px] font-semibold text-[#62776d]">
                          {item.time}
                        </span>
                        {!item.read && (
                          <span className="w-2 h-2 rounded-full bg-[#34d399] animate-pulse" title="Unread" />
                        )}
                      </div>
                    </div>

                    <p className="text-xs sm:text-sm text-[#8ea096] leading-relaxed">
                      {item.message}
                    </p>

                    {/* Action button link */}
                    {item.link && (
                      <div className="pt-1 flex items-center justify-between">
                        <span className="inline-flex items-center gap-1 text-xs font-extrabold text-[#34d399] group-hover:underline">
                          <span>{item.actionLabel || "View details →"}</span>
                        </span>

                        <button
                          onClick={(e) => handleDelete(e, item.id)}
                          className="opacity-80 sm:opacity-0 sm:group-hover:opacity-100 p-1.5 rounded-lg text-[#62776d] hover:text-red-400 hover:bg-red-950/40 transition-all cursor-pointer"
                          title="Dismiss notification"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

      </div>
    </DashboardLayout>
  );
};

export default Notifications;
