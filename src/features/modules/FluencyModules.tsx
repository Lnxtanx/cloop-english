import React, { useState } from "react";
import { DashboardLayout } from "@/layouts/DashboardLayout";
import { useNavigate } from "react-router-dom";
import { 
  Clock, 
  Filter, 
  ChevronRight, 
  MessageCircle, 
  Sparkles, 
  Mic,
  Briefcase,
  PenLine,
  Volume2,
  CheckCircle2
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

  const filteredTracks = selectedCategory === "All"
    ? TRACKS
    : TRACKS.filter(t => t.key === selectedCategory);

  return (
    <DashboardLayout title="Chat with AI Tutor — Practice Modules">
      <div className="space-y-8 max-w-6xl mx-auto pb-12">
        
        {/* Featured Free AI Tutor Chat Card */}
        <div className="bg-gradient-to-br from-zinc-950 via-zinc-900 to-black text-white p-6 sm:p-8 rounded-3xl border border-zinc-800 shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-6 relative overflow-hidden">
          <div className="space-y-3 z-10">
            <div className="flex items-center gap-2.5">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-extrabold uppercase tracking-wider bg-purple-500/20 text-purple-300 border border-purple-500/30">
                <Sparkles className="w-3 h-3 text-purple-400" /> Free Practice & Doubts
              </span>
            </div>
            <h3 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
              Open Chat with AI Tutor
            </h3>
            <p className="text-xs sm:text-sm text-zinc-300 max-w-2xl leading-relaxed">
              Ask any English grammar question, get sentence rewrites, or start a free-flowing conversational chat on any topic with your AI tutor.
            </p>
          </div>

          <button
            onClick={() => navigate("/tutor-chat")}
            className="px-6 py-3.5 bg-white hover:bg-zinc-200 text-black rounded-2xl text-xs sm:text-sm font-extrabold transition flex items-center justify-center gap-2 shrink-0 shadow-lg shadow-black/30 cursor-pointer z-10 active:scale-95"
          >
            <MessageCircle className="w-4 h-4" /> Start Open Chat <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        {/* Category Filters */}
        <div className="flex items-center gap-2 overflow-x-auto pb-2 border-b border-gray-200">
          <Filter className="w-4 h-4 text-gray-400 mr-2 shrink-0" />
          {categories.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setSelectedCategory(cat.id)}
              className={`px-4 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition cursor-pointer ${
                selectedCategory === cat.id
                  ? "bg-black text-white shadow-xs"
                  : "bg-white text-gray-600 hover:bg-gray-100 border border-gray-200"
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>

        {/* Unified 5 Tracks List */}
        <div className="space-y-8">
          {filteredTracks.map((track: TrackDef) => {
            const IconComponent = ICON_MAP[track.icon] || MessageCircle;

            return (
              <div
                key={track.key}
                className="bg-white p-6 sm:p-7 rounded-3xl border border-gray-200 shadow-sm space-y-6 hover:border-gray-300 transition-all"
              >
                {/* Track Header */}
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-gray-100 pb-5">
                  <div className="flex items-start gap-4">
                    <div
                      className="w-12 h-12 rounded-2xl flex items-center justify-center text-white shadow-sm shrink-0 mt-0.5"
                      style={{ backgroundColor: track.color }}
                    >
                      <IconComponent className="w-6 h-6" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2.5 mb-1">
                        <h3 className="text-xl sm:text-2xl font-black text-[#1a0a3c]">
                          {track.name}
                        </h3>
                      </div>
                      <p className="text-xs sm:text-sm text-gray-500 max-w-3xl leading-relaxed">
                        {track.subtitle}
                      </p>
                    </div>
                  </div>

                  <span className="text-xs font-bold px-3 py-1 bg-gray-100 text-gray-700 rounded-full self-start md:self-auto shrink-0">
                    {track.chapters.length} {track.chapters.length === 1 ? "Chapter" : "Chapters"}
                  </span>
                </div>

                {/* Chapters Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {track.chapters.map((chapter, idx) => (
                    <div
                      key={chapter.key}
                      className="p-5 rounded-2xl bg-gray-50/90 border border-gray-200 hover:border-black hover:bg-white transition flex flex-col justify-between group shadow-2xs"
                    >
                      <div className="space-y-3">
                        <div className="flex items-center justify-between">
                          <span className="text-[10px] font-extrabold uppercase tracking-wider text-purple-700 bg-purple-50 px-2 py-0.5 rounded border border-purple-200">
                            {chapter.level || "Intermediate"}
                          </span>
                          <span className="text-[11px] text-gray-400 font-semibold flex items-center gap-1">
                            <Clock className="w-3 h-3" /> {chapter.estimatedMinutes} mins
                          </span>
                        </div>

                        <div>
                          <h4 className="text-base font-bold text-gray-900 group-hover:text-purple-900 transition-colors">
                            {chapter.title}
                          </h4>
                          {chapter.topics && chapter.topics.length > 0 && (
                            <ul className="mt-2 space-y-1">
                              {chapter.topics.slice(0, 2).map((topic, tIdx) => (
                                <li key={tIdx} className="text-xs text-gray-500 flex items-center gap-1.5 line-clamp-1">
                                  <span className="w-1 h-1 rounded-full bg-purple-400 shrink-0" />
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
                          className="w-full py-2.5 px-3 bg-black hover:bg-zinc-800 text-white rounded-xl text-xs font-bold transition flex items-center justify-center gap-1.5 shadow-xs cursor-pointer group-hover:shadow-md"
                        >
                          <MessageCircle className="w-3.5 h-3.5" /> Start Chat Session <ChevronRight className="w-3.5 h-3.5" />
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
