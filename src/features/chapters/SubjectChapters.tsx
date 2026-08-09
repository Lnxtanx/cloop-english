import React, { useEffect, useState } from "react";
import { useParams, useSearchParams, useNavigate } from "react-router-dom";
import { DashboardLayout } from "@/layouts/DashboardLayout";
import { fetchSubjectChapters } from "@/lib/api/modules";
import { BookOpen, Clock, ChevronRight, Sparkles, Loader2, Play } from "lucide-react";

interface ScenarioGoal {
  id: number;
  title: string;
  description: string;
}

interface Scenario {
  id: string;
  title: string;
  description: string;
  category: string;
  difficulty: string;
  estimatedMinutes: number;
  keyVocabulary: string[];
  systemPromptGoal?: string;
  goals?: ScenarioGoal[];
  is_completed?: boolean;
  completion_percent?: number;
}

interface Chapter {
  id: number;
  title: string;
  description: string;
  badgeLevel: string;
  scenarios: Scenario[];
}

interface SubjectData {
  id: number;
  code: string;
  title: string;
  description: string;
  category: string;
}

export const SubjectChapters: React.FC = () => {
  const { subjectId: routeSubjectId } = useParams<{ subjectId: string }>();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const targetSubjectId = routeSubjectId || searchParams.get("subjectId") || "mod-business";

  const [loading, setLoading] = useState(true);
  const [subject, setSubject] = useState<SubjectData | null>(null);
  const [chapters, setChapters] = useState<Chapter[]>([]);

  useEffect(() => {
    let isMounted = true;
    setLoading(true);

    fetchSubjectChapters(targetSubjectId).then((res) => {
      if (!isMounted) return;
      if (res && res.subject) {
        setSubject(res.subject);
        setChapters(res.chapters || []);
      }
      setLoading(false);
    });

    return () => {
      isMounted = false;
    };
  }, [targetSubjectId]);

  if (loading) {
    return (
      <DashboardLayout title="Loading Chapters...">
        <div className="flex flex-col items-center justify-center min-h-[60vh] space-y-3">
          <Loader2 className="w-8 h-8 animate-spin text-purple-600" />
          <p className="text-sm font-semibold text-gray-500">Fetching English Chapters & Topics...</p>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout title={subject?.title || "English Chapters"}>
      <div className="max-w-6xl mx-auto space-y-8 pb-12">
        {/* Subject Header Banner */}
        <div className="bg-gradient-to-br from-zinc-900 via-zinc-900 to-black text-white rounded-3xl p-6 sm:p-8 border border-zinc-800 shadow-xl space-y-4">
          <div className="flex items-center gap-3">
            <span className="text-[10px] font-extrabold uppercase tracking-widest text-zinc-400 bg-white/10 px-3 py-1 rounded-full backdrop-blur-md">
              {subject?.category || "ENGLISH COURSE"}
            </span>
            <span className="text-xs text-zinc-400 font-semibold">
              {chapters.length} Chapters • {chapters.reduce((acc, c) => acc + (c.scenarios?.length || 0), 0)} Scenarios
            </span>
          </div>

          <h2 className="text-2xl sm:text-3xl font-black text-white tracking-tight leading-tight">
            {subject?.title || "English Learning Track"}
          </h2>
          <p className="text-sm sm:text-base text-zinc-300 max-w-3xl leading-relaxed">
            {subject?.description || "Master conversational scenarios with live AI feedback."}
          </p>
        </div>

        {/* Chapters & Topics Accordion / List */}
        <div className="space-y-6">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-zinc-100 flex items-center justify-center">
              <BookOpen className="w-5 h-5 text-black" />
            </div>
            <h3 className="text-2xl font-extrabold text-[#1a0a3c]">Chapters & Topics</h3>
          </div>

          {chapters.length === 0 ? (
            <div className="bg-white rounded-2xl p-8 text-center border border-gray-200">
              <p className="text-gray-500 font-medium">No chapters found for this subject.</p>
            </div>
          ) : (
            <div className="space-y-6">
              {chapters.map((chap, idx) => (
                <div key={chap.id} className="bg-white rounded-3xl p-6 border border-gray-200 shadow-sm space-y-5">
                  {/* Chapter Header */}
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-gray-100 pb-4">
                    <div>
                      <div className="flex items-center gap-3 mb-1">
                        <span className="text-xs font-bold text-gray-400 uppercase tracking-wider">
                          Chapter {idx + 1}
                        </span>
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-purple-50 text-purple-700 border border-purple-200">
                          {chap.badgeLevel || "Intermediate"}
                        </span>
                      </div>
                      <h4 className="text-xl font-bold text-[#1a0a3c]">{chap.title}</h4>
                      {chap.description && (
                        <p className="text-xs text-gray-500 mt-1 max-w-3xl">{chap.description}</p>
                      )}
                    </div>
                    <span className="text-xs font-semibold text-gray-500 shrink-0">
                      {chap.scenarios.length} Scenarios
                    </span>
                  </div>

                  {/* Scenarios Grid inside Chapter */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {chap.scenarios.map((sc) => (
                      <div
                        key={sc.id}
                        onClick={() => navigate(`/tutor-chat?scenario=${sc.id}`)}
                        className={`p-5 rounded-2xl border transition-all cursor-pointer flex flex-col justify-between group shadow-xs hover:shadow-md ${
                          sc.is_completed 
                            ? "bg-purple-50/50 border-purple-200 hover:border-purple-400" 
                            : "bg-gray-50/90 border-gray-200 hover:border-black hover:bg-white"
                        }`}
                      >
                        <div className="space-y-3">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                              <span className="text-[10px] font-extrabold uppercase tracking-widest text-purple-700 bg-purple-50 px-2.5 py-0.5 rounded border border-purple-200">
                                {sc.difficulty || "Intermediate"}
                              </span>
                              {sc.is_completed && (
                                <span className="text-[10px] font-extrabold text-green-700 bg-green-50 px-2 py-0.5 rounded border border-green-200">
                                  Completed ✓
                                </span>
                              )}
                            </div>
                            <span className="text-[11px] text-gray-400 font-semibold flex items-center gap-1">
                              <Clock className="w-3 h-3" /> {sc.estimatedMinutes || 10} mins
                            </span>
                          </div>

                          <h5 className="text-base font-bold text-gray-900 group-hover:text-purple-900 transition-colors">
                            {sc.title}
                          </h5>

                          <p className="text-xs text-gray-600 line-clamp-2 leading-relaxed">
                            {sc.description}
                          </p>

                          {/* Key Vocabulary */}
                          {sc.keyVocabulary && sc.keyVocabulary.length > 0 && (
                            <div className="flex flex-wrap gap-1.5 pt-1">
                              {sc.keyVocabulary.map((word) => (
                                <span
                                  key={word}
                                  className="text-[10px] bg-white text-gray-700 px-2 py-0.5 rounded border border-gray-200 font-medium"
                                >
                                  {word}
                                </span>
                              ))}
                            </div>
                          )}
                        </div>

                        {/* CTA Button */}
                        <div className="pt-4">
                          <button className={`w-full py-2.5 px-4 rounded-xl text-xs font-bold flex items-center justify-center gap-2 shadow-sm transition group-hover:scale-[1.01] ${
                            sc.is_completed
                              ? "bg-purple-700 hover:bg-purple-800 text-white"
                              : "bg-black hover:bg-zinc-800 text-white"
                          }`}>
                            <Play className="w-3.5 h-3.5 fill-current" /> {sc.is_completed ? "Review Completed Session" : "Start AI Practice Session"}
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
};

export default SubjectChapters;
