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
const DIMENSION_CONFIG: Record<string, { label: string; color: string; bgColor: string; borderColor: string }> = {
  pronunciation: { label: "Pronunciation", color: "text-violet-700", bgColor: "bg-violet-50", borderColor: "border-violet-200" },
  fluency: { label: "Fluency", color: "text-blue-700", bgColor: "bg-blue-50", borderColor: "border-blue-200" },
  grammar: { label: "Grammar", color: "text-emerald-700", bgColor: "bg-emerald-50", borderColor: "border-emerald-200" },
  vocabulary: { label: "Vocabulary", color: "text-amber-700", bgColor: "bg-amber-50", borderColor: "border-amber-200" },
  sentence_construction: { label: "Sentence Construction", color: "text-rose-700", bgColor: "bg-rose-50", borderColor: "border-rose-200" },
  comprehension: { label: "Comprehension", color: "text-cyan-700", bgColor: "bg-cyan-50", borderColor: "border-cyan-200" },
  coherence: { label: "Coherence", color: "text-indigo-700", bgColor: "bg-indigo-50", borderColor: "border-indigo-200" },
  conversational: { label: "Conversational", color: "text-pink-700", bgColor: "bg-pink-50", borderColor: "border-pink-200" },
};

function getScoreColor(score: number | null): string {
  if (!score) return "text-gray-400";
  if (score >= 80) return "text-emerald-600";
  if (score >= 60) return "text-amber-600";
  return "text-red-600";
}

function getScoreBarColor(score: number | null): string {
  if (!score) return "bg-gray-200";
  if (score >= 80) return "bg-emerald-500";
  if (score >= 60) return "bg-amber-500";
  return "bg-red-500";
}

function getScoreLabel(score: number | null): string {
  if (!score) return "N/A";
  if (score >= 90) return "Excellent";
  if (score >= 80) return "Very Good";
  if (score >= 70) return "Good";
  if (score >= 60) return "Satisfactory";
  if (score >= 50) return "Needs Work";
  return "Requires Improvement";
}

