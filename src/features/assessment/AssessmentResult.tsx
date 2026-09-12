import React, { useEffect, useState } from "react";
import { DashboardLayout } from "@/layouts/DashboardLayout";
import { useParams, useNavigate } from "react-router-dom";
import {
  Loader2,
  Trophy,
  TrendingUp,
  TrendingDown,
  Lightbulb,
  ChevronDown,
  ChevronUp,
  ArrowLeft,
  Mic,
  AlertCircle,
  Clock,
  Sparkles,
  CheckCircle2,
  HelpCircle
} from "lucide-react";
import {
  getAssessmentResult,
  type AssessmentResultResponse,
  type AssessmentDimensionScore,
} from "@/lib/api/assessment";
import { formatTime } from "@/lib/utils";

// ============================================================
// Dimension display config
// ============================================================
const DIMENSION_CONFIG: Record<string, { label: string; badge: string }> = {
  pronunciation: { label: "Pronunciation", badge: "Phonetics & Stress" },
  fluency: { label: "Fluency", badge: "Pace & Pauses" },
  grammar: { label: "Grammar", badge: "Syntax & Accuracy" },
  vocabulary: { label: "Vocabulary", badge: "Lexical Breadth" },
  sentence_construction: { label: "Sentence Construction", badge: "Structure & Clauses" },
  comprehension: { label: "Comprehension", badge: "Question Relevance" },
  coherence: { label: "Coherence", badge: "Logical Flow" },
  conversational: { label: "Conversational", badge: "Turn Taking" },
};

function getScoreLabel(score: number | null): string {
  if (!score) return "N/A";
  if (score >= 90) return "Mastery Level";
  if (score >= 80) return "Proficient Speaker";
  if (score >= 70) return "Good Communicator";
  if (score >= 60) return "Intermediate";
  if (score >= 50) return "Developing";
  return "Needs Improvement";
}

