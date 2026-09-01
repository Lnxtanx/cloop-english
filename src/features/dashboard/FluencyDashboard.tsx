import React, { useEffect, useState } from "react";
import { DashboardLayout } from "@/layouts/DashboardLayout";
import { useNavigate } from "react-router-dom";
import {
  CheckCircle2,
  Clock,
  MessageCircle,
  ArrowRight,
  RotateCcw,
  Sparkles,
  ChevronDown,
  ChevronUp,
  Loader2,
  ShieldCheck,
  Zap,
  Target,
  Volume2,
  Mic,
} from "lucide-react";
import {
  getDashboardData,
  getCumulativeMistakes,
  type DashboardData,
  type CumulativeMistake,
  type FluencyAreaStatus,
} from "@/lib/api/voice-sessions";

/** 5-step Confidence Ladder */
const ConfidenceLadder: React.FC<{ dots: number }> = ({ dots }) => {
  return (
    <div className="flex items-center gap-1">
      {[1, 2, 3, 4, 5].map((level) => (
        <div
          key={level}
          className={`w-2.5 h-2.5 rounded-full transition-all ${
            level <= dots
              ? dots >= 5
                ? "bg-emerald-500"
                : dots >= 4
                  ? "bg-emerald-400"
                  : dots >= 3
                    ? "bg-amber-400"
                    : "bg-red-400"
              : "bg-gray-200"
          }`}
        />
      ))}
    </div>
  );
};

/** Mini Trend Sparkline */
const SparklineBar: React.FC<{ values: number[]; color?: string }> = ({
  values,
  color = "#000000",
}) => {
  if (!values || values.length === 0) return null;
  const max = Math.max(...values, 1);
  return (
    <div className="flex items-end gap-[3px] h-7">
      {values.map((v, i) => (
        <div
          key={i}
          className="w-[5px] rounded-xs transition-all"
          style={{
            height: `${Math.max(4, (v / max) * 100)}%`,
            backgroundColor: i === values.length - 1 ? color : `${color}40`,
          }}
        />
      ))}
    </div>
  );
};

/** 4 Fluency Areas Progress Card */
const FluencyAreaCard: React.FC<{
  area: FluencyAreaStatus;
  icon: React.FC<{ className?: string }>;
  color: string;
}> = ({ area, icon: Icon, color }) => {
  const levelBadgeColors: Record<string, string> = {
    Clear: "bg-emerald-50 text-emerald-700 border-emerald-200",
    "Mostly Clear": "bg-purple-50 text-purple-700 border-purple-200",
    "Coming Along": "bg-amber-50 text-amber-700 border-amber-200",
    "Getting Started": "bg-gray-100 text-gray-700 border-gray-200",
  };

  return (
    <div className="bg-white p-5 rounded-2xl border border-gray-200 shadow-xs space-y-3.5 hover:border-gray-300 transition-all">
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <div
            className="w-9 h-9 rounded-xl flex items-center justify-center text-white shrink-0 shadow-xs"
            style={{ backgroundColor: color }}
          >
            <Icon className="w-4 h-4" />
          </div>
          <div>
            <h4 className="text-sm font-bold text-gray-900">{area.title}</h4>
            <p className="text-[11px] text-gray-500 font-medium">{area.question}</p>
          </div>
        </div>

        <span
          className={`text-[10px] font-extrabold uppercase tracking-wider px-2.5 py-0.5 rounded-full border shrink-0 ${
            levelBadgeColors[area.level] || "bg-gray-100 text-gray-700 border-gray-200"
          }`}
        >
          {area.level}
        </span>
      </div>

      {/* 4-Step Progress Bar */}
      <div className="space-y-1">
        <div className="flex items-center justify-between text-[10px] font-bold text-gray-400">
          <span>Level {area.step} of 4</span>
          <span>{area.percent}%</span>
        </div>
        <div className="grid grid-cols-4 gap-1.5 h-2">
          {[1, 2, 3, 4].map((step) => (
            <div
              key={step}
              className={`rounded-full transition-all ${
                step <= area.step ? "bg-black" : "bg-gray-100"
              }`}
            />
          ))}
        </div>
      </div>
    </div>
  );
};

