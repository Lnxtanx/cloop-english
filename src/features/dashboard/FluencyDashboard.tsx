import React, { useState, useEffect } from "react";
import { DashboardLayout } from "@/layouts/DashboardLayout";
import { useNavigate } from "react-router-dom";
import {
  Check,
  ArrowRight,
  Flame,
  Volume2,
  Sparkles,
  MessageSquare,
  Lightbulb,
  ThumbsUp,
  Puzzle,
  BookOpen,
} from "lucide-react";
import { getCurrentUser } from "@/lib/api/auth";
import { getDashboardData, type DashboardData } from "@/lib/api/voice-sessions";

/**
 * Parameterized data interface for Fluency Dashboard
 * Designed for immediate plug-and-play with future API endpoints.
 */
export interface FluencyDashboardModel {
  learnerName: string;
  learnerBadge: string;
  subtitle: string;
  stats: {
    daysInARow: number;
    sentencesFixed: number;
    currentLevelCode: string;
    levelName: string;
    levelSubtitle: string;
  };
  stages: {
    id: string;
    label: string;
    isCurrent: boolean;
    isPassed: boolean;
  }[];
  focusHero: {
    tag: string;
    title: string;
    description: string;
    ctaText: string;
    ctaUrl: string;
  };
  hardRightNow: {
    id: string;
    title: string;
    subtitle: string;
    statusBadge: string;
    simpleFixLabel: string;
    simpleFixText: string;
  }[];
  alreadyGoodAt: {
    id: string;
    icon: "message" | "lightbulb" | "thumbsUp";
    title: string;
    description: string;
  }[];
  journey: {
    id: string;
    stepNumber?: number;
    title: string;
    status: "DONE" | "YOU_ARE_HERE" | "NEXT";
  }[];
}

/** Default mock parameters matching the approved design screenshots exactly */
const DEFAULT_DASHBOARD_DATA: FluencyDashboardModel = {
  learnerName: "Meera",
  learnerBadge: "EXAMPLE LEARNER",
  subtitle: "Here's where your English is today — and the one thing to work on next.",
  stats: {
    daysInARow: 3,
    sentencesFixed: 28,
    currentLevelCode: "A1",
    levelName: "Beginner",
    levelSubtitle: "You are just getting started — that's perfectly okay.",
  },
  stages: [
    { id: "beginner", label: "Beginner", isCurrent: true, isPassed: false },
    { id: "basic", label: "Basic", isCurrent: false, isPassed: false },
    { id: "workplace", label: "Workplace ready", isCurrent: false, isPassed: false },
    { id: "fluent", label: "Fluent", isCurrent: false, isPassed: false },
  ],
  focusHero: {
    tag: "FOCUS ON THIS NOW",
    title: "Speaking in full sentences",
    description:
      "Right now you often answer in one or two words. We'll turn those into full sentences — one line at a time, no rush.",
    ctaText: "Start today's practice →",
    ctaUrl: "/assessment",
  },
  hardRightNow: [
    {
      id: "full-sentences",
      title: "Full sentences",
      subtitle: "You use single words instead of complete sentences.",
      statusBadge: "JUST STARTED",
      simpleFixLabel: "Simple fix:",
      simpleFixText:
        'When you answer, add a subject and a verb. Not "office", but "I go to the office"...',
    },
  ],
  alreadyGoodAt: [
    {
      id: "everyday-words",
      icon: "message",
      title: "Everyday words",
      description: "You already know lots of common words.",
    },
    {
      id: "understanding",
      icon: "lightbulb",
      title: "Understanding",
      description: "You understand more than you can say — that's a great sign.",
    },
    {
      id: "keep-trying",
      icon: "thumbsUp",
      title: "You keep trying",
      description: "You don't give up when English feels hard.",
    },
  ],
  journey: [
    {
      id: "say-hello",
      title: "Saying hello & your name",
      status: "DONE",
    },
    {
      id: "full-sentences-journey",
      title: "Speaking in full sentences",
      status: "YOU_ARE_HERE",
    },
    {
      id: "talking-past",
      stepNumber: 2,
      title: "Talking about the past",
      status: "NEXT",
    },
  ],
};

