export interface NotificationItem {
  id: string;
  title: string;
  message: string;
  time: string;
  category: "practice" | "feedback" | "milestone" | "tip";
  read: boolean;
  link?: string;
  actionLabel?: string;
  icon: "flame" | "trophy" | "sparkles" | "check" | "message" | "lightbulb" | "barChart";
}

const DEFAULT_NOTIFICATIONS: NotificationItem[] = [
  {
    id: "notif-1",
    title: "3-Day Speaking Streak! 🔥",
    message: "You're building solid momentum. Practice for 5 minutes today to keep your streak alive and unlock the 4-day badge.",
    time: "10m ago",
    category: "practice",
    read: false,
    link: "/assessment",
    actionLabel: "Start Speaking →",
    icon: "flame",
  },
  {
    id: "notif-2",
    title: "Speaking Report Ready 🎯",
    message: "Cloop has analyzed your 'Getting Ready' interview session. Your pronunciation accuracy was 84%!",
    time: "1h ago",
    category: "feedback",
    read: false,
    link: "/fluency-dashboard",
    actionLabel: "View Summary →",
    icon: "check",
  },
  {
    id: "notif-3",
    title: "Milestone: Level A1 Verified 🏆",
    message: "You've successfully completed 28 sentence corrections and established your baseline speaking score.",
    time: "3h ago",
    category: "milestone",
    read: false,
    link: "/fluency-dashboard",
    actionLabel: "View Dashboard →",
    icon: "trophy",
  },
  {
    id: "notif-4",
    title: "New AI Chat Prompt Available 💬",
    message: "Practice 'Declining a meeting politely in English' in your written practice room with Cloop.",
    time: "5h ago",
    category: "practice",
    read: false,
    link: "/tutor-chat",
    actionLabel: "Chat with Cloop →",
    icon: "message",
  },
  {
    id: "notif-5",
    title: "Daily Pronunciation Tip 💡",
    message: "Focus on syllable stress when saying 'negotiation' (ne-go-ti-A-tion). Say it aloud with Cloop to practice natural rhythm.",
    time: "Yesterday",
    category: "tip",
    read: true,
    link: "/assessment",
    actionLabel: "Try It Now →",
    icon: "lightbulb",
  },
  {
    id: "notif-6",
    title: "3 Common Mistakes to Review 🧩",
    message: "Quick review: 'She don't know' → 'She doesn't know'. Reinforce this rule so it becomes second nature.",
    time: "Yesterday",
    category: "feedback",
    read: true,
    link: "/mistakes",
    actionLabel: "Review Mistakes →",
    icon: "sparkles",
  },
  {
    id: "notif-7",
    title: "Workplace Vocabulary Pack Unlocked ⚡",
    message: "10 high-impact phrases for sprint standups, project syncs, and client calls are now ready for you.",
    time: "2 days ago",
    category: "tip",
    read: true,
    link: "/modules",
    actionLabel: "Explore Modules →",
    icon: "lightbulb",
  },
  {
    id: "notif-8",
    title: "Weekly Fluency Digest 📈",
    message: "You logged 45 minutes of speaking this week — 15% more than last week! You're making measurable progress.",
    time: "3 days ago",
    category: "milestone",
    read: true,
    link: "/fluency-dashboard",
    actionLabel: "See Progress →",
    icon: "barChart",
  },
  {
    id: "notif-9",
    title: "New Practice Scenario: Salary Negotiation 💼",
    message: "Test your confidence in our new scenario: 'Asking for a Promotion & Discussing Compensation'.",
    time: "4 days ago",
    category: "practice",
    read: true,
    link: "/modules",
    actionLabel: "View Scenario →",
    icon: "sparkles",
  },
  {
    id: "notif-10",
    title: "Coach Check-in from Cloop 👋",
    message: "Ready to continue where we left off on Job Interview prep? Tap below to jump straight in.",
    time: "5 days ago",
    category: "practice",
    read: true,
    link: "/assessment/interview_prep/getting_ready",
    actionLabel: "Resume Session →",
    icon: "message",
  },
];

const STORAGE_KEY = "cloop_notifications";
const NOTIFICATION_EVENT = "cloop_notifications_updated";

export function getNotifications(): NotificationItem[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(DEFAULT_NOTIFICATIONS));
      return DEFAULT_NOTIFICATIONS;
    }
    return JSON.parse(raw);
  } catch {
    return DEFAULT_NOTIFICATIONS;
  }
}

export function saveNotifications(items: NotificationItem[]): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    window.dispatchEvent(new Event(NOTIFICATION_EVENT));
  } catch (e) {
    console.error("Failed to save notifications", e);
  }
}

export function getUnreadCount(): number {
  const items = getNotifications();
  return items.filter((item) => !item.read).length;
}

export function markNotificationAsRead(id: string): NotificationItem[] {
  const items = getNotifications().map((item) =>
    item.id === id ? { ...item, read: true } : item
  );
  saveNotifications(items);
  return items;
}

export function markAllNotificationsAsRead(): NotificationItem[] {
  const items = getNotifications().map((item) => ({ ...item, read: true }));
  saveNotifications(items);
  return items;
}

export function deleteNotification(id: string): NotificationItem[] {
  const items = getNotifications().filter((item) => item.id !== id);
  saveNotifications(items);
  return items;
}

export function subscribeToNotifications(callback: () => void): () => void {
  window.addEventListener(NOTIFICATION_EVENT, callback);
  return () => window.removeEventListener(NOTIFICATION_EVENT, callback);
}
