import React from "react";
import { DashboardLayout } from "@/layouts/DashboardLayout";
import { useNavigate } from "react-router-dom";
import {
  Briefcase,
  MessageCircle,
  PenLine,
  Volume2,
  Sparkles,
  ArrowRight,
  Mic,
  Radio,
} from "lucide-react";
import { TRACKS, TrackDef } from "@/lib/course-catalog";

const ICON_MAP: Record<string, React.FC<{ className?: string }>> = {
  Briefcase,
  MessageCircle,
  PenLine,
  Volume2,
  Sparkles,
};

export const VoiceTracksView: React.FC = () => {
  const navigate = useNavigate();

  return (
    <DashboardLayout title="Practice Spoken English">
      <div className="max-w-3xl mx-auto space-y-5 sm:space-y-6 pb-16 sm:pb-24 text-slate-100 font-['Plus_Jakarta_Sans','Inter',system-ui,sans-serif]">
        
        {/* Header */}
        <div className="pt-1 space-y-1 sm:space-y-1.5">
          <h1 className="text-2xl sm:text-4xl font-extrabold text-white tracking-tight flex items-center gap-2">
            <span>Speaking Assessment & Practice</span>
          </h1>
          <p className="text-xs sm:text-base text-[#8ea096] font-medium leading-relaxed">
            Choose a voice track below to practice live conversations with your AI coach, Cloop. Speak naturally, get gentle guidance, and build fluency.
          </p>
          <div className="pt-0.5">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 sm:px-3 sm:py-1 rounded-full bg-[#16241c] text-[#7d9387] border border-[#22362a] text-[10px] sm:text-[11px] font-bold tracking-wider uppercase">
              <Radio className="w-3 h-3 text-[#34d399] animate-pulse" />
              REALTIME AI SPOKEN COACH
            </span>
          </div>
        </div>

        {/* 5 Track Cards Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
          {TRACKS.map((track: TrackDef, index: number) => {
            const IconComponent = ICON_MAP[track.icon] || Mic;
            const isFullWidth = index === TRACKS.length - 1 && TRACKS.length % 2 !== 0;

            return (
              <div
                key={track.key}
                onClick={() => navigate(`/assessment/${track.key}`)}
                className={`bg-[#14201a] border border-[#1e2f25] rounded-2xl sm:rounded-3xl p-4 sm:p-6 shadow-sm hover:border-[#2b4234] transition-all cursor-pointer flex flex-col justify-between group ${
                  isFullWidth ? "sm:col-span-2" : ""
                }`}
              >
                <div className="space-y-4">
                  {/* Category Header */}
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div
                        className="w-10 h-10 rounded-xl flex items-center justify-center text-white shadow-sm shrink-0"
                        style={{ backgroundColor: track.color }}
                      >
                        <IconComponent className="w-5 h-5" />
                      </div>
                      <span className="text-[10px] font-bold uppercase tracking-widest text-[#7d9387] bg-[#16241c] border border-[#22362a] px-3 py-1 rounded-full">
                        VOICE TRACK
                      </span>
                    </div>

                    <span className="text-xs text-[#8ea096] font-medium">
                      {track.chapters.length} {track.chapters.length === 1 ? "Session" : "Chapters"}
                    </span>
                  </div>

                  {/* Title & Subtitle */}
                  <div>
                    <h4 className="text-xl font-black text-white group-hover:text-[#34d399] transition-colors leading-tight">
                      {track.name}
                    </h4>
                    <p className="text-xs sm:text-sm text-[#8ea096] font-normal mt-2 leading-relaxed">
                      {track.subtitle}
                    </p>
                  </div>
                </div>

                {/* CTA Button */}
                <div className="pt-6">
                  <button className="w-full bg-white hover:bg-emerald-50 text-emerald-950 font-extrabold text-xs sm:text-sm h-11 rounded-full flex items-center justify-center gap-2 shadow-sm transition-all group-hover:scale-[1.01] cursor-pointer">
                    <Mic className="w-4 h-4 fill-current" /> Start Voice Track <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>

      </div>
    </DashboardLayout>
  );
};

export default VoiceTracksView;