export const AssessmentResult: React.FC = () => {
  const { sessionId } = useParams<{ sessionId: string }>();
  const navigate = useNavigate();
  const [data, setData] = useState<AssessmentResultResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [expandedDim, setExpandedDim] = useState<string | null>(null);

  useEffect(() => {
    if (!sessionId) return;

    const sid = parseInt(sessionId);
    let pollInterval: ReturnType<typeof setInterval> | null = null;
    let isMounted = true;

    const fetchResult = async () => {
      try {
        const result = await getAssessmentResult(sid);
        if (!isMounted) return;

        setData(result);
        setLoading(false);

        if (result.session.assessment_status === "PROCESSING") {
          if (!pollInterval) {
            pollInterval = setInterval(async () => {
              try {
                const updated = await getAssessmentResult(sid);
                if (!isMounted) return;
                setData(updated);
                if (updated.session.assessment_status !== "PROCESSING") {
                  if (pollInterval) clearInterval(pollInterval);
                }
              } catch {
                // keep polling
              }
            }, 3000);
          }
        }
      } catch (err: any) {
        if (!isMounted) return;
        setError(err.message || "Failed to load result");
        setLoading(false);
      }
    };

    fetchResult();

    return () => {
      isMounted = false;
      if (pollInterval) clearInterval(pollInterval);
    };
  }, [sessionId]);

  // Loading
  if (loading) {
    return (
      <DashboardLayout title="Assessment Result" mainClassName="flex-1 p-0 overflow-y-auto bg-[#0e1612]">
        <div className="min-h-full w-full bg-[#0e1612] flex flex-col items-center justify-center p-6 text-white font-['Plus_Jakarta_Sans','Inter',system-ui,sans-serif]">
          <Loader2 className="w-8 h-8 animate-spin text-[#34d399] mb-3" />
          <p className="text-sm font-extrabold tracking-wide text-white">Loading your score report...</p>
        </div>
      </DashboardLayout>
    );
  }

  // Error
  if (error || !data) {
    return (
      <DashboardLayout title="Assessment Result" mainClassName="flex-1 p-0 overflow-y-auto bg-[#0e1612]">
        <div className="min-h-full w-full bg-[#0e1612] flex flex-col items-center justify-center p-6 text-white space-y-4 font-['Plus_Jakarta_Sans','Inter',system-ui,sans-serif]">
          <AlertCircle className="w-12 h-12 text-red-400" />
          <p className="text-lg font-black text-white">{error || "Result not found"}</p>
          <button
            onClick={() => navigate("/assessment")}
            className="px-6 py-3 bg-[#34d399] hover:bg-[#2ecc8f] text-[#063321] font-extrabold text-sm rounded-2xl shadow-xl transition cursor-pointer"
          >
            ← Back to Assessment
          </button>
        </div>
      </DashboardLayout>
    );
  }

  // Processing
  if (data.session.assessment_status === "PROCESSING") {
    return (
      <DashboardLayout title="Assessment Result" mainClassName="flex-1 p-0 overflow-y-auto bg-[#0e1612]">
        <div className="min-h-full w-full bg-[#0e1612] flex flex-col items-center justify-center p-6 text-white space-y-4 font-['Plus_Jakarta_Sans','Inter',system-ui,sans-serif]">
          <div className="w-16 h-16 rounded-full bg-[#16271e] border border-[#233d2f] flex items-center justify-center shadow-2xl animate-spin">
            <Loader2 className="w-8 h-8 text-[#34d399]" />
          </div>
          <h2 className="text-2xl font-black text-white">Analyzing your speaking metrics...</h2>
          <p className="text-sm text-[#8ea096] font-medium">This usually completes within 15–30 seconds</p>
        </div>
      </DashboardLayout>
    );
  }

  // Failed
  if (data.session.assessment_status === "FAILED") {
    return (
      <DashboardLayout title="Assessment Result" mainClassName="flex-1 p-0 overflow-y-auto bg-[#0e1612]">
        <div className="min-h-full w-full bg-[#0e1612] flex flex-col items-center justify-center p-6 text-white space-y-4 font-['Plus_Jakarta_Sans','Inter',system-ui,sans-serif]">
          <AlertCircle className="w-12 h-12 text-red-400" />
          <h2 className="text-2xl font-black text-white">Assessment Failed</h2>
          <p className="text-sm text-[#8ea096] max-w-sm text-center">
            We couldn't process this session due to limited recorded audio data.
          </p>
          <button
            onClick={() => navigate("/assessment")}
            className="px-6 py-3 bg-[#34d399] hover:bg-[#2ecc8f] text-[#063321] font-extrabold text-sm rounded-2xl shadow-xl transition cursor-pointer"
          >
            Start Fresh Assessment
          </button>
        </div>
      </DashboardLayout>
    );
  }

  // ============================================================
  // READY — Full Report Display
  // ============================================================
  const { result, metrics, errors } = data;
  const overallScore = result?.overall_score ?? 0;

  const dimensionScores: Record<string, { score: number; confidence: number; evidence: string[] }> = {};
  if (result) {
    dimensionScores.pronunciation = { score: result.pronunciation_score ?? 0, confidence: 0, evidence: [] };
    dimensionScores.fluency = { score: result.fluency_score ?? 0, confidence: 0, evidence: [] };
    dimensionScores.grammar = { score: result.grammar_score ?? 0, confidence: 0, evidence: [] };
    dimensionScores.vocabulary = { score: result.vocabulary_score ?? 0, confidence: 0, evidence: [] };
    dimensionScores.sentence_construction = { score: result.sentence_construction_score ?? 0, confidence: 0, evidence: [] };
    dimensionScores.comprehension = { score: result.comprehension_score ?? 0, confidence: 0, evidence: [] };
    dimensionScores.coherence = { score: result.coherence_score ?? 0, confidence: 0, evidence: [] };
    dimensionScores.conversational = { score: result.conversational_score ?? 0, confidence: 0, evidence: [] };
  }

  metrics.forEach((m: AssessmentDimensionScore) => {
    if (dimensionScores[m.dimension]) {
      dimensionScores[m.dimension].confidence = m.confidence ?? 0;
      dimensionScores[m.dimension].evidence = (m.evidence as string[]) || [];
    }
  });

  return (
    <DashboardLayout title="Assessment Result" mainClassName="flex-1 p-0 overflow-y-auto bg-[#0e1612]">
      <div className="min-h-full w-full bg-[#0e1612] p-6 sm:p-10 text-white font-['Plus_Jakarta_Sans','Inter',system-ui,sans-serif]">
        <div className="max-w-4xl mx-auto space-y-8 pb-12">
          
          {/* Back Nav Bar */}
          <div className="flex items-center justify-between">
            <button
              onClick={() => navigate("/assessment")}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#14201a] border border-[#1e2f25] text-xs font-extrabold text-[#8ea096] hover:text-white transition cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back to Assessment</span>
            </button>

            <span className="text-xs font-bold text-[#8ea096] bg-[#14201a] px-3 py-1.5 rounded-full border border-[#1e2f25]">
              Session #{data.session.id} · {formatTime(data.session.duration_seconds || 0)}
            </span>
          </div>

          {/* Hero Score Banner */}
          <div className="bg-[#14201a] rounded-3xl p-8 border border-[#1e2f25] shadow-lg flex flex-col sm:flex-row items-center justify-between gap-6">
            <div className="space-y-2 text-center sm:text-left">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#16271e] text-[#34d399] border border-[#233d2f] text-xs font-bold uppercase tracking-wider">
                <Trophy className="w-3.5 h-3.5 text-amber-400" />
                <span>Verified AI Assessment</span>
              </div>
              <h1 className="text-4xl sm:text-5xl font-black text-white">
                {Math.round(overallScore)} <span className="text-2xl text-[#62776d] font-semibold">/ 100</span>
              </h1>
              <p className="text-lg font-bold text-[#34d399]">
                {getScoreLabel(overallScore)}
              </p>
            </div>

            {/* Circular Gauge */}
            <div className="relative w-28 h-28 shrink-0">
              <svg viewBox="0 0 36 36" className="w-full h-full -rotate-90">
                <circle cx="18" cy="18" r="15.5" fill="none" stroke="#1e2f25" strokeWidth="3" />
                <circle
                  cx="18"
                  cy="18"
                  r="15.5"
                  fill="none"
                  stroke="#34d399"
                  strokeWidth="3.2"
                  strokeDasharray={`${(overallScore / 100) * 97.4} 97.4`}
                  strokeLinecap="round"
                  className="transition-all duration-1000"
                />
              </svg>
              <div className="absolute inset-0 flex items-center justify-center font-black text-sm text-white">
                {Math.round(overallScore)}%
              </div>
            </div>
          </div>

          {/* Skill Breakdown Grid */}
          <div className="space-y-4">
            <h2 className="text-xl font-black text-white">Skill Breakdown (8 Dimensions)</h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              {Object.entries(dimensionScores).map(([dim, info]) => {
                const config = DIMENSION_CONFIG[dim] || { label: dim, badge: "Skill" };
                const isExpanded = expandedDim === dim;

                return (
                  <div
                    key={dim}
                    className="bg-black/30 backdrop-blur-md rounded-2xl border border-white/15 overflow-hidden transition hover:border-white/30"
                  >
                    <button
                      onClick={() => setExpandedDim(isExpanded ? null : dim)}
                      className="w-full p-4 flex items-center justify-between text-left cursor-pointer"
                    >
                      <div className="flex items-center gap-3.5 flex-1">
                        <div className="w-12 h-12 rounded-xl bg-white/15 border border-white/20 flex items-center justify-center font-black text-xl text-white shrink-0">
                          {Math.round(info.score)}
                        </div>

                        <div className="flex-1 min-w-0">
                          <div className="text-sm font-extrabold text-white truncate">{config.label}</div>
                          <div className="text-[10px] font-semibold text-orange-200/90">{config.badge}</div>

                          <div className="w-full h-1.5 bg-white/10 rounded-full mt-2 overflow-hidden">
                            <div
                              className="h-full bg-white rounded-full transition-all duration-700"
                              style={{ width: `${info.score}%` }}
                            />
                          </div>
                        </div>
                      </div>

                      <div className="ml-3 shrink-0">
                        {isExpanded ? (
                          <ChevronUp className="w-4 h-4 text-white/70" />
                        ) : (
                          <ChevronDown className="w-4 h-4 text-white/70" />
                        )}
                      </div>
                    </button>

                    {isExpanded && info.evidence.length > 0 && (
                      <div className="px-4 pb-4 pt-2 border-t border-white/10 bg-black/20">
                        <p className="text-[10px] font-extrabold uppercase tracking-wider text-orange-200 mb-2">Evaluator Evidence</p>
                        <ul className="space-y-1.5">
                          {info.evidence.map((e, i) => (
                            <li key={i} className="text-xs text-white/85 flex items-start gap-2">
                              <span className="w-1.5 h-1.5 rounded-full bg-white mt-1.5 shrink-0" />
                              <span>{e}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Strengths & Weaknesses */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Strengths */}
            {result?.strengths && (result.strengths as string[]).length > 0 && (
              <div className="bg-black/30 backdrop-blur-md rounded-2xl p-6 border border-white/15 space-y-3">
                <div className="flex items-center gap-2 text-white font-extrabold text-base">
                  <TrendingUp className="w-5 h-5 text-emerald-400" />
                  <span>Key Strengths</span>
                </div>
                <ul className="space-y-2">
                  {(result.strengths as string[]).map((s, i) => (
                    <li key={i} className="text-xs sm:text-sm text-white/90 bg-white/10 px-3.5 py-2.5 rounded-xl border border-white/10 flex items-start gap-2">
                      <CheckCircle2 className="w-4 h-4 text-emerald-300 shrink-0 mt-0.5" />
                      <span>{s}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Areas for Improvement */}
            {result?.weaknesses && (result.weaknesses as string[]).length > 0 && (
              <div className="bg-black/30 backdrop-blur-md rounded-2xl p-6 border border-white/15 space-y-3">
                <div className="flex items-center gap-2 text-white font-extrabold text-base">
                  <TrendingDown className="w-5 h-5 text-amber-300" />
                  <span>Areas for Improvement</span>
                </div>
                <ul className="space-y-2">
                  {(result.weaknesses as string[]).map((w, i) => (
                    <li key={i} className="text-xs sm:text-sm text-white/90 bg-white/10 px-3.5 py-2.5 rounded-xl border border-white/10 flex items-start gap-2">
                      <span className="w-4 h-4 rounded-full bg-amber-400/20 text-amber-300 font-bold text-xs flex items-center justify-center shrink-0 mt-0.5">!</span>
                      <span>{w}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          {/* Recommendations */}
          {result?.recommendations && (result.recommendations as string[]).length > 0 && (
            <div className="bg-black/30 backdrop-blur-md rounded-2xl p-6 border border-white/15 space-y-4">
              <div className="flex items-center gap-2 text-white font-extrabold text-base">
                <Lightbulb className="w-5 h-5 text-amber-300" />
                <span>Actionable Recommendations</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {(result.recommendations as string[]).map((r, i) => (
                  <div key={i} className="bg-white/10 rounded-xl p-4 border border-white/10 text-xs sm:text-sm text-white/90 leading-relaxed">
                    <span className="font-black text-amber-300 mr-1.5">{i + 1}.</span>
                    {r}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Errors Detected */}
          {errors && errors.length > 0 && (
            <div className="bg-black/30 backdrop-blur-md rounded-2xl p-6 border border-white/15 space-y-4">
              <h3 className="text-base font-extrabold text-white">Detected Speech & Grammar Corrections ({errors.length})</h3>
              <div className="space-y-2.5">
                {errors.slice(0, 8).map((err, i) => (
                  <div key={i} className="bg-black/40 rounded-xl p-3.5 border border-white/10 space-y-1.5 text-xs">
                    <div className="flex items-center gap-2">
                      <span className="text-[9px] font-extrabold uppercase px-2 py-0.5 rounded-full bg-red-500/20 text-red-300 border border-red-500/30">
                        {err.category}
                      </span>
                    </div>
                    {err.detected_text && <p className="text-red-300 font-mono">"{err.detected_text}"</p>}
                    {err.correction && <p className="text-emerald-300 font-mono font-bold">→ "{err.correction}"</p>}
                    {err.explanation && <p className="text-white/70">{err.explanation}</p>}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* CTA */}
          <div className="text-center pt-4">
            <button
              onClick={() => navigate("/assessment")}
              className="px-8 h-14 bg-black hover:bg-zinc-900 text-white font-extrabold text-sm rounded-2xl inline-flex items-center gap-2.5 shadow-2xl transition hover:scale-105 active:scale-95 cursor-pointer border border-white/20"
            >
              <Mic className="w-5 h-5 text-orange-400" />
              <span>Take Another Speaking Assessment</span>
            </button>
          </div>

        </div>
      </div>
    </DashboardLayout>
  );
};

export default AssessmentResult;