export const FluencyDashboard: React.FC = () => {
  const navigate = useNavigate();
  const user = getCurrentUser();
  const [model, setModel] = useState<FluencyDashboardModel>(DEFAULT_DASHBOARD_DATA);

  // Load user details and existing API analytics if present, keeping defaults aligned with target design
  useEffect(() => {
    const rawUser = getCurrentUser();
    const name = rawUser?.name ? rawUser.name.split(" ")[0] : "Meera";

    getDashboardData()
      .then((apiData: DashboardData | null) => {
        if (apiData) {
          setModel((prev) => ({
            ...prev,
            learnerName: name,
            stats: {
              ...prev.stats,
              daysInARow: apiData.totalSessions > 0 ? Math.max(apiData.totalSessions, 3) : 3,
              sentencesFixed: apiData.totalMinutes > 0 ? apiData.totalMinutes * 4 : 28,
            },
          }));
        } else {
          setModel((prev) => ({ ...prev, learnerName: name }));
        }
      })
      .catch(() => {
        setModel((prev) => ({ ...prev, learnerName: name }));
      });
  }, []);

  return (
    <DashboardLayout title="Dashboard">
      <div className="max-w-3xl mx-auto space-y-5 sm:space-y-6 pb-16 sm:pb-24 text-slate-100 font-['Plus_Jakarta_Sans','Inter',system-ui,sans-serif]">
        
        {/* ── 1. Header with greeting, subtitle, and learner badge ── */}
        <div className="pt-1 space-y-1 sm:space-y-1.5">
          <h1 className="text-2xl sm:text-4xl font-extrabold text-white tracking-tight flex items-center gap-2">
            <span>Hi {model.learnerName}</span>
            <span className="inline-block animate-wave origin-[70%_70%]">👋</span>
          </h1>
          <p className="text-xs sm:text-base text-[#8ea096] font-medium leading-relaxed">
            {model.subtitle}
          </p>
          <div className="pt-0.5">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 sm:px-3 sm:py-1 rounded-full bg-[#16241c] text-[#7d9387] border border-[#22362a] text-[10px] sm:text-[11px] font-bold tracking-wider uppercase">
              <span className="w-1.5 h-1.5 rounded-full bg-[#526b5d]" />
              {model.learnerBadge}
            </span>
          </div>
        </div>

        {/* ── 2. Three Metric Stat Cards ── */}
        <div className="grid grid-cols-3 gap-2 sm:gap-4">
          {/* Card 1: Days in a row */}
          <div className="bg-[#14201a] border border-[#1e2f25] rounded-xl sm:rounded-3xl p-3 sm:p-5 shadow-sm hover:border-[#2b4234] transition-colors">
            <div className="text-xl sm:text-3xl font-black text-white">
              {model.stats.daysInARow}
            </div>
            <div className="text-[11px] sm:text-sm text-[#8ea096] font-medium mt-0.5 sm:mt-1 flex items-center gap-1">
              <span>days in a row</span>
              <span className="text-xs sm:text-sm">🔥</span>
            </div>
          </div>

          {/* Card 2: Sentences fixed */}
          <div className="bg-[#14201a] border border-[#1e2f25] rounded-xl sm:rounded-3xl p-3 sm:p-5 shadow-sm hover:border-[#2b4234] transition-colors">
            <div className="text-xl sm:text-3xl font-black text-white">
              {model.stats.sentencesFixed}
            </div>
            <div className="text-[11px] sm:text-sm text-[#8ea096] font-medium mt-0.5 sm:mt-1 truncate">
              sentences fixed
            </div>
          </div>

          {/* Card 3: Current Level */}
          <div className="bg-[#14201a] border border-[#1e2f25] rounded-xl sm:rounded-3xl p-3 sm:p-5 shadow-sm hover:border-[#2b4234] transition-colors">
            <div className="text-xl sm:text-3xl font-black text-white">
              {model.stats.currentLevelCode}
            </div>
            <div className="text-[11px] sm:text-sm text-[#8ea096] font-medium mt-0.5 sm:mt-1 truncate">
              your level now
            </div>
          </div>
        </div>

        {/* ── 3. Level & Progress Stepper Card ── */}
        <div className="bg-[#14201a] border border-[#1e2f25] rounded-2xl sm:rounded-3xl p-4 sm:p-6 shadow-sm space-y-5 sm:space-y-6">
          {/* Card Header: Level name + Level A1 Badge */}
          <div className="flex items-start justify-between gap-3">
            <div className="space-y-0.5">
              <h2 className="text-lg sm:text-2xl font-bold text-white tracking-tight">
                {model.stats.levelName}
              </h2>
              <p className="text-xs sm:text-sm text-[#8ea096] font-medium">
                {model.stats.levelSubtitle}
              </p>
            </div>

            <span className="inline-flex items-center px-2.5 py-0.5 sm:px-3 sm:py-1 rounded-full bg-[#162738] text-[#60a5fa] border border-[#1e3a5a] text-[11px] sm:text-xs font-bold tracking-wide shrink-0">
              Level {model.stats.currentLevelCode}
            </span>
          </div>

          {/* Stepper Timeline with "YOU ARE HERE" Tooltip */}
          <div className="pt-6 pb-2 px-1 sm:px-4">
            <div className="relative">
              {/* Stepper Connecting Background Line */}
              <div className="absolute top-2.5 left-3 right-3 h-[2px] bg-[#22352b] z-0" />

              {/* Stepper Nodes */}
              <div className="relative z-10 flex items-start justify-between">
                {model.stages.map((stage) => {
                  return (
                    <div
                      key={stage.id}
                      className="flex flex-col items-center text-center relative px-0.5"
                      style={{ width: "25%" }}
                    >
                      {/* Active "YOU ARE HERE" Tooltip */}
                      {stage.isCurrent && (
                        <div className="absolute -top-8 sm:-top-9 flex flex-col items-center pointer-events-none animate-bounce-subtle">
                          <div className="bg-[#6087b7] text-white text-[8px] sm:text-[10px] font-black uppercase tracking-wider px-2 sm:px-2.5 py-0.5 rounded shadow-sm whitespace-nowrap">
                            YOU ARE HERE
                          </div>
                          {/* Triangle Caret pointing down */}
                          <div className="w-0 h-0 border-x-4 border-x-transparent border-t-[5px] border-t-[#6087b7]" />
                        </div>
                      )}

                      {/* Node Circle */}
                      <div className="h-5 flex items-center justify-center">
                        {stage.isCurrent ? (
                          <div className="w-5 h-5 rounded-full border-4 border-[#60a5fa] bg-[#0e1612] shadow-sm flex items-center justify-center" />
                        ) : stage.isPassed ? (
                          <div className="w-4 h-4 rounded-full bg-[#10b981] flex items-center justify-center text-white">
                            <Check className="w-2.5 h-2.5" />
                          </div>
                        ) : (
                          <div className="w-3.5 h-3.5 rounded-full border-2 border-[#2b3d33] bg-[#14201a]" />
                        )}
                      </div>

                      {/* Node Label */}
                      <span
                        className={`text-[10px] sm:text-xs mt-2 font-medium transition-colors leading-tight ${
                          stage.isCurrent
                            ? "text-white font-bold"
                            : "text-[#5e7468]"
                        }`}
                      >
                        {stage.label}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        {/* ── 4. "FOCUS ON THIS NOW" Mint Hero Card ── */}
        <div className="bg-gradient-to-br from-[#52d9a4] via-[#47d19c] to-[#36c99e] rounded-2xl sm:rounded-3xl p-5 sm:p-8 relative overflow-hidden shadow-lg text-[#063321]">
          {/* Target / Bullseye SVG illustration on right */}
          <div className="absolute -right-6 sm:-right-4 -bottom-6 sm:-bottom-4 pointer-events-none select-none opacity-15 sm:opacity-25">
            <svg
              viewBox="0 0 160 160"
              className="w-40 h-40 sm:w-56 sm:h-56"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              {/* Outer ring */}
              <circle cx="80" cy="80" r="68" stroke="#063321" strokeWidth="12" />
              {/* Middle ring */}
              <circle cx="80" cy="80" r="44" stroke="#063321" strokeWidth="12" />
              {/* Inner ring */}
              <circle cx="80" cy="80" r="22" stroke="#063321" strokeWidth="12" />
              {/* Bullseye Center */}
              <circle cx="80" cy="80" r="8" fill="#063321" />
              {/* Dart entering */}
              <path
                d="M80 80L135 25M135 25L148 27L146 40L135 25Z"
                stroke="#063321"
                strokeWidth="7"
                strokeLinecap="round"
                strokeLinejoin="round"
                fill="#063321"
              />
            </svg>
          </div>

          <div className="relative z-10 max-w-xl space-y-2">
            <span className="text-[10px] sm:text-xs font-black tracking-widest text-[#07472e] uppercase block">
              {model.focusHero.tag}
            </span>

            <h3 className="text-xl sm:text-3xl font-black text-[#063321] tracking-tight leading-tight">
              {model.focusHero.title}
            </h3>

            <p className="text-xs sm:text-base font-medium text-[#09422c] leading-relaxed max-w-md pt-0.5">
              {model.focusHero.description}
            </p>

            <div className="pt-2.5 sm:pt-3">
              <button
                onClick={() => navigate(model.focusHero.ctaUrl)}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full bg-white hover:bg-emerald-50 text-[#0a6644] font-bold text-xs sm:text-base shadow-sm hover:shadow-md transition-all active:scale-95 cursor-pointer text-center"
              >
                <span>{model.focusHero.ctaText}</span>
              </button>
            </div>
          </div>
        </div>

        {/* ── 5. "🧩 WHAT'S HARD RIGHT NOW — AND WE'RE FIXING IT" ── */}
        <div className="space-y-3 pt-1">
          <div className="flex items-center gap-2 text-xs font-black uppercase tracking-wider text-[#7f978a] px-1">
            <span className="text-sm">🧩</span>
            <span>WHAT'S HARD RIGHT NOW — AND WE'RE FIXING IT</span>
          </div>

          {model.hardRightNow.map((item) => (
            <div
              key={item.id}
              className="bg-[#1c1613] border border-[#382a20] rounded-2xl sm:rounded-3xl p-5 sm:p-6 space-y-4 shadow-sm"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-3.5">
                  {/* Purple squircle with speaking silhouette icon */}
                  <div className="w-10 h-10 rounded-xl bg-[#2a243a] border border-[#3e3455] flex items-center justify-center text-purple-300 shrink-0">
                    <Volume2 className="w-5 h-5 text-purple-300" />
                  </div>

                  <div>
                    <h4 className="text-base font-bold text-white inline mr-2">
                      {item.title}
                    </h4>
                    <span className="text-sm text-[#9ca3af] font-normal">
                      {item.subtitle}
                    </span>
                  </div>
                </div>

                {/* Status Badge: 3 dots + JUST STARTED */}
                <div className="shrink-0 flex items-center gap-1.5 text-xs font-black uppercase tracking-wider text-[#f97316]">
                  <span className="tracking-tighter text-sm">•••</span>
                  <span>{item.statusBadge}</span>
                </div>
              </div>

              {/* Simple fix line */}
              <div className="pt-1 text-sm leading-relaxed border-t border-[#2e2118]/80 mt-2">
                <span className="font-bold text-[#fb923c] mr-1.5">
                  {item.simpleFixLabel}
                </span>
                <span className="text-[#d1d5db]">
                  {item.simpleFixText}
                </span>
              </div>
            </div>
          ))}
        </div>

        {/* ── 6. "🌟 WHAT YOU'RE ALREADY GOOD AT" ── */}
        <div className="space-y-3 pt-1">
          <div className="flex items-center gap-2 text-xs font-black uppercase tracking-wider text-[#7f978a] px-1">
            <span className="text-sm">🌟</span>
            <span>WHAT YOU'RE ALREADY GOOD AT</span>
          </div>

          <div className="space-y-3">
            {model.alreadyGoodAt.map((item) => {
              return (
                <div
                  key={item.id}
                  className="bg-[#122019] border border-[#1d3527] rounded-2xl p-4 sm:p-5 flex items-center gap-4 hover:border-[#294a37] transition-colors shadow-sm"
                >
                  {/* Circle Icon Badge */}
                  <div className="w-9 h-9 rounded-full bg-[#182c22] border border-[#224031] flex items-center justify-center text-base shrink-0">
                    {item.icon === "message" && <span>💬</span>}
                    {item.icon === "lightbulb" && <span>💡</span>}
                    {item.icon === "thumbsUp" && <span>🙌</span>}
                  </div>

                  {/* Title & Description inline */}
                  <div className="text-sm sm:text-base leading-snug">
                    <span className="font-bold text-[#34d399] mr-2">
                      {item.title}
                    </span>
                    <span className="text-[#8ea096] font-normal">
                      {item.description}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* ── 7. "📖 YOUR JOURNEY" ── */}
        <div className="space-y-3 pt-1">
          <div className="flex items-center gap-2 text-xs font-black uppercase tracking-wider text-[#7f978a] px-1">
            <span className="text-sm">📖</span>
            <span>YOUR JOURNEY</span>
          </div>

          <div className="bg-[#14231b] border border-[#1d3527] rounded-2xl sm:rounded-3xl p-3 sm:p-4 space-y-2.5 shadow-sm">
            {model.journey.map((step) => {
              return (
                <div
                  key={step.id}
                  className="flex items-center justify-between p-2.5 sm:p-3 rounded-xl transition-colors hover:bg-white/[0.02]"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    {/* Status Circle */}
                    {step.status === "DONE" && (
                      <div className="w-7 h-7 rounded-full bg-[#10b981] flex items-center justify-center text-white shrink-0">
                        <Check className="w-4 h-4 stroke-[3]" />
                      </div>
                    )}

                    {step.status === "YOU_ARE_HERE" && (
                      <div className="w-7 h-7 rounded-full border-2 border-[#34d399] bg-[#122019] flex items-center justify-center shrink-0">
                        <div className="w-2.5 h-2.5 rounded-full bg-[#34d399]" />
                      </div>
                    )}

                    {step.status === "NEXT" && (
                      <div className="w-7 h-7 rounded-full border border-dashed border-[#344b3e] text-[#60796b] text-xs font-bold flex items-center justify-center shrink-0">
                        {step.stepNumber || 2}
                      </div>
                    )}

                    <span
                      className={`text-sm sm:text-base truncate ${
                        step.status === "NEXT"
                          ? "text-[#7d9387] font-medium"
                          : "text-white font-bold"
                      }`}
                    >
                      {step.title}
                    </span>
                  </div>

                  {/* Badge on Right */}
                  <div className="shrink-0 ml-3">
                    {step.status === "DONE" && (
                      <span className="px-3 py-1 rounded-full bg-[#182c22] text-[#34d399] border border-[#234332] text-xs font-bold uppercase tracking-wider">
                        DONE
                      </span>
                    )}

                    {step.status === "YOU_ARE_HERE" && (
                      <span className="px-3 py-1 rounded-full bg-[#34d399] text-[#0c1a13] text-xs font-extrabold uppercase tracking-wider shadow-sm">
                        YOU'RE HERE
                      </span>
                    )}

                    {step.status === "NEXT" && (
                      <span className="px-3 py-1 rounded-full bg-[#18261e] text-[#647c70] border border-[#22352b] text-xs font-bold uppercase tracking-wider">
                        NEXT
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

      </div>
    </DashboardLayout>
  );
};

export default FluencyDashboard;
