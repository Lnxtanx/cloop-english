import React, { useEffect, useState } from "react";
import { DashboardLayout } from "@/layouts/DashboardLayout";
import { useNavigate } from "react-router-dom";
import { Clock, Filter, ChevronRight, BookOpen, MessageCircle, Sparkles } from "lucide-react";
import { fetchFluencyModules, FluencyModule } from "@/lib/api/modules";

export const FluencyModules: React.FC = () => {
  const navigate = useNavigate();
  const [modules, setModules] = useState<FluencyModule[]>([]);
  const [selectedCategory, setSelectedCategory] = useState("All");

  useEffect(() => {
    fetchFluencyModules().then(setModules);
  }, []);

  const categories = ["All", "Academic", "Professional", "Daily Life", "Grammar"];

  const filteredModules = selectedCategory === "All"
    ? modules
    : modules.filter(m => m.category.toLowerCase().includes(selectedCategory.toLowerCase()));

  return (
    <DashboardLayout title="Chat with AI Tutor & Modules">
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
              Chat with AI Tutor
            </h3>
            <p className="text-xs sm:text-sm text-zinc-300 max-w-2xl leading-relaxed">
              Have an open English conversation, ask grammar and vocabulary questions, or get real-time sentence corrections on any topic.
            </p>
          </div>

          <button
            onClick={() => navigate("/tutor-chat")}
            className="px-6 py-3.5 bg-white hover:bg-zinc-200 text-black rounded-2xl text-xs sm:text-sm font-extrabold transition flex items-center justify-center gap-2 shrink-0 shadow-lg shadow-black/30 cursor-pointer z-10 active:scale-95"
          >
            <MessageCircle className="w-4 h-4" /> Start AI Chat <ChevronRight className="w-4 h-4" />
          </button>
        </div>
        {/* Category Filters */}
        <div className="flex items-center gap-2 overflow-x-auto pb-2 border-b border-gray-200">
          <Filter className="w-4 h-4 text-gray-400 mr-2" />
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-4 py-1.5 rounded-full text-xs font-semibold transition ${
                selectedCategory === cat
                  ? "bg-black text-white shadow-xs"
                  : "bg-white text-gray-600 hover:bg-gray-100 border border-gray-200"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Subjects List */}
        <div className="space-y-6">
          {filteredModules.map((mod) => (
            <div
              key={mod.id}
              className="bg-white p-6 rounded-3xl border border-gray-200 shadow-sm space-y-5 hover:border-black transition-all"
            >
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-gray-100 pb-4">
                <div>
                  <div className="flex items-center gap-3 mb-1">
                    <h3 className="text-xl font-bold text-[#1a0a3c]">{mod.title}</h3>
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-purple-50 text-purple-700 border border-purple-200">
                      {mod.badgeLevel || "Intermediate"}
                    </span>
                  </div>
                  <p className="text-xs text-gray-500 max-w-3xl">{mod.description}</p>
                </div>

                <button
                  onClick={() => navigate(`/subjects/${mod.code || mod.id}`)}
                  className="px-5 py-2.5 bg-black hover:bg-zinc-800 text-white rounded-xl text-xs font-bold transition flex items-center justify-center gap-2 shrink-0 shadow-sm"
                >
                  <BookOpen className="w-4 h-4" /> View Chapters & Topics <ChevronRight className="w-4 h-4" />
                </button>
              </div>

              {/* Scenarios Preview Grid inside Subject */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {mod.scenarios.slice(0, 3).map((sc) => (
                  <div
                    key={sc.id}
                    onClick={() => navigate(`/tutor-chat?scenario=${sc.id}`)}
                    className="p-5 rounded-2xl bg-gray-50/80 border border-gray-200 hover:border-gray-400 hover:bg-white transition flex flex-col justify-between cursor-pointer group"
                  >
                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-[10px] font-extrabold uppercase text-purple-700 bg-purple-50 px-2 py-0.5 rounded border border-purple-200">
                          {sc.difficulty || "Intermediate"}
                        </span>
                        <span className="text-[11px] text-gray-400 font-semibold flex items-center gap-1">
                          <Clock className="w-3 h-3" /> {sc.estimatedMinutes || 10} mins
                        </span>
                      </div>

                      <h4 className="text-sm font-bold text-[#1a0a3c] mb-1.5 group-hover:text-purple-700 transition-colors">
                        {sc.title}
                      </h4>
                      <p className="text-xs text-gray-500 line-clamp-2 mb-4 leading-relaxed">
                        {sc.description}
                      </p>
                    </div>

                    <div className="w-full py-2 px-3 bg-white border border-gray-300 group-hover:bg-black group-hover:text-white group-hover:border-black rounded-xl text-xs font-bold transition flex items-center justify-center gap-1">
                      Start Scenario <ChevronRight className="w-3.5 h-3.5" />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </DashboardLayout>
  );
};

export default FluencyModules;
