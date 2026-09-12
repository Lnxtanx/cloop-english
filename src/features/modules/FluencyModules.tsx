import React, { useState } from "react";
import { DashboardLayout } from "@/layouts/DashboardLayout";
import { useNavigate } from "react-router-dom";
import { 
  Clock, 
  Filter, 
  ChevronRight, 
  MessageCircle, 
  Sparkles, 
  Briefcase, 
  PenLine, 
  Volume2, 
} from "lucide-react";
import { TRACKS, TrackDef } from "@/lib/course-catalog";

const ICON_MAP: Record<string, React.FC<{ className?: string }>> = {
  Briefcase,
  MessageCircle,
  PenLine,
  Volume2,
  Sparkles,
};

export const FluencyModules: React.FC = () => {
  const navigate = useNavigate();
  const [selectedCategory, setSelectedCategory] = useState("All");

  const categories = [
    { id: "All", label: "All Tracks" },
    { id: "interview_prep", label: "Job Interview" },
    { id: "everyday_english", label: "Everyday English" },
    { id: "grammar_sentences", label: "Grammar & Sentences" },
    { id: "pronunciation", label: "Pronunciation" },
    { id: "free_practice", label: "Free Practice" },
  ];

  const filteredTracks =
    selectedCategory === "All"
      ? TRACKS
      : TRACKS.filter((t) => t.key === selectedCategory);

  return (
    <DashboardLayout title="Practice Written English">
      <div className="max-w-3xl mx-auto space-y-5 sm:space-y-6 pb-16 sm:pb-24 text-slate-100 font-['Plus_Jakarta_Sans','Inter',system-ui,sans-serif]">
        
        {/* Header */}
        <div className="pt-1 space-y-1 sm:space-y-1.5">
          <h1 className="text-2xl sm:text-4xl font-extrabold text-white tracking-tight flex items-center gap-2">
            <span>Practice Written English</span>
          </h1>
          <p className="text-xs sm:text-base text-[#8ea096] font-medium leading-relaxed">
            Chat with your AI tutor, practice writing sentences, and master conversational phrasing.
          </p>
          <div className="pt-0.5">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 sm:px-3 sm:py-1 rounded-full bg-[#16241c] text-[#7d9387] border border-[#22362a] text-[10px] sm:text-[11px] font-bold tracking-wider uppercase">
              <span className="w-1.5 h-1.5 rounded-full bg-[#526b5d]" />
              WRITTEN PRACTICE & MODULES
            </span>
          </div>
        </div>

        {/* Featured Free AI Tutor Chat Card */}
        <div className="bg-[#14201a] border border-[#1e2f25] p-4 sm:p-7 rounded-2xl sm:rounded-3xl shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4 sm:gap-6">
          <div className="space-y-1.5 sm:space-y-2">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 sm:px-3 sm:py-1 rounded-full text-[10px] font-bold uppercase tracking-wider bg-[#16241c] text-[#34d399] border border-[#22362a]">
              <Sparkles className="w-3 h-3 text-[#34d399]" /> Free Practice & Doubts
            </span>
            <h3 className="text-lg sm:text-2xl font-black text-white tracking-tight">
              Open Chat with AI Tutor
            </h3>
            <p className="text-xs sm:text-sm text-[#8ea096] max-w-xl leading-relaxed">
              Ask any English grammar question, get sentence rewrites, or start a free-flowing conversational chat on any topic with your AI tutor.
            </p>
          </div>

          <button
            onClick={() => navigate("/tutor-chat")}
            className="w-full md:w-auto px-6 py-3 bg-white hover:bg-emerald-50 text-emerald-950 rounded-full text-xs sm:text-sm font-extrabold transition flex items-center justify-center gap-2 shrink-0 shadow-sm cursor-pointer active:scale-95"
          >
            <MessageCircle className="w-4 h-4 fill-current" /> Start Open Chat <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        {/* Category Filters */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
          <Filter className="w-4 h-4 text-[#8ea096] mr-1 shrink-0" />
          {categories.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setSelectedCategory(cat.id)}
              className={`px-4 py-1.5 rounded-full text-xs font-bold whitespace-nowrap transition cursor-pointer ${
                selectedCategory === cat.id
                  ? "bg-[#34d399] text-[#063321] shadow-xs"
                  : "bg-[#14201a] text-[#8ea096] border border-[#1e2f25] hover:text-white"
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>

        {/* Unified 5 Tracks List */}
        <div className="space-y-6">
          {filteredTracks.map((track: TrackDef) => {
            const IconComponent = ICON_MAP[track.icon] || MessageCircle;

            return (
              <div
                key={track.key}
                className="bg-[#14201a] border border-[#1e2f25] p-6 sm:p-7 rounded-3xl shadow-sm space-y-6 hover:border-[#2b4234] transition-all"
              >
                {/* Track Header */}
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-[#1e2f25] pb-5">
                  <div className="flex items-start gap-4">
                    <div
                      className="w-12 h-12 rounded-2xl flex items-center justify-center text-white shadow-sm shrink-0 mt-0.5"
                      style={{ backgroundColor: track.color }}
                    >
                      <IconComponent className="w-6 h-6" />
                    </div>
                    <div>
                      <h3 className="text-xl sm:text-2xl font-black text-white">
                        {track.name}
                      </h3>
                      <p className="text-xs sm:text-sm text-[#8ea096] max-w-2xl leading-relaxed mt-0.5">
                        {track.subtitle}
                      </p>
                    </div>
                  </div>

                  <span className="text-xs font-bold px-3 py-1 bg-[#16241c] text-[#7d9387] border border-[#22362a] rounded-full self-start md:self-auto shrink-0">
                    {track.chapters.length} {track.chapters.length === 1 ? "Chapter" : "Chapters"}
                  </span>
                </div>

                {/* Chapters Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {track.chapters.map((chapter) => (
                    <div
                      key={chapter.key}
                      className="p-5 rounded-2xl bg-[#101914] border border-[#1e2f25] hover:border-[#34d399]/50 transition flex flex-col justify-between group shadow-2xs"
                    >
                      <div className="space-y-3">
                        <div className="flex items-center justify-between">
                          <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#34d399] bg-[#16241c] px-2 py-0.5 rounded border border-[#22362a]">
                            {chapter.level || "Intermediate"}
                          </span>
                          <span className="text-[11px] text-[#8ea096] font-semibold flex items-center gap-1">
                            <Clock className="w-3 h-3" /> {chapter.estimatedMinutes} mins
                          </span>
                        </div>

                        <div>
                          <h4 className="text-base font-bold text-white group-hover:text-[#34d399] transition-colors">
                            {chapter.title}
                          </h4>
                          {chapter.topics && chapter.topics.length > 0 && (
                            <ul className="mt-2 space-y-1">
                              {chapter.topics.slice(0, 2).map((topic, tIdx) => (
                                <li key={tIdx} className="text-xs text-[#8ea096] flex items-center gap-1.5 line-clamp-1">
                                  <span className="w-1.5 h-1.5 rounded-full bg-[#34d399]/60 shrink-0" />
                                  <span>{topic}</span>
                                </li>
                              ))}
                            </ul>
                          )}
                        </div>
                      </div>

                      {/* Action Button: Start Chat */}
                      <div className="pt-4">
                        <button
                          onClick={() => navigate(`/tutor-chat?track=${track.key}&chapter=${chapter.key}`)}
                          className="w-full py-2.5 px-3 bg-[#182c22] hover:bg-[#223d2f] text-[#34d399] border border-[#234332] rounded-full text-xs font-bold transition flex items-center justify-center gap-1.5 shadow-xs cursor-pointer group-hover:scale-[1.01]"
                        >
                          <MessageCircle className="w-3.5 h-3.5 fill-current" /> Start Chat Session <ChevronRight className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>

      </div>
    </DashboardLayout>
  );
};

export default FluencyModules;
