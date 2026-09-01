import React, { useEffect, useState } from "react";
import { DashboardLayout } from "@/layouts/DashboardLayout";
import { useNavigate } from "react-router-dom";
import {
  Play,
  Briefcase,
  MessageCircle,
  PenLine,
  Volume2,
  Sparkles,
  ChevronRight,
  AlertTriangle,
  Clock,
  ArrowRight,
  Loader2,
} from "lucide-react";
import { getCurrentUser } from "@/lib/api/auth";
import { TRACKS, TrackDef, getTrack, getChapter } from "@/lib/course-catalog";
import { getDashboardData, type DashboardData } from "@/lib/api/voice-sessions";
import { fetchFluencyModules, FluencyModule } from "@/lib/api/modules";

const ICON_MAP: Record<string, React.FC<{ className?: string }>> = {
  Briefcase,
  MessageCircle,
  PenLine,
  Volume2,
  Sparkles,
};

/** Tiny inline sparkline bar chart */
const MiniSparkline: React.FC<{ values: number[]; color?: string }> = ({
  values,
  color = "#7C3AED",
}) => {
  const max = Math.max(...values, 1);
  return (
    <div className="flex items-end gap-[3px] h-8">
      {values.map((v, i) => (
        <div
          key={i}
          className="w-[6px] rounded-sm transition-all"
          style={{
            height: `${Math.max(4, (v / max) * 100)}%`,
            backgroundColor: i === values.length - 1 ? color : `${color}66`,
          }}
        />
      ))}
    </div>
  );
};

