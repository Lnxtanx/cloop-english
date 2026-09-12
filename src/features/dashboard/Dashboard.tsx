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
  color = "#34d399",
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
            backgroundColor: i === values.length - 1 ? color : `${color}40`,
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
      fetchFluencyModules().catch(() => []),
    ])
      .then(([d, mods]) => {
        setData(d);
        setModules(mods);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  const firstName = user?.name ? user.name.split(" ")[0] : "vivek";
  const hasSessions = (data && data.totalSessions > 0) || false;

  return (
    <DashboardLayout title="Home">
      <div className="max-w-3xl mx-auto space-y-5 sm:space-y-6 pb-16 sm:pb-24 text-slate-100 font-['Plus_Jakarta_Sans','Inter',system-ui,sans-serif]">
        
        {/* ── 1. Header with greeting, subtitle, and learner badge ── */}
        <div className="pt-1 space-y-1 sm:space-y-1.5">
          <h1 className="text-2xl sm:text-4xl font-extrabold text-white tracking-tight flex items-center gap-2">
            <span>Hi {firstName}</span>
            <span className="inline-block animate-wave origin-[70%_70%]">👋</span>
          </h1>
          <p className="text-xs sm:text-base text-[#8ea096] font-medium leading-relaxed">
            {hasSessions
              ? `${data?.totalSessions} sessions · ${data?.totalMinutes} minutes practised so far`
              : "Pick up where you left off — and continue your English fluency journey."}
          </p>
          <div className="pt-0.5">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 sm:px-3 sm:py-1 rounded-full bg-[#16241c] text-[#7d9387] border border-[#22362a] text-[10px] sm:text-[11px] font-bold tracking-wider uppercase">
              <span className="w-1.5 h-1.5 rounded-full bg-[#526b5d]" />
              {hasSessions ? "ACTIVE LEARNER" : "READY TO PRACTISE"}
            </span>
          </div>
        </div>

        {loading && (
          <div className="flex items-center justify-center py-10">
            <Loader2 className="w-6 h-6 animate-spin text-[#34d399]" />
          </div>
        )}

        {/* ── 2. Continue Where You Left Off ── */}
        {data?.continueSession ? (
          <div
            onClick={() =>
              navigate(
                `/assessment/${data.continueSession!.trackKey}/${data.continueSession!.chapterKey}`
              )
            }
            className="bg-[#14201a] border border-[#1e2f25] rounded-2xl sm:rounded-3xl p-4 sm:p-6 shadow-sm hover:border-[#2b4234] transition-all cursor-pointer group flex items-center justify-between gap-3 sm:gap-4"
          >
            <div className="space-y-0.5 sm:space-y-1 min-w-0">
              <span className="text-[10px] sm:text-[11px] font-black uppercase tracking-widest text-[#34d399] block">
                CONTINUE WHERE YOU LEFT OFF
              </span>
              <h3 className="text-lg sm:text-2xl font-black text-white tracking-tight group-hover:text-[#34d399] transition-colors truncate">
                {getTrack(data.continueSession.trackKey)?.name ||
                  data.continueSession.trackKey}
              </h3>
              <p className="text-xs sm:text-sm text-[#8ea096] font-medium truncate">
                {getChapter(
                  data.continueSession.trackKey,
                  data.continueSession.chapterKey
                )?.title || data.continueSession.chapterKey}
              </p>
            </div>

            <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-full bg-white text-[#0a6644] flex items-center justify-center shadow-md group-hover:scale-110 group-hover:bg-emerald-50 transition-all shrink-0">
              <Play className="w-4 h-4 sm:w-5 sm:h-5 fill-current ml-0.5" />
            </div>
          </div>
        ) : (
          <div
            onClick={() => navigate("/assessment/talk-to-people-everyday")}
            className="bg-[#14201a] border border-[#1e2f25] rounded-2xl sm:rounded-3xl p-4 sm:p-6 shadow-sm hover:border-[#2b4234] transition-all cursor-pointer group flex items-center justify-between gap-3 sm:gap-4"
          >
            <div className="space-y-0.5 sm:space-y-1 min-w-0">
              <span className="text-[10px] sm:text-[11px] font-black uppercase tracking-widest text-[#34d399] block">
                CONTINUE WHERE YOU LEFT OFF
              </span>
              <h3 className="text-lg sm:text-2xl font-black text-white tracking-tight group-hover:text-[#34d399] transition-colors truncate">
                Practice for a Job Interview
              </h3>
              <p className="text-xs sm:text-sm text-[#8ea096] font-medium truncate">
                Getting Ready
              </p>
            </div>

            <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-full bg-white text-[#0a6644] flex items-center justify-center shadow-md group-hover:scale-110 group-hover:bg-emerald-50 transition-all shrink-0">
              <Play className="w-4 h-4 sm:w-5 sm:h-5 fill-current ml-0.5" />
            </div>
          </div>
        )}

        {/* ── 3. Quick Stats (matching Fluency Dashboard stat cards) ── */}
        <div className="grid grid-cols-3 gap-2 sm:gap-4">
          <div className="bg-[#14201a] border border-[#1e2f25] rounded-xl sm:rounded-3xl p-3 sm:p-5 shadow-sm hover:border-[#2b4234] transition-colors">
            <div className="text-xl sm:text-3xl font-black text-white">
              {data?.totalSessions ? Math.max(data.totalSessions, 2) : 2}
            </div>
            <div className="text-[11px] sm:text-sm text-[#8ea096] font-medium mt-0.5 sm:mt-1 flex items-center gap-1">
              <span>sessions</span>
              <span className="text-xs sm:text-sm">🔥</span>
            </div>
          </div>

          <div className="bg-[#14201a] border border-[#1e2f25] rounded-xl sm:rounded-3xl p-3 sm:p-5 shadow-sm hover:border-[#2b4234] transition-colors">
            <div className="text-xl sm:text-3xl font-black text-white">
              {data?.totalMinutes || 0}
            </div>
            <div className="text-[11px] sm:text-sm text-[#8ea096] font-medium mt-0.5 sm:mt-1 truncate">
              mins practised
            </div>
          </div>

          <div className="bg-[#14201a] border border-[#1e2f25] rounded-xl sm:rounded-3xl p-3 sm:p-5 shadow-sm hover:border-[#2b4234] transition-colors">
            <div className="text-xl sm:text-3xl font-black text-white">
              A1
            </div>
            <div className="text-[11px] sm:text-sm text-[#8ea096] font-medium mt-0.5 sm:mt-1 truncate">
              your level now
            </div>
          </div>
        </div>

        {/* ── 4. Academic Curriculum & Topic Chat ── */}
        {modules.length > 0 && (
          <div className="space-y-3 pt-1">
            <div className="flex items-center justify-between px-1">
              <div className="flex items-center gap-2 text-xs font-black uppercase tracking-wider text-[#7f978a]">
                <span className="text-sm">💬</span>
                <span>Academic Curriculum & Topic Chat</span>
              </div>
              <button
                onClick={() => navigate("/modules")}
                className="text-xs font-bold text-[#34d399] hover:text-[#6ee7b7] flex items-center gap-1 transition-colors cursor-pointer"
              >
                View all <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {modules.map((mod) => (
                <div
                  key={mod.id}
                  onClick={() => navigate(`/subjects/${mod.code || mod.id}`)}
                  className="bg-[#14201a] border border-[#1e2f25] rounded-2xl sm:rounded-3xl p-5 sm:p-6 shadow-sm hover:border-[#2b4234] transition-all cursor-pointer flex flex-col justify-between h-full group"
                >
                  <div className="space-y-3.5">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-bold uppercase tracking-widest text-[#7d9387] bg-[#16241c] border border-[#22362a] px-2.5 py-0.5 rounded-full">
                        {mod.category || "ACADEMIC"}
                      </span>
                      <span className="text-xs text-[#8ea096] font-medium">
                        {mod.scenariosCount || mod.scenarios?.length || 4} Scenarios
                      </span>
                    </div>

                    <div>
                      <h4 className="text-lg font-black text-white group-hover:text-[#34d399] transition-colors leading-tight">
                        {mod.title}
                      </h4>
                      {mod.description && (
                        <p className="text-xs text-[#8ea096] font-normal line-clamp-2 mt-1.5 leading-relaxed">
                          {mod.description}
                        </p>
                      )}
                    </div>

                    <div className="space-y-1.5 pt-1">
                      <div className="flex items-center justify-between text-xs font-bold">
                        <span className="text-[#8ea096] uppercase tracking-wider text-[10px]">
                          Progress:
                        </span>
                        <span className="text-white font-extrabold">
                          {mod.progressPercent || 0}%
                        </span>
                      </div>
                      <div className="h-1.5 w-full bg-[#1e2f25] rounded-full overflow-hidden">
                        <div
                          className="h-full bg-[#34d399] rounded-full transition-all duration-700"
                          style={{ width: `${mod.progressPercent || 0}%` }}
                        />
                      </div>
                    </div>
                  </div>

                  <div className="pt-5">
                    <button className="w-full bg-[#182c22] hover:bg-[#223d2f] text-[#34d399] border border-[#234332] font-bold text-xs h-10 rounded-full flex items-center justify-center gap-1.5 shadow-sm transition-all group-hover:scale-[1.01] cursor-pointer">
                      <Play className="w-3.5 h-3.5 fill-current" /> Start Topic Chat{" "}
                      <ChevronRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ── 5. Spoken English Voice Tracks ── */}
        <div className="space-y-3 pt-1">
          <div className="flex items-center justify-between px-1">
            <div className="flex items-center gap-2 text-xs font-black uppercase tracking-wider text-[#7f978a]">
              <span className="text-sm">🎙️</span>
              <span>Spoken English Voice Tracks</span>
            </div>
            <button
              onClick={() => navigate("/assessment")}
              className="text-xs font-bold text-[#34d399] hover:text-[#6ee7b7] flex items-center gap-1 transition-colors cursor-pointer"
            >
              All tracks <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
            {TRACKS.map((track: TrackDef) => {
              const IconComponent = ICON_MAP[track.icon] || MessageCircle;
              return (
                <div
                  key={track.key}
                  onClick={() => navigate(`/assessment/${track.key}`)}
                  className="bg-[#14201a] border border-[#1e2f25] rounded-2xl sm:rounded-3xl p-4 sm:p-5 hover:border-[#2b4234] transition-all cursor-pointer flex items-center gap-4 group shadow-sm"
                >
                  <div
                    className="w-10 h-10 rounded-xl flex items-center justify-center text-white shrink-0 shadow-sm"
                    style={{ backgroundColor: track.color }}
                  >
                    <IconComponent className="w-5 h-5" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h4 className="text-sm sm:text-base font-bold text-white group-hover:text-[#34d399] truncate transition-colors">
                      {track.name}
                    </h4>
                    <p className="text-[11px] sm:text-xs text-[#8ea096] font-medium truncate mt-0.5">
                      {track.chapters.length}{" "}
                      {track.chapters.length === 1 ? "chapter" : "chapters"}
                    </p>
                  </div>
                  <ChevronRight className="w-4 h-4 text-[#60796b] group-hover:text-white shrink-0 transition-colors" />
                </div>
              );
            })}

            {/* My Mistakes tile */}
            <div
              onClick={() => navigate("/mistakes")}
              className="bg-[#14201a] border border-[#1e2f25] rounded-2xl sm:rounded-3xl p-4 sm:p-5 hover:border-amber-400/50 transition-all cursor-pointer flex items-center gap-4 group shadow-sm"
            >
              <div className="w-10 h-10 rounded-xl flex items-center justify-center bg-amber-500 text-white shrink-0 shadow-sm">
                <AlertTriangle className="w-5 h-5" />
              </div>
              <div className="flex-1 min-w-0">
                <h4 className="text-sm sm:text-base font-bold text-white group-hover:text-amber-400 truncate transition-colors">
                  My Mistakes
                </h4>
                <p className="text-[11px] sm:text-xs text-[#8ea096] font-medium truncate mt-0.5">
                  {data?.topMistakeCount
                    ? `${data.topMistakeCount} patterns tracked`
                    : "Track your error patterns"}
                </p>
              </div>
              <ChevronRight className="w-4 h-4 text-[#60796b] group-hover:text-amber-400 shrink-0 transition-colors" />
            </div>
          </div>
        </div>

        {/* ── 6. Top Mistakes This Week ── */}
        {hasSessions && data?.topMistakes && data.topMistakes.length > 0 && (
          <div className="space-y-3 pt-1">
            <div className="flex items-center justify-between px-1">
              <div className="flex items-center gap-2 text-xs font-black uppercase tracking-wider text-[#7f978a]">
                <span className="text-sm">⚠️</span>
                <span>Top Mistakes This Week</span>
              </div>
              <button
                onClick={() => navigate("/mistakes")}
                className="text-xs font-bold text-[#34d399] hover:text-[#6ee7b7] flex items-center gap-1 transition-colors cursor-pointer"
              >
                View all <ArrowRight className="w-3 h-3" />
              </button>
            </div>

            <div className="bg-[#1c1613] border border-[#382a20] rounded-2xl sm:rounded-3xl p-5 sm:p-6 space-y-3 shadow-sm">
              <div className="space-y-2.5">
                {data.topMistakes.map((mistake, i) => (
                  <div
                    key={i}
                    className="flex items-center justify-between p-3 rounded-xl bg-[#241c17] border border-[#382a20]"
                  >
                    <div className="flex items-center gap-2 flex-wrap text-sm min-w-0">
                      <span className="line-through text-[#8ea096] font-medium truncate">
                        "{mistake.said}"
                      </span>
                      <span className="text-[#60796b]">→</span>
                      <span className="font-bold text-white truncate">
                        "{mistake.correct}"
                      </span>
                    </div>
                    <span className="text-xs font-black uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-amber-950/80 text-amber-300 border border-amber-800/60 shrink-0 ml-2">
                      ••• {mistake.countThisWeek}× this week
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

      </div>
    </DashboardLayout>
  );
};

export default Dashboard;