export const AssessmentResult: React.FC = () => {
  const { sessionId } = useParams<{ sessionId: string }>();
  const navigate = useNavigate();
  const [data, setData] = useState<AssessmentResultResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [expandedDim, setExpandedDim] = useState<string | null>(null);
  const [pollCount, setPollCount] = useState(0);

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

        // If still processing, keep polling
        if (result.session.assessment_status === "PROCESSING") {
          setPollCount((c) => c + 1);
          if (!pollInterval) {
            pollInterval = setInterval(async () => {
              try {
                const updated = await getAssessmentResult(sid);
                if (!isMounted) return;
                setData(updated);
                setPollCount((c) => c + 1);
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
      <DashboardLayout title="Assessment Result">
        <div className="flex flex-col items-center justify-center min-h-[60vh] gap-3 text-gray-400">
          <Loader2 className="w-6 h-6 animate-spin text-purple-600" />
          <p className="text-xs font-semibold">Loading assessment...</p>
        </div>
      </DashboardLayout>
    );
  }

  // Error
  if (error || !data) {
    return (
      <DashboardLayout title="Assessment Result">
        <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4">
          <AlertCircle className="w-10 h-10 text-red-400" />
          <p className="text-sm font-bold text-gray-700">{error || "Result not found"}</p>
          <button onClick={() => navigate("/assessment")} className="text-sm font-bold text-purple-600 hover:underline cursor-pointer">
            ← Back to Assessment
          </button>
        </div>
      </DashboardLayout>
    );
  }

  // Still processing
  if (data.session.assessment_status === "PROCESSING") {
    return (
      <DashboardLayout title="Assessment Result">
        <div className="flex flex-col items-center justify-center min-h-[60vh] gap-6">
          <div className="w-20 h-20 rounded-full bg-gradient-to-br from-purple-600 to-purple-800 flex items-center justify-center shadow-lg animate-pulse">
            <Loader2 className="w-10 h-10 text-white animate-spin" />
          </div>
          <div className="text-center space-y-2">
            <h2 className="text-xl font-bold text-gray-900">Analyzing your assessment...</h2>
            <p className="text-sm text-gray-500">This typically takes 15–30 seconds</p>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  // Failed
  if (data.session.assessment_status === "FAILED") {
    return (
      <DashboardLayout title="Assessment Result">
        <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4">
          <AlertCircle className="w-12 h-12 text-red-400" />
          <h2 className="text-xl font-bold text-gray-900">Assessment Failed</h2>
          <p className="text-sm text-gray-500 max-w-sm text-center">
            We couldn't process your assessment. This may be due to insufficient conversation data.
          </p>
          <button
            onClick={() => navigate("/assessment")}
            className="bg-black text-white font-bold text-sm px-6 py-3 rounded-xl hover:bg-zinc-800 transition cursor-pointer"
          >
            Try Again
          </button>
        </div>
      </DashboardLayout>
    );
  }

  // ============================================================
  // READY — Show full result
  // ============================================================
  const { result, metrics, errors } = data;
  const overallScore = result?.overall_score ?? 0;

  // Build dimension scores map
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

  // Enrich with metric evidence
  metrics.forEach((m: AssessmentDimensionScore) => {
    if (dimensionScores[m.dimension]) {
      dimensionScores[m.dimension].confidence = m.confidence ?? 0;
      dimensionScores[m.dimension].evidence = (m.evidence as string[]) || [];
    }
  });

  return (
    <DashboardLayout title="Assessment Result">
      <div className="max-w-4xl mx-auto space-y-8 pb-12">
        {/* Back Button */}
        <button
          onClick={() => navigate("/assessment")}
          className="flex items-center gap-1 text-sm font-semibold text-gray-500 hover:text-gray-800 transition cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Assessments
        </button>

        {/* Overall Score Card */}
        <div className="bg-gradient-to-br from-zinc-900 via-zinc-900 to-black text-white rounded-3xl p-8 border border-zinc-800 shadow-xl">
          <div className="flex items-start justify-between">
            <div>
              <div className="flex items-center gap-2 mb-3">
                <Trophy className="w-5 h-5 text-amber-400" />
                <span className="text-[10px] font-extrabold uppercase tracking-widest text-zinc-400">
                  Overall Score
                </span>
              </div>
              <div className="flex items-baseline gap-2 mb-2">
                <span className="text-6xl font-black">{Math.round(overallScore)}</span>
                <span className="text-xl text-zinc-500 font-bold">/100</span>
              </div>
              <p className="text-sm font-bold text-zinc-400">{getScoreLabel(overallScore)}</p>
            </div>

            {/* Score ring */}
            <div className="relative w-28 h-28">
              <svg viewBox="0 0 36 36" className="w-full h-full -rotate-90">
                <circle cx="18" cy="18" r="15.5" fill="none" stroke="#27272a" strokeWidth="3" />
                <circle
                  cx="18"
                  cy="18"
                  r="15.5"
                  fill="none"
                  stroke={overallScore >= 80 ? "#10b981" : overallScore >= 60 ? "#f59e0b" : "#ef4444"}
                  strokeWidth="3"
                  strokeDasharray={`${(overallScore / 100) * 97.4} 97.4`}
                  strokeLinecap="round"
                  className="transition-all duration-1000"
                />
              </svg>
            </div>
          </div>

          {/* Session meta */}
          <div className="flex items-center gap-6 mt-6 pt-6 border-t border-zinc-800">
            <div className="text-center">
              <p className="text-xs text-zinc-500">Duration</p>
              <p className="text-sm font-bold text-white">{formatTime(data.session.duration_seconds || 0)}</p>
            </div>
            <div className="text-center">
              <p className="text-xs text-zinc-500">Questions</p>
              <p className="text-sm font-bold text-white">{data.session.question_count || 0}</p>
            </div>
            <div className="text-center">
              <p className="text-xs text-zinc-500">Date</p>
              <p className="text-sm font-bold text-white">
                {data.session.completed_at
                  ? new Date(data.session.completed_at).toLocaleDateString("en-US", {
                      month: "short",
                      day: "numeric",
                    })
                  : "—"}
              </p>
            </div>
          </div>
        </div>

        {/* Dimension Scores Grid */}
        <div className="space-y-3">
          <h3 className="text-lg font-bold text-[#1a0a3c]">Skill Breakdown</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {Object.entries(dimensionScores).map(([dim, info]) => {
              const config = DIMENSION_CONFIG[dim] || {
                label: dim,
                color: "text-gray-700",
                bgColor: "bg-gray-50",
                borderColor: "border-gray-200",
              };
              const isExpanded = expandedDim === dim;

              return (
                <div key={dim} className={`bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden`}>
                  <button
                    onClick={() => setExpandedDim(isExpanded ? null : dim)}
                    className="w-full p-4 flex items-center justify-between cursor-pointer"
                  >
                    <div className="flex items-center gap-3 flex-1">
                      <div
                        className={`w-12 h-12 rounded-xl ${config.bgColor} border ${config.borderColor} flex items-center justify-center`}
                      >
                        <span className={`text-lg font-black ${config.color}`}>{Math.round(info.score)}</span>
                      </div>
                      <div className="text-left flex-1">
                        <p className="text-sm font-bold text-gray-800">{config.label}</p>
                        <div className="w-full h-1.5 bg-gray-100 rounded-full mt-1.5">
                          <div
                            className={`h-full rounded-full transition-all duration-700 ${getScoreBarColor(info.score)}`}
                            style={{ width: `${info.score}%` }}
                          />
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 ml-3">
                      <span className={`text-xs font-bold ${getScoreColor(info.score)}`}>
                        {getScoreLabel(info.score)}
                      </span>
                      {isExpanded ? (
                        <ChevronUp className="w-4 h-4 text-gray-400" />
                      ) : (
                        <ChevronDown className="w-4 h-4 text-gray-400" />
                      )}
                    </div>
                  </button>

                  {/* Expanded evidence */}
                  {isExpanded && info.evidence.length > 0 && (
                    <div className="px-4 pb-4 border-t border-gray-50">
                      <p className="text-[10px] font-bold uppercase text-gray-400 tracking-wider mt-3 mb-2">Evidence</p>
                      <ul className="space-y-1.5">
                        {info.evidence.map((e, i) => (
                          <li key={i} className="text-xs text-gray-600 flex items-start gap-2">
                            <span className="w-1 h-1 rounded-full bg-gray-400 mt-1.5 shrink-0" />
                            {e}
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
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Strengths */}
          {result?.strengths && (result.strengths as string[]).length > 0 && (
            <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm space-y-4">
              <div className="flex items-center gap-2">
                <TrendingUp className="w-5 h-5 text-emerald-600" />
                <h3 className="text-base font-bold text-[#1a0a3c]">Strengths</h3>
              </div>
              <ul className="space-y-2">
                {(result.strengths as string[]).map((s, i) => (
                  <li
                    key={i}
                    className="text-sm text-gray-700 bg-emerald-50 px-3 py-2 rounded-xl border border-emerald-100 flex items-start gap-2"
                  >
                    <span className="text-emerald-500 font-bold text-xs mt-0.5">✓</span>
                    {s}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Weaknesses */}
          {result?.weaknesses && (result.weaknesses as string[]).length > 0 && (
            <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm space-y-4">
              <div className="flex items-center gap-2">
                <TrendingDown className="w-5 h-5 text-amber-600" />
                <h3 className="text-base font-bold text-[#1a0a3c]">Areas for Improvement</h3>
              </div>
              <ul className="space-y-2">
                {(result.weaknesses as string[]).map((w, i) => (
                  <li
                    key={i}
                    className="text-sm text-gray-700 bg-amber-50 px-3 py-2 rounded-xl border border-amber-100 flex items-start gap-2"
                  >
                    <span className="text-amber-500 font-bold text-xs mt-0.5">!</span>
                    {w}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        {/* Recommendations */}
        {result?.recommendations && (result.recommendations as string[]).length > 0 && (
          <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm space-y-4">
            <div className="flex items-center gap-2">
              <Lightbulb className="w-5 h-5 text-purple-600" />
              <h3 className="text-base font-bold text-[#1a0a3c]">Recommendations</h3>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {(result.recommendations as string[]).map((r, i) => (
                <div
                  key={i}
                  className="bg-purple-50 px-4 py-3 rounded-xl border border-purple-100 text-sm text-gray-700"
                >
                  <span className="text-purple-600 font-bold text-xs mr-1">{i + 1}.</span> {r}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Detected Errors */}
        {errors.length > 0 && (
          <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm space-y-4">
            <h3 className="text-base font-bold text-[#1a0a3c]">Detected Errors ({errors.length})</h3>
            <div className="space-y-3">
              {errors.slice(0, 10).map((err, i) => (
                <div key={i} className="bg-gray-50 rounded-xl p-4 border border-gray-100 space-y-2">
                  <div className="flex items-center gap-2">
                    <span
                      className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-full ${
                        err.severity === "high"
                          ? "bg-red-100 text-red-700 border border-red-200"
                          : err.severity === "medium"
                          ? "bg-amber-100 text-amber-700 border border-amber-200"
                          : "bg-gray-100 text-gray-600 border border-gray-200"
                      }`}
                    >
                      {err.severity}
                    </span>
                    <span className="text-[10px] font-bold uppercase text-gray-500 bg-gray-100 px-2 py-0.5 rounded-full border border-gray-200">
                      {err.category}
                    </span>
                  </div>
                  {err.detected_text && (
                    <p className="text-xs text-red-600 font-mono bg-red-50 px-2 py-1 rounded">
                      "{err.detected_text}"
                    </p>
                  )}
                  {err.correction && (
                    <p className="text-xs text-emerald-700 font-mono bg-emerald-50 px-2 py-1 rounded">
                      → "{err.correction}"
                    </p>
                  )}
                  {err.explanation && <p className="text-xs text-gray-600">{err.explanation}</p>}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Take Another Assessment CTA */}
        <div className="text-center pt-4">
          <button
            onClick={() => navigate("/assessment")}
            className="bg-black text-white font-bold text-sm px-8 py-3.5 rounded-2xl hover:bg-zinc-800 transition inline-flex items-center gap-2 shadow-lg cursor-pointer"
          >
            <Mic className="w-4 h-4" />
            Take Another Assessment
          </button>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default AssessmentResult;