export const Dashboard: React.FC = () => {
  const navigate = useNavigate();
  const user = getCurrentUser();
  const [data, setData] = useState<DashboardData | null>(null);
  const [modules, setModules] = useState<FluencyModule[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      getDashboardData().catch(() => null),
      fetchFluencyModules().catch(() => [])
    ]).then(([d, mods]) => {
      setData(d);
      setModules(mods);
      setLoading(false);
    }).catch(() => setLoading(false));
  }, []);

  const firstName = user?.name ? user.name.split(" ")[0] : "Learner";
  const hasSessions = data && data.totalSessions > 0;

  return (
    <DashboardLayout title="Home">
      <div className="space-y-7 max-w-4xl mx-auto pb-16">
        {/* Welcome */}
        <div>
          <h2 className="text-3xl font-extrabold text-[#1a0a3c] tracking-tight">
            Hi {firstName},
          </h2>
          <p className="text-sm font-medium text-gray-500 mt-0.5">
            {hasSessions
              ? `${data.totalSessions} sessions · ${data.totalMinutes} minutes practised`
              : "Start your first speaking practice to track progress"}
          </p>
        </div>

        {loading && (
          <div className="flex items-center justify-center py-10">
            <Loader2 className="w-5 h-5 animate-spin text-purple-600" />
          </div>
        )}

        {/* ── Continue Where You Left Off ── */}
        {hasSessions && data.continueSession && (
          <div
            onClick={() =>
              navigate(
                `/assessment/${data.continueSession!.trackKey}/${data.continueSession!.chapterKey}`
              )
            }
            className="relative bg-gradient-to-br from-zinc-900 via-zinc-900 to-black text-white rounded-2xl p-5 sm:p-6 border border-zinc-800 shadow-lg cursor-pointer group hover:border-purple-500/50 transition-all overflow-hidden"
          >
            <div className="absolute top-0 right-0 w-32 h-32 bg-purple-600/10 rounded-full blur-3xl" />
            <div className="relative flex items-center justify-between gap-4">
              <div className="space-y-1.5">
                <span className="text-[10px] font-extrabold uppercase tracking-widest text-purple-300">
                  Continue where you left off
                </span>
                <h3 className="text-lg sm:text-xl font-black">
                  {getTrack(data.continueSession.trackKey)?.name ||
                    data.continueSession.trackKey}
                </h3>
                <p className="text-xs text-zinc-400 font-medium">
                  {getChapter(
                    data.continueSession.trackKey,
                    data.continueSession.chapterKey
                  )?.title || data.continueSession.chapterKey}
                </p>
              </div>
              <button className="shrink-0 w-12 h-12 rounded-full bg-white text-black flex items-center justify-center shadow-md group-hover:scale-110 transition-transform">
                <Play className="w-5 h-5 fill-current ml-0.5" />
              </button>
            </div>
          </div>
        )}

        {/* ── Today's Summary (if spoken today) ── */}
        {hasSessions && data.todayMinutes > 0 && (
          <div className="bg-white rounded-2xl p-5 sm:p-6 border border-gray-200/80 shadow-xs space-y-3">
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <h3 className="text-xl sm:text-2xl font-black text-gray-900">
                  You spoke for {data.todayMinutes}{" "}
                  {data.todayMinutes === 1 ? "minute" : "minutes"} today.
                </h3>
                {data.lastSessionMinutes > 0 && (
                  <p className="text-sm text-gray-500 font-medium">
                    {data.todayMinutes > data.lastSessionMinutes
                      ? `That's ${data.todayMinutes - data.lastSessionMinutes} ${data.todayMinutes - data.lastSessionMinutes === 1 ? "minute" : "minutes"} more than last time.`
                      : data.todayMinutes === data.lastSessionMinutes
                        ? "Same as last time — keep it consistent!"
                        : `Last session was ${data.lastSessionMinutes} minutes.`}
                  </p>
                )}
              </div>
              {data.recentSessionMinutes.length > 1 && (
                <MiniSparkline values={data.recentSessionMinutes} />
              )}
            </div>
          </div>
        )}

        {/* ── Curriculum Modules & Topic Chat Scenarios ── */}
        {modules.length > 0 && (
          <div className="space-y-4">
            <div className="flex items-center justify-between px-1">
              <div>
                <h3 className="text-xl sm:text-2xl font-black text-[#1a0a3c] tracking-tight">
                  Academic Curriculum & Topic Chat
                </h3>
                <p className="text-xs text-gray-500 font-medium mt-0.5">
                  Pick a subject chapter to chat with your AI tutor and practice key concepts
                </p>
              </div>
              <button
                onClick={() => navigate("/modules")}
                className="text-xs font-bold text-purple-600 hover:text-purple-800 flex items-center gap-1 transition-colors cursor-pointer shrink-0"
              >
                View all <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {modules.map((mod) => (
                <div
                  key={mod.id}
                  onClick={() => navigate(`/subjects/${mod.code || mod.id}`)}
                  className="bg-gradient-to-br from-zinc-900 via-zinc-900 to-black text-white rounded-2xl p-6 border border-zinc-800 shadow-md hover:border-purple-500/50 transition-all cursor-pointer flex flex-col justify-between h-full group"
                >
                  <div className="space-y-4">
                    {/* Category Header */}
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-extrabold uppercase tracking-widest text-zinc-400 bg-white/10 px-2.5 py-0.5 rounded-full backdrop-blur-md">
                        {mod.category || "ACADEMIC"}
                      </span>
                      <span className="text-xs text-zinc-400 font-semibold">
                        {mod.scenariosCount || mod.scenarios?.length || 4} Scenarios
                      </span>
                    </div>

                    {/* Module Title */}
                    <div>
                      <h4 className="text-lg font-black text-white group-hover:text-purple-200 transition-colors leading-tight">
                        {mod.title}
                      </h4>
                      {mod.description && (
                        <p className="text-xs text-zinc-400 font-medium line-clamp-2 mt-1">
                          {mod.description}
                        </p>
                      )}
                    </div>

                    {/* Progress Bar */}
                    <div className="space-y-1.5 pt-1">
                      <div className="flex items-center justify-between text-xs font-bold">
                        <span className="text-zinc-400 uppercase tracking-wider text-[10px]">Progress:</span>
                        <span className="text-white font-extrabold">{mod.progressPercent || 0}%</span>
                      </div>
                      <div className="h-1.5 w-full bg-white/10 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-gradient-to-r from-purple-400 to-purple-200 transition-all duration-700"
                          style={{ width: `${mod.progressPercent || 0}%` }}
                        />
                      </div>
                    </div>
                  </div>

                  {/* CTA Button */}
                  <div className="pt-5">
                    <button className="w-full bg-white hover:bg-zinc-200 text-black font-extrabold text-xs h-10 rounded-xl flex items-center justify-center gap-1.5 shadow-md transition-all group-hover:scale-[1.02] cursor-pointer">
                      <Play className="w-3.5 h-3.5 fill-current" /> Start Topic Chat <ChevronRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ── Spoken Practice Tracks ── */}
        <div className="space-y-3 pt-2">
          <div className="flex items-center justify-between px-1">
            <div>
              <h3 className="text-lg font-black text-[#1a0a3c] tracking-tight">
                Spoken English Voice Tracks
              </h3>
              <p className="text-xs text-gray-500 font-medium mt-0.5">
                Real-time voice practice with Ravi — speech, grammar & pronunciation
              </p>
            </div>
            <button
              onClick={() => navigate("/assessment")}
              className="text-xs font-bold text-purple-600 hover:text-purple-800 flex items-center gap-1 transition-colors cursor-pointer shrink-0"
            >
              All tracks <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {TRACKS.map((track: TrackDef) => {
              const IconComponent = ICON_MAP[track.icon] || MessageCircle;
              return (
                <div
                  key={track.key}
                  onClick={() => navigate(`/assessment/${track.key}`)}
                  className="bg-white rounded-2xl p-4 sm:p-5 border border-gray-200/80 hover:border-gray-400 transition-all cursor-pointer flex items-center gap-4 group shadow-xs"
                >
                  <div
                    className="w-10 h-10 rounded-xl flex items-center justify-center text-white shrink-0 shadow-sm"
                    style={{ backgroundColor: track.color }}
                  >
                    <IconComponent className="w-5 h-5" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h4 className="text-sm font-bold text-gray-900 group-hover:text-black truncate">
                      {track.name}
                    </h4>
                    <p className="text-[11px] text-gray-500 font-medium truncate">
                      {track.chapters.length}{" "}
                      {track.chapters.length === 1 ? "chapter" : "chapters"}
                    </p>
                  </div>
                  <ChevronRight className="w-4 h-4 text-gray-400 group-hover:text-black shrink-0 transition-colors" />
                </div>
              );
            })}

            {/* My Mistakes tile */}
            <div
              onClick={() => navigate("/mistakes")}
              className="bg-white rounded-2xl p-4 sm:p-5 border border-gray-200/80 hover:border-amber-400 transition-all cursor-pointer flex items-center gap-4 group shadow-xs"
            >
              <div className="w-10 h-10 rounded-xl flex items-center justify-center bg-amber-500 text-white shrink-0 shadow-sm">
                <AlertTriangle className="w-5 h-5" />
              </div>
              <div className="flex-1 min-w-0">
                <h4 className="text-sm font-bold text-gray-900 group-hover:text-black truncate">
                  My Mistakes
                </h4>
                <p className="text-[11px] text-gray-500 font-medium truncate">
                  {data?.topMistakeCount
                    ? `${data.topMistakeCount} patterns tracked`
                    : "Track your error patterns"}
                </p>
              </div>
              <ChevronRight className="w-4 h-4 text-gray-400 group-hover:text-amber-600 shrink-0 transition-colors" />
            </div>
          </div>
        </div>

        {/* ── My Mistakes Teaser ── */}
        {hasSessions && data.topMistakes && data.topMistakes.length > 0 && (
          <div className="bg-white rounded-2xl p-5 sm:p-6 border border-gray-200/80 shadow-xs space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-amber-500" />
                <h3 className="text-sm font-extrabold uppercase tracking-wider text-gray-500">
                  Top Mistakes This Week
                </h3>
              </div>
              <button
                onClick={() => navigate("/mistakes")}
                className="text-xs font-bold text-purple-600 hover:text-purple-800 flex items-center gap-1 transition-colors cursor-pointer"
              >
                View all <ArrowRight className="w-3 h-3" />
              </button>
            </div>

            <div className="space-y-2.5">
              {data.topMistakes.map((mistake, i) => (
                <div
                  key={i}
                  className="flex items-center justify-between p-3 rounded-xl bg-gray-50 border border-gray-100"
                >
                  <div className="flex items-center gap-2 flex-wrap text-sm min-w-0">
                    <span className="line-through text-gray-500 font-medium truncate">
                      "{mistake.said}"
                    </span>
                    <span className="text-gray-400">→</span>
                    <span className="font-bold text-gray-900 truncate">
                      "{mistake.correct}"
                    </span>
                  </div>
                  <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-amber-100 text-amber-700 shrink-0 ml-2">
                    {mistake.countThisWeek}× this week
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ── Quick Stats (for users with history) ── */}
        {hasSessions && (
          <div className="grid grid-cols-2 gap-3">
            <div className="bg-white rounded-2xl p-4 border border-gray-200/80 shadow-xs text-center space-y-1">
              <Clock className="w-5 h-5 text-purple-600 mx-auto" />
              <div className="text-2xl font-black text-gray-900">
                {data.totalMinutes}
              </div>
              <p className="text-[11px] text-gray-500 font-medium">
                Minutes Practised
              </p>
            </div>
            <div className="bg-white rounded-2xl p-4 border border-gray-200/80 shadow-xs text-center space-y-1">
              <MessageCircle className="w-5 h-5 text-emerald-600 mx-auto" />
              <div className="text-2xl font-black text-gray-900">
                {data.totalSessions}
              </div>
              <p className="text-[11px] text-gray-500 font-medium">
                Practice Sessions
              </p>
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
};

export default Dashboard;
