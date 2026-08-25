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
} from "lucide-react";
import {
  createAssessmentSession,
  completeAssessmentSession,
  getAssessmentSessions,
  getAssessmentSession,
  type AssessmentSession,
} from "@/lib/api/assessment";
import { useGeminiLiveSession } from "./hooks/useGeminiLiveSession";
import { formatTime } from "@/lib/utils";

// ============================================================
// Page States
// ============================================================
type PageState = "pre-session" | "active" | "processing" | "error";

export const SpeakingAssessment: React.FC = () => {
  const navigate = useNavigate();
  const [pageState, setPageState] = useState<PageState>("pre-session");
  const [session, setSession] = useState<AssessmentSession | null>(null);
  const [pastSessions, setPastSessions] = useState<AssessmentSession[]>([]);
  const [micPermission, setMicPermission] = useState<"unknown" | "granted" | "denied">("unknown");
  const [isStarting, setIsStarting] = useState(false);
  const [pollCount, setPollCount] = useState(0);
  const pollRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const gemini = useGeminiLiveSession(session?.id ?? null);

  // Load past sessions on mount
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
    try {
      const newSession = await createAssessmentSession();
      setSession(newSession);
      setPageState("active");

      // Small delay to let state update, then connect
      await new Promise<void>((r) => setTimeout(r, 300));
    } catch (err: any) {
      console.error("Failed to start:", err);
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

  // End assessment
  const handleEnd = useCallback(async () => {
    if (!session) return;

    gemini.disconnect();
    setPageState("processing");

    try {
      await completeAssessmentSession(session.id, gemini.questionCount, gemini.sessionTime);

      // Start polling for READY status
      let polls = 0;
      pollRef.current = setInterval(async () => {
        polls++;
        setPollCount(polls);
        try {
          const updated = await getAssessmentSession(session.id);
          if (updated.assessment_status === "READY") {
            clearInterval(pollRef.current!);
            pollRef.current = null;
            navigate(`/assessment/${session.id}/result`);
          } else if (updated.assessment_status === "FAILED") {
            clearInterval(pollRef.current!);
            pollRef.current = null;
            setPageState("error");
          }
        } catch {
          // continue polling
        }
        // Stop after 2 minutes
        if (polls > 40) {
          clearInterval(pollRef.current!);
          pollRef.current = null;
          navigate(`/assessment/${session.id}/result`);
        }
      }, 3000);
    } catch (err) {
      console.error("Failed to complete:", err);
      setPageState("error");
    }
  }, [session, gemini, navigate]);

  // Cleanup poll on unmount
  useEffect(() => {
    return () => {
      if (pollRef.current) clearInterval(pollRef.current);
    };
  }, []);

  // ============================================================
  // PRE-SESSION STATE
  // ============================================================
  if (pageState === "pre-session") {
    return (
      <DashboardLayout title="English Speaking Assessment">
        <div className="max-w-3xl mx-auto space-y-8 pb-12">
          {/* Hero */}
          <div className="bg-gradient-to-br from-zinc-900 via-zinc-900 to-black text-white rounded-3xl p-8 border border-zinc-800 shadow-xl">
            <div className="flex items-center gap-2 mb-4">
              <div className="w-10 h-10 rounded-xl bg-purple-600 flex items-center justify-center">
                <Mic className="w-5 h-5 text-white" />
              </div>
              <span className="text-[10px] font-extrabold uppercase tracking-widest text-zinc-400 bg-white/10 px-3 py-1 rounded-full">
                AI Assessment
              </span>
            </div>

            <h2 className="text-3xl font-black mb-3">English Speaking Assessment</h2>
            <p className="text-zinc-400 text-sm leading-relaxed mb-6">
              Have a natural conversation with our AI interviewer, Eva. She'll ask you questions to evaluate
              your English speaking skills across pronunciation, fluency, grammar, vocabulary, and more.
            </p>

            <div className="grid grid-cols-3 gap-4 mb-8">
              <div className="bg-white/5 rounded-2xl p-4 text-center">
                <Clock className="w-5 h-5 mx-auto mb-2 text-purple-400" />
                <span className="text-xs text-zinc-400">Duration</span>
                <p className="text-sm font-bold text-white">5–7 min</p>
              </div>
              <div className="bg-white/5 rounded-2xl p-4 text-center">
                <Mic className="w-5 h-5 mx-auto mb-2 text-purple-400" />
                <span className="text-xs text-zinc-400">Format</span>
                <p className="text-sm font-bold text-white">Voice Only</p>
              </div>
              <div className="bg-white/5 rounded-2xl p-4 text-center">
                <Trophy className="w-5 h-5 mx-auto mb-2 text-purple-400" />
                <span className="text-xs text-zinc-400">Dimensions</span>
                <p className="text-sm font-bold text-white">8 Skills</p>
              </div>
            </div>

            {/* Mic Status */}
            <div className="flex items-center gap-3 mb-6">
              {micPermission === "granted" ? (
                <div className="flex items-center gap-2 text-emerald-400 text-xs font-semibold bg-emerald-500/10 px-3 py-2 rounded-full border border-emerald-500/20">
                  <CheckCircle2 className="w-4 h-4" />
                  Microphone ready
                </div>
              ) : micPermission === "denied" ? (
                <div className="flex items-center gap-2 text-red-400 text-xs font-semibold bg-red-500/10 px-3 py-2 rounded-full border border-red-500/20">
                  <MicOff className="w-4 h-4" />
                  Microphone blocked — please allow access
                </div>
              ) : (
                <div className="flex items-center gap-2 text-zinc-400 text-xs font-semibold bg-white/5 px-3 py-2 rounded-full">
                  <Mic className="w-4 h-4" />
                  Checking microphone...
                </div>
              )}
            </div>

            {/* Start Button */}
            <button
              onClick={handleStart}
              disabled={isStarting || micPermission === "denied"}
              className="w-full bg-white hover:bg-zinc-200 text-black font-extrabold text-sm h-14 rounded-2xl flex items-center justify-center gap-2 shadow-lg shadow-black/20 transition-all disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
            >
              {isStarting ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  Starting...
                </>
              ) : (
                <>
                  <Phone className="w-5 h-5" />
                  Start Assessment
                </>
              )}
            </button>
          </div>

          {/* Past Assessments */}
          {pastSessions.length > 0 && (
            <div className="space-y-3">
              <h3 className="text-lg font-bold text-[#1a0a3c]">Previous Assessments</h3>
              {pastSessions.map((s) => (
                <button
                  key={s.id}
                  onClick={() => {
                    if (s.assessment_status === "READY") {
                      navigate(`/assessment/${s.id}/result`);
                    }
                  }}
                  className="w-full bg-white p-4 rounded-2xl border border-gray-100 shadow-sm flex items-center justify-between hover:border-gray-300 transition cursor-pointer"
                >
                  <div className="flex items-center gap-3">
                    <div
                      className={`w-10 h-10 rounded-xl flex items-center justify-center text-white text-sm font-bold ${
                        s.assessment_status === "READY"
                          ? "bg-emerald-500"
                          : s.assessment_status === "PROCESSING"
                          ? "bg-amber-500"
                          : s.assessment_status === "FAILED"
                          ? "bg-red-500"
                          : "bg-zinc-400"
                      }`}
                    >
                      {s.overall_score ? Math.round(s.overall_score) : "—"}
                    </div>
                    <div className="text-left">
                      <p className="text-sm font-bold text-gray-800">
                        Session #{s.id}
                      </p>
                      <p className="text-xs text-gray-500">
                        {s.created_at
                          ? new Date(s.created_at).toLocaleDateString("en-US", {
                              month: "short",
                              day: "numeric",
                              year: "numeric",
                            })
                          : "—"}{" "}
                        · {s.question_count || 0} questions · {formatTime(s.duration_seconds || 0)}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span
                      className={`text-[10px] font-bold uppercase px-2 py-1 rounded-full ${
                        s.assessment_status === "READY"
                          ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                          : s.assessment_status === "PROCESSING"
                          ? "bg-amber-50 text-amber-700 border border-amber-200"
                          : s.assessment_status === "FAILED"
                          ? "bg-red-50 text-red-700 border border-red-200"
                          : "bg-gray-50 text-gray-600 border border-gray-200"
                      }`}
                    >
                      {s.assessment_status}
                    </span>
                    {s.assessment_status === "READY" && (
                      <ChevronRight className="w-4 h-4 text-gray-400" />
                    )}
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
      </DashboardLayout>
    );
  }

  // ============================================================
  // ACTIVE SESSION STATE — Immersive voice interface with wave
  // ============================================================
  if (pageState === "active") {
    return (
      <div className="fixed inset-0 bg-gradient-to-b from-zinc-950 via-zinc-900 to-black flex flex-col items-center justify-center z-50">
        {/* Top Bar */}
        <div className="absolute top-0 left-0 right-0 flex items-center justify-between px-6 py-4">
          <div className="flex items-center gap-3">
            {gemini.connectionStatus === "connected" ? (
              <Wifi className="w-4 h-4 text-emerald-400" />
            ) : gemini.connectionStatus === "connecting" ? (
              <Loader2 className="w-4 h-4 text-amber-400 animate-spin" />
            ) : (
              <WifiOff className="w-4 h-4 text-red-400" />
            )}
            <span className="text-xs font-semibold text-zinc-500 uppercase tracking-wider">
              {gemini.connectionStatus === "connected"
                ? "Connected"
                : gemini.connectionStatus === "connecting"
                ? "Connecting..."
                : "Disconnected"}
            </span>
          </div>
          <div className="flex items-center gap-4">
            <span className="text-xs font-bold text-zinc-400 tabular-nums">
              {formatTime(gemini.sessionTime)}
            </span>
            <span className="text-[10px] font-bold text-zinc-500 bg-white/5 px-2 py-1 rounded-full">
              Q{gemini.questionCount}
            </span>
          </div>
        </div>

        {/* Center — Avatar + Wave */}
        <div className="flex flex-col items-center gap-8">
          {/* AI Avatar with pulse ring */}
          <div className="relative">
            {/* Outer pulse rings when AI is speaking */}
            {gemini.isAiSpeaking && (
              <>
                <div className="absolute inset-[-20px] rounded-full border-2 border-purple-500/30 animate-ping" style={{ animationDuration: "1.5s" }} />
                <div className="absolute inset-[-12px] rounded-full border-2 border-purple-500/20 animate-ping" style={{ animationDuration: "2s" }} />
              </>
            )}
            <div
              className={`w-28 h-28 rounded-full flex items-center justify-center transition-all duration-300 ${
                gemini.isAiSpeaking
                  ? "bg-gradient-to-br from-purple-600 to-purple-800 shadow-lg shadow-purple-500/30"
                  : "bg-gradient-to-br from-zinc-700 to-zinc-800"
              }`}
            >
              <span className="text-3xl font-black text-white">E</span>
            </div>
          </div>

          {/* Status Text */}
          <div className="text-center">
            <p className="text-sm font-bold text-white mb-1">
              {gemini.isAiSpeaking
                ? "Eva is speaking..."
                : gemini.isConnected
                ? "Listening..."
                : "Connecting to Eva..."}
            </p>
            <p className="text-xs text-zinc-500">
              {gemini.isAiSpeaking
                ? "Wait for Eva to finish or start speaking to interrupt"
                : gemini.isConnected
                ? "Speak naturally — Eva is listening"
                : "Setting up your assessment session"}
            </p>
          </div>

          {/* Audio Wave Visualization */}
          <AudioWaveVisualizer
            isActive={gemini.isUserSpeaking}
            isAiSpeaking={gemini.isAiSpeaking}
          />
        </div>

        {/* Bottom Controls */}
        <div className="absolute bottom-0 left-0 right-0 flex items-center justify-center gap-6 pb-10">
          {/* Microphone Indicator */}
          <div
            className={`w-14 h-14 rounded-full flex items-center justify-center transition-all ${
              gemini.isUserSpeaking
                ? "bg-emerald-500 shadow-lg shadow-emerald-500/30 scale-110"
                : "bg-zinc-800 border border-zinc-700"
            }`}
          >
            <Mic className={`w-6 h-6 ${gemini.isUserSpeaking ? "text-white" : "text-zinc-400"}`} />
          </div>

          {/* End Call Button */}
          <button
            onClick={handleEnd}
            className="w-16 h-16 rounded-full bg-red-600 hover:bg-red-700 flex items-center justify-center shadow-lg shadow-red-500/30 transition-all hover:scale-105 cursor-pointer"
          >
            <PhoneOff className="w-7 h-7 text-white" />
          </button>
        </div>

        {/* Error Toast */}
        {gemini.error && (
          <div className="absolute bottom-28 left-1/2 -translate-x-1/2 bg-red-500/10 text-red-400 text-xs font-semibold px-4 py-2 rounded-full border border-red-500/20 flex items-center gap-2">
            <AlertCircle className="w-4 h-4" />
            {gemini.error}
          </div>
        )}
      </div>
    );
  }

  // ============================================================
  // PROCESSING STATE
  // ============================================================
  if (pageState === "processing") {
    return (
      <DashboardLayout title="English Speaking Assessment">
        <div className="flex flex-col items-center justify-center min-h-[60vh] space-y-6">
          <div className="w-20 h-20 rounded-full bg-gradient-to-br from-purple-600 to-purple-800 flex items-center justify-center shadow-lg shadow-purple-500/20 animate-pulse">
            <CheckCircle2 className="w-10 h-10 text-white" />
          </div>

          <div className="text-center space-y-2">
            <h2 className="text-2xl font-extrabold text-[#1a0a3c]">Assessment Complete!</h2>
            <p className="text-sm text-gray-500 max-w-md">
              Your conversation is being analyzed across 8 dimensions.
              This typically takes 15–30 seconds.
            </p>
          </div>

          <div className="flex items-center gap-3 text-purple-600">
            <Loader2 className="w-5 h-5 animate-spin" />
            <span className="text-sm font-bold">Analyzing your responses{".".repeat((pollCount % 3) + 1)}</span>
          </div>

          <div className="grid grid-cols-4 gap-2 mt-4">
            {["Pronunciation", "Fluency", "Grammar", "Vocabulary", "Construction", "Comprehension", "Coherence", "Conversation"].map(
              (dim, i) => (
                <div
                  key={dim}
                  className={`text-[10px] font-bold uppercase px-3 py-1.5 rounded-full text-center transition-all duration-500 ${
                    pollCount > i
                      ? "bg-purple-100 text-purple-700 border border-purple-200"
                      : "bg-gray-100 text-gray-400 border border-gray-200"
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
  // ERROR STATE
  // ============================================================
  return (
    <DashboardLayout title="English Speaking Assessment">
      <div className="flex flex-col items-center justify-center min-h-[60vh] space-y-6">
        <div className="w-16 h-16 rounded-full bg-red-100 flex items-center justify-center">
          <AlertCircle className="w-8 h-8 text-red-600" />
        </div>
        <div className="text-center space-y-2">
          <h2 className="text-xl font-bold text-gray-900">Something went wrong</h2>
          <p className="text-sm text-gray-500 max-w-sm">
            There was an issue with your assessment session. Please try again.
          </p>
        </div>
        <button
          onClick={() => {
            setPageState("pre-session");
            setSession(null);
          }}
          className="bg-black text-white font-bold text-sm px-6 py-3 rounded-xl hover:bg-zinc-800 transition cursor-pointer"
        >
          Try Again
        </button>
      </div>
    </DashboardLayout>
  );
};

// ============================================================
// Audio Wave Visualizer Component
// ============================================================
const AudioWaveVisualizer: React.FC<{ isActive: boolean; isAiSpeaking: boolean }> = ({
  isActive,
  isAiSpeaking,
}) => {
  const bars = 32;

  return (
    <div className="flex items-center justify-center gap-[3px] h-16 w-64">
      {Array.from({ length: bars }).map((_, i) => {
        const isCenter = Math.abs(i - bars / 2) < bars / 4;
        const maxHeight = isCenter ? 56 : 24;
        const baseHeight = 4;
        const animating = isActive || isAiSpeaking;

        return (
          <div
            key={i}
            className={`rounded-full transition-all ${
              isActive
                ? "bg-emerald-400"
                : isAiSpeaking
                ? "bg-purple-400"
                : "bg-zinc-700"
            }`}
            style={{
              width: 3,
              height: animating ? undefined : baseHeight,
              animation: animating
                ? `waveBar ${0.3 + Math.random() * 0.5}s ease-in-out infinite alternate`
                : "none",
              minHeight: baseHeight,
              maxHeight: animating ? maxHeight : baseHeight,
            }}
          />
        );
      })}

      <style>{`
        @keyframes waveBar {
          0% { height: 4px; }
          100% { height: var(--max-h, 40px); }
        }
      `}</style>
    </div>
  );
};

export default SpeakingAssessment;
