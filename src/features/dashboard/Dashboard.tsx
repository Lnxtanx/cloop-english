import React from "react";
import { DashboardLayout } from "@/layouts/DashboardLayout";
import { useNavigate } from "react-router-dom";
import { 
  BookOpen, 
  Play, 
  Briefcase, 
  MessageCircle, 
  PenLine, 
  Volume2, 
  Sparkles,
  ChevronRight
} from "lucide-react";
import { getCurrentUser } from "@/lib/api/auth";
import { TRACKS, TrackDef } from "@/lib/course-catalog";

const ICON_MAP: Record<string, React.FC<{ className?: string }>> = {
  Briefcase,
  MessageCircle,
  PenLine,
  Volume2,
  Sparkles,
};

export const Dashboard: React.FC = () => {
  const navigate = useNavigate();
  const user = getCurrentUser();

  return (
    <DashboardLayout title="Dashboard">
      <div className="space-y-8 max-w-6xl mx-auto pb-12">
        {/* Welcome Header */}
        <div>
          <h2 className="text-3xl font-extrabold text-[#1a0a3c] tracking-tight">
            Hi {user?.name ? user.name.split(" ")[0] : "Learner"},
          </h2>
          <p className="text-base font-semibold text-gray-700 mt-1">
            <span>Your English Fluency Dashboard</span>
            {user?.targetGoal && <span> | Goal: {user.targetGoal}</span>}
          </p>
        </div>

        {/* Learning Progress Overview Title */}
        <div className="space-y-6">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-zinc-100 flex items-center justify-center">
              <BookOpen className="w-5 h-5 text-black" />
            </div>
            <h3 className="text-2xl font-extrabold text-[#1a0a3c]">Learning & Speaking Tracks</h3>
          </div>

          {/* Cards Grid: 2 Cards per Row */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {TRACKS.map((track: TrackDef) => {
              const IconComponent = ICON_MAP[track.icon] || MessageCircle;

              return (
                <div
                  key={track.key}
                  onClick={() => navigate(`/modules`)}
                  className="bg-gradient-to-br from-zinc-900 via-zinc-900 to-black text-white rounded-3xl p-7 border border-zinc-800 shadow-xl hover:border-black transition-all cursor-pointer flex flex-col justify-between h-full group"
                >
                  <div className="space-y-5">
                    {/* Category Header */}
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2.5">
                        <div
                          className="w-8 h-8 rounded-lg flex items-center justify-center text-white text-xs shadow-sm"
                          style={{ backgroundColor: track.color }}
                        >
                          <IconComponent className="w-4 h-4" />
                        </div>
                        <span className="text-[10px] font-extrabold uppercase tracking-widest text-zinc-400 bg-white/10 px-2.5 py-0.5 rounded-full backdrop-blur-md">
                          COURSE TRACK
                        </span>
                      </div>
                      <span className="text-xs text-zinc-400 font-semibold">{track.chapters.length} Chapters</span>
                    </div>

                    {/* Module Title */}
                    <h4 className="text-2xl font-black text-white group-hover:text-zinc-200 transition-colors leading-tight">
                      {track.name}
                    </h4>
                    <p className="text-xs text-zinc-400 font-medium line-clamp-2">
                      {track.subtitle}
                    </p>

                    {/* Chapters Count */}
                    <div className="flex items-center justify-between text-xs pt-1 border-t border-zinc-800">
                      <span className="font-bold text-zinc-400 uppercase tracking-tighter text-[11px]">CHAPTERS:</span>
                      <span className="font-bold text-white">{track.chapters.length} available</span>
                    </div>
                  </div>

                  {/* CTA Button */}
                  <div className="pt-6">
                    <button className="w-full bg-white hover:bg-zinc-200 text-black font-extrabold text-xs sm:text-sm h-12 rounded-2xl flex items-center justify-center gap-2 shadow-lg shadow-black/20 transition-all group-hover:scale-[1.02] cursor-pointer">
                      <Play className="w-4 h-4 fill-current" /> Start Practice Sessions <ChevronRight className="w-4 h-4" />
                    </button>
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

export default Dashboard;