export const FluencyDashboard: React.FC = () => {
  const navigate = useNavigate();
  const [dashboardData, setDashboardData] = useState<DashboardData | null>(null);
  const [mistakes, setMistakes] = useState<CumulativeMistake[]>([]);
  const [loading, setLoading] = useState(true);

  // Collapsible sections
  const [openSoundsOff, setOpenSoundsOff] = useState(false);
  const [openSmallThings, setOpenSmallThings] = useState(false);

  useEffect(() => {
    Promise.all([
      getDashboardData().catch(() => null),
      getCumulativeMistakes().catch(() => []),
    ])
      .then(([dash, errs]) => {
        setDashboardData(dash);
        setMistakes(errs);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <DashboardLayout title="Dashboard">
        <div className="flex flex-col items-center justify-center min-h-[60vh] space-y-3 text-gray-400">
          <Loader2 className="w-8 h-8 animate-spin text-purple-600" />
          <p className="text-xs font-semibold">Loading practice analytics...</p>
        </div>
      </DashboardLayout>
    );
  }

  const hasSessions = (dashboardData && dashboardData.totalSessions > 0) || mistakes.length > 0;

  // ── Clean Empty State when no real sessions exist ──
  if (!hasSessions) {
    return (
      <DashboardLayout title="Dashboard">
        <div className="max-w-xl mx-auto py-20 px-4 text-center space-y-6">
          <div className="w-16 h-16 rounded-3xl bg-zinc-100 flex items-center justify-center mx-auto text-black shadow-xs">
            <Mic className="w-7 h-7 text-black" />
          </div>

          <div className="space-y-2">
            <h2 className="text-2xl sm:text-3xl font-black text-gray-900 tracking-tight">
              No Practice Sessions Yet
            </h2>
            <p className="text-sm text-gray-600 max-w-md mx-auto leading-relaxed">
              Complete your first speaking practice session with your AI tutor to unlock your 4 fluency areas, real-time error tracking, and custom feedback.
            </p>
          </div>

          <div className="pt-2">
            <button
              onClick={() => navigate("/assessment")}
              className="px-6 py-3 bg-black hover:bg-zinc-800 text-white rounded-xl text-sm font-bold shadow-md transition flex items-center justify-center gap-2 mx-auto cursor-pointer active:scale-95"
            >
              <Mic className="w-4 h-4" /> Start Speaking Practice <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  const activeMistakes = mistakes.filter((m) => !m.isFixed);
  const fixedMistakes = mistakes.filter((m) => m.isFixed);

  const fixFirst = dashboardData?.tiers?.fixFirst || activeMistakes.filter((m) => m.severity === "blocks_understanding").slice(0, 3);
  const soundsOff = dashboardData?.tiers?.soundsOff || activeMistakes.filter((m) => m.severity === "sounds_non_native" && !fixFirst.includes(m));
  const smallThings = dashboardData?.tiers?.smallThings || activeMistakes.filter((m) => m.severity === "minor");

  const areas = dashboardData?.fluencyAreas || {
    speakingClearly: { title: "Speaking Clearly", question: "Can people understand your words?", level: "Getting Started", step: 1, percent: 25 },
    speakingSmoothly: { title: "Speaking Smoothly", question: "Do you stop and search for words?", level: "Getting Started", step: 1, percent: 25 },
    speakingCorrectly: { title: "Speaking Correctly", question: "Are your sentences right?", level: "Getting Started", step: 1, percent: 25 },
    sayingEnough: { title: "Saying Enough", question: "Do you give full answers?", level: "Getting Started", step: 1, percent: 25 },
  };

  return (
    <DashboardLayout title="Dashboard">
      <div className="max-w-4xl mx-auto space-y-8 pb-20">

        {/* ── 1. Spoken Summary Box ── */}
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-gray-200 shadow-xs space-y-6">
          <div className="flex items-center justify-between flex-wrap gap-3">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-purple-50 text-purple-700 border border-purple-200 text-xs font-bold">
              <Sparkles className="w-3.5 h-3.5 text-purple-600" />
              <span>AI Speaking Coach Summary</span>
            </div>

            <div className="flex items-center gap-3 text-xs font-bold text-gray-500">
              <span className="flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-gray-400" />
                {dashboardData?.totalMinutes || 0} mins total
              </span>
              <span>•</span>
              <span className="flex items-center gap-1.5">
                <MessageCircle className="w-3.5 h-3.5 text-gray-400" />
                {dashboardData?.totalSessions || 0} sessions
              </span>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-6">
            <div className="space-y-3 flex-1">
              <h2 className="text-2xl sm:text-3xl font-black text-gray-900 tracking-tight">
                {dashboardData && dashboardData.todayMinutes > 0
                  ? `You spoke for ${dashboardData.todayMinutes} ${dashboardData.todayMinutes === 1 ? "minute" : "minutes"} today.`
                  : "Practice Spoken English Daily with AI"}
              </h2>
              <p className="text-sm sm:text-base text-gray-700 font-medium leading-relaxed">
                {dashboardData?.summaryParagraph ||
                  "Complete speaking sessions to receive spoken feedback, sentence corrections, and genuine fluency insights."}
              </p>
            </div>

            {dashboardData?.recentSessionMinutes && dashboardData.recentSessionMinutes.length > 1 && (
              <div className="bg-gray-50 p-4 rounded-2xl border border-gray-100 shrink-0 text-center space-y-1">
                <span className="text-[10px] font-extrabold uppercase tracking-wider text-gray-400">
                  Recent Activity
                </span>
                <SparklineBar values={dashboardData.recentSessionMinutes} />
              </div>
            )}
          </div>

          {/* Key Positive & Focus Area Callout */}
          {(dashboardData?.learnerDidWell || dashboardData?.oneThingToFix) && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
              {dashboardData.learnerDidWell && (
                <div className="p-4 rounded-2xl bg-emerald-50/70 border border-emerald-200/80 space-y-1">
                  <span className="text-[10px] font-extrabold uppercase tracking-wider text-emerald-800 flex items-center gap-1.5">
                    <CheckCircle2 className="w-3 h-3 text-emerald-600" /> What you did well
                  </span>
                  <p className="text-xs sm:text-sm font-semibold text-emerald-950">
                    {dashboardData.learnerDidWell}
                  </p>
                </div>
              )}

              {dashboardData.oneThingToFix && (
                <div className="p-4 rounded-2xl bg-indigo-50/70 border border-indigo-200/80 space-y-1">
                  <span className="text-[10px] font-extrabold uppercase tracking-wider text-indigo-800 flex items-center gap-1.5">
                    <Target className="w-3 h-3 text-indigo-600" /> One thing to practise
                  </span>
                  <p className="text-xs sm:text-sm font-semibold text-indigo-950">
                    {dashboardData.oneThingToFix}
                  </p>
                </div>
              )}
            </div>
          )}
        </div>

        {/* ── 2. The Four Core Fluency Areas ── */}
        <div className="space-y-4">
          <div>
            <h3 className="text-lg font-black text-[#1a0a3c] tracking-tight">
              The 4 Fluency Areas
            </h3>
            <p className="text-xs text-gray-500 font-medium mt-0.5">
              Clear, practical progression across your speaking skills without confusing test scores
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <FluencyAreaCard area={areas.speakingClearly} icon={Volume2} color="#DC2626" />
            <FluencyAreaCard area={areas.speakingSmoothly} icon={Zap} color="#059669" />
            <FluencyAreaCard area={areas.speakingCorrectly} icon={ShieldCheck} color="#4F46E5" />
            <FluencyAreaCard area={areas.sayingEnough} icon={MessageCircle} color="#7C3AED" />
          </div>
        </div>

        {/* ── 3. Three-Tier Ranked Error List ── */}
        {(fixFirst.length > 0 || soundsOff.length > 0 || smallThings.length > 0) && (
          <div className="space-y-4">
            <div className="flex items-center justify-between px-1">
              <div>
                <h3 className="text-lg font-black text-[#1a0a3c] tracking-tight">
                  What Ravi Heard ({activeMistakes.length + fixedMistakes.length} items logged)
                </h3>
                <p className="text-xs text-gray-500 font-medium mt-0.5">
                  Ranked and tiered by cost to your clarity, not by grammatical jargon
                </p>
              </div>
              <span className="text-xs font-bold px-3 py-1 rounded-full bg-gray-100 text-gray-700">
                {activeMistakes.length} Active · {fixedMistakes.length} Fixed
              </span>
            </div>

            {/* Tier 1: Fix These First (Always Open, Max 3) */}
            <div className="space-y-3">
              <div className="flex items-center justify-between px-1">
                <span className="text-xs font-black text-gray-900 uppercase tracking-wider">
                  Fix These First ({fixFirst.length})
                </span>
                <span className="text-[11px] text-gray-400 font-medium">Important for clarity & interviews</span>
              </div>

              {fixFirst.length === 0 ? (
                <div className="p-6 rounded-2xl bg-white border border-gray-200 text-center text-sm font-medium text-gray-500 space-y-2">
                  <CheckCircle2 className="w-8 h-8 text-emerald-500 mx-auto" />
                  <p className="text-gray-900 font-bold">No major clarity blockers!</p>
                  <p className="text-xs text-gray-400">Your sentences are easy to understand.</p>
                </div>
              ) : (
                fixFirst.map((err, i) => (
                  <div
                    key={i}
                    className="bg-white rounded-2xl p-5 border-2 border-indigo-100 shadow-xs space-y-3"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="space-y-1.5 flex-1">
                        <div className="flex items-center gap-2 flex-wrap text-sm sm:text-base">
                          <span className="font-bold line-through text-red-500">
                            "{err.said}"
                          </span>
                          <span className="text-gray-400">→</span>
                          <span className="font-extrabold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-md">
                            "{err.correct}"
                          </span>
                        </div>
                        {err.detail && (
                          <p className="text-xs text-gray-500 font-medium">{err.detail}</p>
                        )}
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        {err.countThisWeek && (
                          <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-gray-100 text-gray-700">
                            {err.countThisWeek}× this week
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* Tier 2: These Sound a Bit Off (Collapsible) */}
            {soundsOff.length > 0 && (
              <div className="bg-white rounded-2xl border border-gray-200/80 overflow-hidden shadow-xs">
                <button
                  onClick={() => setOpenSoundsOff((prev) => !prev)}
                  className="w-full p-5 flex items-center justify-between text-left hover:bg-gray-50 transition cursor-pointer"
                >
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-black text-gray-900 uppercase tracking-wider">
                      These Sound a Bit Off
                    </span>
                    <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-gray-100 text-gray-600">
                      {soundsOff.length}
                    </span>
                  </div>
                  {openSoundsOff ? <ChevronUp className="w-4 h-4 text-gray-500" /> : <ChevronDown className="w-4 h-4 text-gray-500" />}
                </button>

                {openSoundsOff && (
                  <div className="p-5 pt-0 space-y-3 border-t border-gray-100">
                    {soundsOff.map((err, i) => (
                      <div key={i} className="p-3.5 rounded-xl bg-gray-50 space-y-1">
                        <div className="flex items-center gap-2 flex-wrap text-xs sm:text-sm">
                          <span className="line-through text-gray-500">"{err.said}"</span>
                          <span className="text-gray-400">→</span>
                          <span className="font-bold text-gray-900">"{err.correct}"</span>
                        </div>
                        {err.detail && <p className="text-[11px] text-gray-500">{err.detail}</p>}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Tier 3: Small Things (Collapsible) */}
            {smallThings.length > 0 && (
              <div className="bg-white rounded-2xl border border-gray-200/80 overflow-hidden shadow-xs">
                <button
                  onClick={() => setOpenSmallThings((prev) => !prev)}
                  className="w-full p-5 flex items-center justify-between text-left hover:bg-gray-50 transition cursor-pointer"
                >
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-black text-gray-900 uppercase tracking-wider">
                      Small Things
                    </span>
                    <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-gray-100 text-gray-600">
                      {smallThings.length}
                    </span>
                  </div>
                  {openSmallThings ? <ChevronUp className="w-4 h-4 text-gray-500" /> : <ChevronDown className="w-4 h-4 text-gray-500" />}
                </button>

                {openSmallThings && (
                  <div className="p-5 pt-0 space-y-3 border-t border-gray-100">
                    {smallThings.map((err, i) => (
                      <div key={i} className="p-3.5 rounded-xl bg-gray-50 space-y-1">
                        <div className="flex items-center gap-2 flex-wrap text-xs sm:text-sm">
                          <span className="text-gray-500">"{err.said}"</span>
                          <span className="text-gray-400">→</span>
                          <span className="font-bold text-gray-900">"{err.correct}"</span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* ── 4. Cumulative "My Mistakes" Mastery Ladder ── */}
        {activeMistakes.length > 0 && (
          <div className="space-y-4">
            <div>
              <h3 className="text-lg font-black text-[#1a0a3c] tracking-tight">
                Cumulative Mistake Mastery
              </h3>
              <p className="text-xs text-gray-500 font-medium mt-0.5">
                Track your 5-step confidence ladder on repeating error patterns
              </p>
            </div>

            <div className="space-y-3">
              {activeMistakes.map((m, i) => (
                <div
                  key={i}
                  className="bg-white p-4 sm:p-5 rounded-2xl border border-gray-200 shadow-xs flex items-center justify-between gap-4"
                >
                  <div className="space-y-1 min-w-0 flex-1">
                    <div className="flex items-center gap-2 flex-wrap text-sm">
                      <span className="line-through text-gray-500 font-medium">
                        "{m.said}"
                      </span>
                      <span className="text-gray-400">→</span>
                      <span className="font-bold text-gray-900">
                        "{m.correct}"
                      </span>
                    </div>
                    {m.detail && <p className="text-[11px] text-gray-500">{m.detail}</p>}
                  </div>

                  <div className="flex items-center gap-4 shrink-0">
                    <div className="text-right space-y-1">
                      <ConfidenceLadder dots={m.confidenceDots} />
                      <span className="text-[10px] font-bold text-gray-400 block">
                        {m.countThisWeek}× this week
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ── 5. Fixed Mistakes ── */}
        {fixedMistakes.length > 0 && (
          <div className="space-y-3 pt-4 border-t border-gray-200">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-5 h-5 text-emerald-500" />
              <h3 className="text-base font-black text-gray-900">
                Fixed Mistakes ({fixedMistakes.length})
              </h3>
            </div>
            <p className="text-xs text-gray-500">
              You haven't made these errors in 3+ sessions. Permanent mastery achieved!
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {fixedMistakes.map((m, i) => (
                <div
                  key={i}
                  className="p-3.5 rounded-xl bg-emerald-50/60 border border-emerald-200/80 flex items-center gap-3 text-xs"
                >
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <div className="truncate">
                    <span className="text-gray-500 line-through mr-1.5">"{m.said}"</span>
                    <span className="font-bold text-emerald-950">"{m.correct}"</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ── 6. What Next? Action Cards ── */}
        <div className="space-y-4 pt-4 border-t border-gray-200">
          <h3 className="text-lg font-black text-[#1a0a3c] tracking-tight">
            What Next?
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {/* Card 1: Repeat / Practise */}
            <div
              onClick={() => navigate("/assessment")}
              className="bg-white p-5 rounded-2xl border border-gray-200/80 hover:border-black transition-all cursor-pointer space-y-3 shadow-xs group"
            >
              <div className="w-9 h-9 rounded-xl bg-gray-100 group-hover:bg-black group-hover:text-white flex items-center justify-center text-gray-700 transition-colors">
                <RotateCcw className="w-4 h-4" />
              </div>
              <div>
                <h4 className="text-sm font-bold text-gray-900 group-hover:text-black">
                  Practice Next Chapter
                </h4>
                <p className="text-xs text-gray-500 mt-1">
                  Continue your speaking practice path with Ravi.
                </p>
              </div>
            </div>

            {/* Card 2: Academic Curriculum & Topic Chat */}
            <div
              onClick={() => navigate("/modules")}
              className="bg-white p-5 rounded-2xl border border-gray-200/80 hover:border-black transition-all cursor-pointer space-y-3 shadow-xs group"
            >
              <div className="w-9 h-9 rounded-xl bg-indigo-50 group-hover:bg-indigo-600 group-hover:text-white text-indigo-700 flex items-center justify-center transition-colors">
                <ArrowRight className="w-4 h-4" />
              </div>
              <div>
                <h4 className="text-sm font-bold text-gray-900 group-hover:text-black">
                  Topic Chat & Curriculum
                </h4>
                <p className="text-xs text-gray-500 mt-1">
                  Chat on business, grammar, and daily topics.
                </p>
              </div>
            </div>

            {/* Card 3: Free Voice Practice */}
            <div
              onClick={() => navigate("/assessment/free_practice/free_talk")}
              className="bg-white p-5 rounded-2xl border border-gray-200/80 hover:border-black transition-all cursor-pointer space-y-3 shadow-xs group"
            >
              <div className="w-9 h-9 rounded-xl bg-purple-50 group-hover:bg-purple-600 group-hover:text-white text-purple-700 flex items-center justify-center transition-colors">
                <Sparkles className="w-4 h-4" />
              </div>
              <div>
                <h4 className="text-sm font-bold text-gray-900 group-hover:text-black">
                  Free Voice Practice
                </h4>
                <p className="text-xs text-gray-500 mt-1">
                  Speak about anything you want with your AI tutor.
                </p>
              </div>
            </div>
          </div>
        </div>

      </div>
    </DashboardLayout>
  );
};

export default FluencyDashboard;
