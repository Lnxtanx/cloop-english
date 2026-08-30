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
  CheckCircle2,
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
    <DashboardLayout title="Speaking Assessment & Voice Practice">
      <div className="space-y-8 max-w-6xl mx-auto pb-12">
        {/* Header Banner */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-gray-200 pb-6">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-purple-50 text-purple-700 border border-purple-200 text-xs font-bold">
              <Radio className="w-3.5 h-3.5 text-purple-600 animate-pulse" />
              <span>Realtime AI Spoken Coach</span>
            </div>
            <h2 className="text-3xl font-extrabold text-[#1a0a3c] tracking-tight">
              Speaking Assessment & Practice
            </h2>
            <p className="text-sm font-semibold text-gray-600 max-w-2xl">
              Choose a voice track below to practice live conversations with your AI coach, Ravi. Speak naturally, get gentle guidance, and build fluency.
            </p>
          </div>
        </div>

        {/* 5 Track Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {TRACKS.map((track: TrackDef, index: number) => {
            const IconComponent = ICON_MAP[track.icon] || Mic;
            const isFullWidth = index === TRACKS.length - 1 && TRACKS.length % 2 !== 0;

            return (
              <div
                key={track.key}
                onClick={() => navigate(`/assessment/${track.key}`)}
                className={`bg-gradient-to-br from-zinc-900 via-zinc-900 to-black text-white rounded-3xl p-7 border border-zinc-800 shadow-xl hover:border-black transition-all cursor-pointer flex flex-col justify-between group ${
                  isFullWidth ? "md:col-span-2" : ""
                }`}
              >
                <div className="space-y-5">
                  {/* Category Header */}
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div
                        className="w-10 h-10 rounded-xl flex items-center justify-center text-white shadow-sm"
                        style={{ backgroundColor: track.color }}
                      >
                        <IconComponent className="w-5 h-5" />
                      </div>
                      <span className="text-[10px] font-extrabold uppercase tracking-widest text-zinc-400 bg-white/10 px-3 py-1 rounded-full backdrop-blur-md">
                        VOICE TRACK
                      </span>
                    </div>

                    <span className="text-xs text-zinc-400 font-semibold">
                      {track.chapters.length} {track.chapters.length === 1 ? "Session" : "Chapters"}
                    </span>
                  </div>

                  {/* Title & Subtitle */}
                  <div>
                    <h4 className="text-2xl font-black text-white group-hover:text-zinc-200 transition-colors leading-tight">
                      {track.name}
                    </h4>
                    <p className="text-xs text-zinc-400 font-medium mt-2 leading-relaxed">
                      {track.subtitle}
                    </p>
                  </div>
                </div>

                {/* CTA Button */}
                <div className="pt-6">
                  <button className="w-full bg-white hover:bg-zinc-200 text-black font-extrabold text-xs sm:text-sm h-12 rounded-2xl flex items-center justify-center gap-2 shadow-lg shadow-black/20 transition-all group-hover:scale-[1.02] cursor-pointer">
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
