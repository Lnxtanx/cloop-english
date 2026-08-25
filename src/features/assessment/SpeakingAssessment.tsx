import React, { useState, useEffect, useCallback, useRef } from "react";
import { DashboardLayout } from "@/layouts/DashboardLayout";
import { useNavigate } from "react-router-dom";
import {
  Mic,
  MicOff,
  Phone,
  PhoneOff,
  Loader2,
  CheckCircle2,
  AlertCircle,
  Clock,
  Wifi,
  WifiOff,
  ChevronRight,
  Trophy,
  Sparkles,
  Volume2,
  Radio,
  History
} from "lucide-react";
import {
  createAssessmentSession,
  completeAssessmentSession,
  getAssessmentSessions,
  getAssessmentSession,
  type AssessmentSession,
} from "@/lib/api/assessment";
import { loginUser } from "@/lib/api/auth";
import { useGeminiLiveSession } from "./hooks/useGeminiLiveSession";
import { formatTime } from "@/lib/utils";

type PageState = "pre-session" | "active" | "processing" | "error";

export const SpeakingAssessment: React.FC = () => {
  const navigate = useNavigate();
  const [pageState, setPageState] = useState<PageState>("pre-session");
  const [session, setSession] = useState<AssessmentSession | null>(null);
  const [pastSessions, setPastSessions] = useState<AssessmentSession[]>([]);
  const [micPermission, setMicPermission] = useState<"unknown" | "granted" | "denied">("unknown");
  const [isStarting, setIsStarting] = useState(false);
  const [pollCount, setPollCount] = useState(0);
  const [errorMessage, setErrorMessage] = useState<string>("");
  const pollRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const gemini = useGeminiLiveSession(session?.id ?? null);

  // Load past sessions
  useEffect(() => {
    getAssessmentSessions(10).then(setPastSessions).catch(() => {});
  }, []);

  // Check microphone permission
  useEffect(() => {
    navigator.mediaDevices
      .getUserMedia({ audio: true })
      .then((stream) => {
        stream.getTracks().forEach((t) => t.stop());
        setMicPermission("granted");
      })
      .catch(() => setMicPermission("denied"));
  }, []);

  // Start assessment
  const handleStart = useCallback(async () => {
    setIsStarting(true);
    setErrorMessage("");
    try {
      // Check if current user has a valid token; if it's a demo-token, try silent login
      const token = localStorage.getItem("cloop_token");
      const userStr = localStorage.getItem("cloop_user");
      if ((!token || token.startsWith("demo-token-") || token.startsWith("mock-token-")) && userStr) {
        try {
          const u = JSON.parse(userStr);
          if (u.email || u.name) {
            await loginUser(u.email || u.name);
          }
        } catch {
          // ignore
        }
      }

      const newSession = await createAssessmentSession();
      setSession(newSession);
      setPageState("active");
      await new Promise<void>((r) => setTimeout(r, 300));
    } catch (err: any) {
      console.error("Failed to start:", err);
      setErrorMessage(err.message || "Failed to start assessment");
      setPageState("error");
    } finally {
      setIsStarting(false);
    }
  }, []);

  // Connect when session is set and page is active
  useEffect(() => {
    if (pageState === "active" && session?.id && !gemini.isConnected && gemini.connectionStatus === "disconnected") {
      gemini.connect();
    }
  }, [pageState, session?.id, gemini.isConnected, gemini.connectionStatus]);

  // Automatic transition when Eva completes the assessment by herself
  useEffect(() => {
    if (gemini.assessmentCompleted && session?.id) {
      console.log("🎯 Eva concluded the session. Auto-navigating to results...");
      setPageState("processing");
      setTimeout(() => {
        gemini.disconnect();
        navigate(`/assessment/${session.id}/result`);
      }, 1200);
    }
  }, [gemini.assessmentCompleted, session?.id, navigate]);

  // End assessment (manual user completion)
  const handleEnd = useCallback(async () => {
    if (!session) return;

    // Trigger Eva to finalize evaluation
    gemini.triggerEvaluation();
    setPageState("processing");

    try {
      await completeAssessmentSession(session.id, gemini.questionCount, gemini.sessionTime);

      // Start polling for READY status (if not already instant)
      let polls = 0;
      pollRef.current = setInterval(async () => {
        polls++;
        setPollCount(polls);
        try {
          const updated = await getAssessmentSession(session.id);
          if (updated.assessment_status === "READY") {
            clearInterval(pollRef.current!);
            pollRef.current = null;
            gemini.disconnect();
            navigate(`/assessment/${session.id}/result`);
          } else if (updated.assessment_status === "FAILED") {
            clearInterval(pollRef.current!);
            pollRef.current = null;
            setPageState("error");
          }
        } catch {
          // continue polling
        }
        if (polls > 20) {
          clearInterval(pollRef.current!);
          pollRef.current = null;
          gemini.disconnect();
          navigate(`/assessment/${session.id}/result`);
        }
      }, 1500);
    } catch (err) {
      console.error("Failed to complete:", err);
      gemini.disconnect();
      navigate(`/assessment/${session.id}/result`);
    }
  }, [session, gemini, navigate]);

  useEffect(() => {
    return () => {
      if (pollRef.current) clearInterval(pollRef.current);
    };
  }, []);

  // ============================================================
  // 1. PRE-SESSION STATE (Solid Orange with Dot Grid Pattern)
  // ============================================================
  if (pageState === "pre-session") {
    return (
      <DashboardLayout title="English Speaking Assessment" mainClassName="flex-1 p-0 overflow-y-auto">
        <div className="min-h-full w-full bg-[#FF5722] bg-[radial-gradient(rgba(0,0,0,0.18)_1.5px,transparent_1.5px)] bg-[size:22px_22px] flex flex-col justify-between p-6 sm:p-10 text-white font-['Inter',sans-serif]">
          
          {/* Top Section / Header Pill */}
          <div className="max-w-4xl mx-auto w-full space-y-8">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-black/25 backdrop-blur-md border border-white/20 text-xs font-bold tracking-wide">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                <span>AI Live Speaking Assessor</span>
                <span className="text-white/60">|</span>
                <span className="text-orange-200">Powered by Gemini Flash Live</span>
              </div>

              {micPermission === "granted" ? (
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-950/40 border border-emerald-400/40 text-emerald-300 text-xs font-semibold backdrop-blur-md">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Mic Ready</span>
                </div>
              ) : micPermission === "denied" ? (
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-red-950/50 border border-red-400/40 text-red-200 text-xs font-semibold backdrop-blur-md">
                  <MicOff className="w-3.5 h-3.5 text-red-400" />
                  <span>Mic Blocked</span>
                </div>
              ) : null}
            </div>

            {/* Main Hero Typography */}
            <div className="space-y-4 pt-2">
              <h1 className="text-4xl sm:text-5xl font-black tracking-tight text-white leading-tight drop-shadow-sm">
                Realtime English <br className="hidden sm:inline" />Speaking Assessment
              </h1>
              <p className="text-base sm:text-lg font-medium text-white/90 max-w-2xl leading-relaxed">
                Have a fluent, natural voice interview with our AI examiner, Eva. Speak naturally into your microphone to measure your pronunciation, grammar, fluency, and vocabulary.
              </p>
            </div>

            {/* Quick Feature Metric Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
              <div className="bg-black/30 backdrop-blur-md rounded-2xl p-5 border border-white/15 flex items-center gap-4 hover:bg-black/40 transition">
                <div className="w-12 h-12 rounded-xl bg-white/10 flex items-center justify-center shrink-0">
                  <Clock className="w-6 h-6 text-white" />
                </div>
                <div>
                  <div className="text-xs text-white/70 font-semibold uppercase tracking-wider">Session Time</div>
                  <div className="text-xl font-extrabold text-white">5 – 7 Mins</div>
                </div>
              </div>

              <div className="bg-black/30 backdrop-blur-md rounded-2xl p-5 border border-white/15 flex items-center gap-4 hover:bg-black/40 transition">
                <div className="w-12 h-12 rounded-xl bg-white/10 flex items-center justify-center shrink-0">
                  <Radio className="w-6 h-6 text-white" />
                </div>
                <div>
                  <div className="text-xs text-white/70 font-semibold uppercase tracking-wider">Format</div>
                  <div className="text-xl font-extrabold text-white">Realtime Audio</div>
                </div>
              </div>

              <div className="bg-black/30 backdrop-blur-md rounded-2xl p-5 border border-white/15 flex items-center gap-4 hover:bg-black/40 transition">
                <div className="w-12 h-12 rounded-xl bg-white/10 flex items-center justify-center shrink-0">
                  <Trophy className="w-6 h-6 text-white" />
                </div>
                <div>
                  <div className="text-xs text-white/70 font-semibold uppercase tracking-wider">Analytics</div>
                  <div className="text-xl font-extrabold text-white">8 Core Skills</div>
                </div>
              </div>
            </div>

            {/* Start Assessment CTA */}
            <div className="pt-4 space-y-3">
              <button
                onClick={handleStart}
                disabled={isStarting || micPermission === "denied"}
                className="w-full sm:w-auto px-8 h-14 bg-black text-white hover:bg-zinc-900 font-extrabold text-base rounded-2xl flex items-center justify-center gap-3 shadow-2xl transition-all transform hover:scale-[1.02] active:scale-[0.98] disabled:opacity-50 cursor-pointer"
              >
                {isStarting ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    <span>Connecting to Eva...</span>
                  </>
                ) : (
                  <>
                    <Mic className="w-5 h-5 text-orange-400" />
                    <span>Start Speaking Assessment</span>
                  </>
                )}
              </button>

              {micPermission === "denied" && (
                <p className="text-xs text-red-100 font-semibold">
                  ⚠️ Please enable microphone permissions in your browser to start the conversation.
                </p>
              )}
            </div>

            {/* Past Assessment History */}
            {pastSessions.length > 0 && (
              <div className="pt-8 space-y-4">
                <div className="flex items-center gap-2 text-white/90 font-bold text-base">
                  <History className="w-4 h-4" />
                  <span>Previous Assessments</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {pastSessions.map((s) => (
                    <div
                      key={s.id}
                      onClick={() => {
                        if (s.assessment_status === "READY") {
                          navigate(`/assessment/${s.id}/result`);
                        }
                      }}
                      className={`p-4 rounded-2xl bg-black/25 backdrop-blur-md border border-white/15 flex items-center justify-between transition ${
                        s.assessment_status === "READY"
                          ? "hover:bg-black/40 cursor-pointer"
                          : "opacity-80"
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-white/15 flex items-center justify-center text-white font-black text-sm">
                          {s.overall_score ? Math.round(s.overall_score) : "—"}
                        </div>
                        <div>
                          <div className="text-sm font-bold text-white">Session #{s.id}</div>
                          <div className="text-xs text-white/70">
                            {s.created_at
                              ? new Date(s.created_at).toLocaleDateString("en-US", {
                                  month: "short",
                                  day: "numeric",
                                })
                              : "—"}{" "}
                            · {formatTime(s.duration_seconds || 0)}
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        <span className="text-[10px] font-extrabold uppercase px-2.5 py-1 rounded-full bg-white/15 text-white">
                          {s.assessment_status}
                        </span>
                        {s.assessment_status === "READY" && (
                          <ChevronRight className="w-4 h-4 text-white/70" />
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="pt-8 text-center text-xs text-white/60 font-medium">
            Cloop English AI Speaking Assessment · Low Latency Voice Streaming
          </div>
        </div>
      </DashboardLayout>
    );
  }

  // ============================================================
  // 2. ACTIVE SESSION STATE (App-like live voice call interface)
  // ============================================================
  if (pageState === "active") {
    return (
      <div className="fixed inset-0 bg-[#FF5722] bg-[radial-gradient(rgba(0,0,0,0.18)_1.5px,transparent_1.5px)] bg-[size:22px_22px] flex flex-col justify-between p-6 sm:p-10 z-50 text-white font-['Inter',sans-serif]">
        
        {/* Top Status Bar */}
        <div className="flex items-center justify-between max-w-5xl mx-auto w-full">
          <div className="flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-black/30 backdrop-blur-md border border-white/20 text-xs font-bold">
            {gemini.connectionStatus === "connected" ? (
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse" />
            ) : (
              <Loader2 className="w-3.5 h-3.5 text-amber-300 animate-spin" />
            )}
            <span>
              {gemini.connectionStatus === "connected"
                ? "Live Voice Session Active"
                : "Establishing Connection..."}
            </span>
          </div>

          <div className="flex items-center gap-3">
            <div className="px-3 py-1 rounded-full bg-black/30 backdrop-blur-md border border-white/20 text-xs font-extrabold tracking-wider tabular-nums">
              ⏱ {formatTime(gemini.sessionTime)}
            </div>
            <div className="px-3 py-1 rounded-full bg-black/30 backdrop-blur-md border border-white/20 text-xs font-extrabold">
              Question {gemini.questionCount}
            </div>
          </div>
        </div>

        {/* Center Dynamic Orb / Wave */}
        <div className="flex flex-col items-center justify-center gap-8 my-auto">
          {/* AI Avatar Orb */}
          <div className="relative">
            {gemini.isAiSpeaking && (
              <>
                <div className="absolute inset-[-24px] rounded-full border-2 border-white/40 animate-ping" style={{ animationDuration: "1.8s" }} />
                <div className="absolute inset-[-12px] rounded-full border border-white/60 animate-ping" style={{ animationDuration: "2.4s" }} />
              </>
            )}

            <div
              className={`w-32 h-32 sm:w-36 sm:h-36 rounded-full flex flex-col items-center justify-center shadow-2xl transition-all duration-300 ${
                gemini.isAiSpeaking
                  ? "bg-black text-white scale-105 border-4 border-white"
                  : "bg-black/70 backdrop-blur-md text-white border-2 border-white/30"
              }`}
            >
              <span className="text-4xl font-black">Eva</span>
              <span className="text-[10px] font-bold uppercase tracking-widest text-orange-400 mt-1">Examiner</span>
            </div>
          </div>

          {/* Status feedback */}
          <div className="text-center space-y-2 max-w-md">
            <h2 className="text-xl sm:text-2xl font-black text-white">
              {gemini.isAiSpeaking
                ? "Eva is speaking..."
                : gemini.isUserSpeaking
                ? "Listening to you..."
                : "Your turn to speak"}
            </h2>
            <p className="text-xs sm:text-sm text-white/80 font-medium">
              {gemini.isAiSpeaking
                ? "Feel free to speak whenever you want to reply or interrupt."
                : "Answer clearly and naturally. Eva is evaluating in real time."}
            </p>
          </div>

          {/* Realtime Wave Visualizer */}
          <AudioWaveVisualizer
            isActive={gemini.isUserSpeaking}
            isAiSpeaking={gemini.isAiSpeaking}
          />
        </div>

        {/* Bottom Control Actions */}
        <div className="flex flex-col items-center justify-center gap-4 max-w-md mx-auto w-full pb-2">
          <div className="flex items-center gap-6">
            {/* User Microphone Status Bubble */}
            <div
              className={`w-14 h-14 rounded-2xl flex items-center justify-center transition-all ${
                gemini.isUserSpeaking
                  ? "bg-emerald-500 text-white shadow-lg shadow-emerald-900/50 scale-110"
                  : "bg-black/40 border border-white/20 text-white/70"
              }`}
              title={gemini.isUserSpeaking ? "You are speaking" : "Microphone active"}
            >
              <Mic className="w-6 h-6" />
            </div>

            {/* End Assessment Action Button */}
            <button
              onClick={handleEnd}
              className="h-14 px-8 rounded-2xl bg-black hover:bg-zinc-900 text-white font-extrabold text-sm flex items-center gap-3 shadow-2xl transition hover:scale-105 active:scale-95 cursor-pointer border border-white/20"
            >
              <PhoneOff className="w-5 h-5 text-red-400" />
              <span>Complete Assessment</span>
            </button>
          </div>

          {gemini.error && (
            <div className="bg-red-950/70 border border-red-400/40 text-red-200 text-xs px-4 py-1.5 rounded-full backdrop-blur-md">
              {gemini.error}
            </div>
          )}
        </div>
      </div>
    );
  }

  // ============================================================
  // 3. PROCESSING STATE
  // ============================================================
  if (pageState === "processing") {
    return (
      <DashboardLayout title="English Speaking Assessment" mainClassName="flex-1 p-0 overflow-y-auto">
        <div className="min-h-full w-full bg-[#FF5722] bg-[radial-gradient(rgba(0,0,0,0.18)_1.5px,transparent_1.5px)] bg-[size:22px_22px] flex flex-col items-center justify-center p-6 text-white font-['Inter',sans-serif] space-y-6">
          <div className="w-20 h-20 rounded-full bg-black/40 backdrop-blur-md border border-white/20 flex items-center justify-center shadow-2xl animate-bounce">
            <Loader2 className="w-10 h-10 text-white animate-spin" />
          </div>

          <div className="text-center space-y-2 max-w-lg">
            <h2 className="text-3xl font-black text-white">Generating Your Score Report</h2>
            <p className="text-sm font-medium text-white/80">
              Eva is analyzing your pronunciation, fluency, grammar, vocabulary, and sentence construction.
            </p>
          </div>

          <div className="flex items-center gap-2 px-4 py-2 rounded-full bg-black/30 backdrop-blur-md border border-white/20 text-xs font-bold">
            <Sparkles className="w-4 h-4 text-amber-300" />
            <span>Analyzing response metrics{".".repeat((pollCount % 3) + 1)}</span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 max-w-xl w-full pt-4">
            {["Pronunciation", "Fluency", "Grammar", "Vocabulary", "Construction", "Comprehension", "Coherence", "Conversation"].map(
              (dim, i) => (
                <div
                  key={dim}
                  className={`text-xs font-extrabold uppercase px-3.5 py-2 rounded-xl text-center backdrop-blur-md transition-all ${
                    pollCount > i
                      ? "bg-black/60 text-white border border-white/30"
                      : "bg-black/20 text-white/50 border border-white/10"
                  }`}
                >
                  {dim}
                </div>
              )
            )}
          </div>
        </div>
      </DashboardLayout>
    );
  }

  // ============================================================
  // 4. ERROR STATE
  // ============================================================
  return (
    <DashboardLayout title="English Speaking Assessment" mainClassName="flex-1 p-0 overflow-y-auto">
      <div className="min-h-full w-full bg-[#FF5722] bg-[radial-gradient(rgba(0,0,0,0.18)_1.5px,transparent_1.5px)] bg-[size:22px_22px] flex flex-col items-center justify-center p-6 text-white font-['Inter',sans-serif] space-y-6">
        <div className="w-16 h-16 rounded-full bg-black/40 backdrop-blur-md border border-white/20 flex items-center justify-center">
          <AlertCircle className="w-8 h-8 text-red-400" />
        </div>
        <div className="text-center space-y-2">
          <h2 className="text-2xl font-black text-white">Session Interrupted</h2>
          <p className="text-sm text-white/90 max-w-md bg-black/30 backdrop-blur-md px-4 py-3 rounded-xl border border-white/15">
            {errorMessage || "We encountered an issue during your assessment session. You can restart anytime."}
          </p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={() => {
              setPageState("pre-session");
              setSession(null);
              setErrorMessage("");
            }}
            className="bg-black text-white font-bold text-sm px-8 py-3.5 rounded-2xl hover:bg-zinc-900 transition shadow-2xl cursor-pointer"
          >
            Try Again
          </button>
        </div>
      </div>
    </DashboardLayout>
  );
};

// ============================================================
// Realtime Audio Wave Visualizer
// ============================================================
const AudioWaveVisualizer: React.FC<{ isActive: boolean; isAiSpeaking: boolean }> = ({
  isActive,
  isAiSpeaking,
}) => {
  const bars = 28;

  return (
    <div className="flex items-center justify-center gap-1.5 h-16 w-72 px-4 py-2 rounded-2xl bg-black/30 backdrop-blur-md border border-white/15">
      {Array.from({ length: bars }).map((_, i) => {
        const isCenter = Math.abs(i - bars / 2) < bars / 4;
        const maxHeight = isCenter ? 48 : 22;
        const baseHeight = 6;
        const animating = isActive || isAiSpeaking;

        return (
          <div
            key={i}
            className={`rounded-full transition-all ${
              isActive
                ? "bg-emerald-300 shadow-sm shadow-emerald-400"
                : isAiSpeaking
                ? "bg-white shadow-sm shadow-white"
                : "bg-white/30"
            }`}
            style={{
              width: 4,
              height: animating ? undefined : baseHeight,
              animation: animating
                ? `waveBar ${0.25 + Math.random() * 0.45}s ease-in-out infinite alternate`
                : "none",
              minHeight: baseHeight,
              maxHeight: animating ? maxHeight : baseHeight,
            }}
          />
        );
      })}

      <style>{`
        @keyframes waveBar {
          0% { height: 6px; }
          100% { height: var(--max-h, 44px); }
        }
      `}</style>
    </div>
  );
};

export default SpeakingAssessment;
