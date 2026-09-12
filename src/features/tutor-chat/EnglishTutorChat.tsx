import React, { useEffect, useRef, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { DashboardLayout } from "@/layouts/DashboardLayout";
import { 
  ChevronDown, 
  ChevronUp, 
  Clock, 
  Loader2, 
  Send, 
  Trophy, 
  X, 
  Mic, 
  MicOff, 
  Volume2, 
  VolumeX,
  Sparkles
} from "lucide-react";
import { 
  fetchEnglishChatMessages, 
  sendEnglishChatMessage, 
  TopicChatMessage, 
  TopicGoal, 
  SendMessageResponse 
} from "@/lib/api/topic-chat";
import { fetchScenarioById, Scenario } from "@/lib/api/modules";
import { getTrack, getChapter } from "@/lib/course-catalog";
import GeneralTutorChat from "./GeneralTutorChat";
import FormattedMessage from "@/components/FormattedMessage";

function fmtTime(seconds: number) {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m}:${s.toString().padStart(2, "0")}`;
}

function DiffText({ html }: { html: string }) {
  if (!html) return null;
  const parts = html.replace(/<\/?p>/g, "").split(/(<del>.*?<\/del>|<ins>.*?<\/ins>)/g);
  return (
    <span className="text-sm leading-relaxed">
      {parts.map((p, i) => {
        if (p.startsWith("<del>")) {
          return (
            <span key={i} className="line-through text-red-400 font-medium px-1 bg-red-950/40 rounded">
              {p.replace(/<\/?del>/g, "")}
            </span>
          );
        }
        if (p.startsWith("<ins>")) {
          return (
            <span key={i} className="font-bold text-[#34d399] bg-[#162e20] border border-[#233d2f] px-1 rounded">
              {p.replace(/<\/?ins>/g, "")}
            </span>
          );
        }
        return <span key={i}>{p}</span>;
      })}
    </span>
  );
}

function UserBubble({ msg }: { msg: TopicChatMessage }) {
  return (
    <div className="flex justify-end mb-4">
      <div className="max-w-[85%] sm:max-w-[75%] px-4 py-3 rounded-2xl rounded-tr-xs bg-[#16271e] border border-[#233d2f] text-white text-sm leading-relaxed shadow-xs whitespace-pre-wrap">
        {msg.message}
      </div>
    </div>
  );
}

function CorrectionBubble({ msg }: { msg: TopicChatMessage }) {
  const feedback = msg.feedback;
  const isCorrect = feedback?.is_correct ?? true;
  const score = feedback?.score_percent;

  return (
    <div className="flex justify-end mb-5">
      <div className="relative max-w-[85%] sm:max-w-[75%]">
        <div className={`p-4 rounded-2xl border shadow-xs ${
          isCorrect 
            ? "bg-[#0c1f14] border-[#1d3e29] text-emerald-100" 
            : "bg-[#281515] border-[#522222] text-rose-100"
        }`}>
          {msg.diff_html ? (
            <DiffText html={msg.diff_html} />
          ) : (
            <span className="text-sm font-medium">{msg.message}</span>
          )}

          {feedback && !isCorrect && feedback.explanation && (
            <div className="mt-2.5 pt-2.5 border-t border-[#3e1f1f] text-xs font-semibold text-rose-200 flex items-center gap-1.5">
              <span className="shrink-0 font-bold text-amber-400">💡 Tip:</span>
              <span>{feedback.explanation}</span>
            </div>
          )}
        </div>

        {score !== undefined && (
          <div className="flex items-center justify-end gap-1.5 mt-1 mr-1 text-[11px] font-bold text-[#8ea096]">
            <span>Accuracy:</span>
            <span className={score >= 80 ? "text-[#34d399] font-extrabold" : score >= 50 ? "text-amber-400 font-extrabold" : "text-red-400 font-extrabold"}>
              {score}%
            </span>
          </div>
        )}
      </div>
    </div>
  );
}

function AiBubble({ msg, onSpeak }: { msg: TopicChatMessage; onSpeak: (text: string) => void }) {
  return (
    <div className="flex justify-start gap-2.5 mb-4 max-w-[85%] sm:max-w-[75%]">
      <div className="w-8 h-8 rounded-xl bg-[#16271e] border border-[#233d2f] text-[#34d399] font-black text-xs flex items-center justify-center shrink-0 shadow-sm mt-0.5">
        C.
      </div>
      <div className="p-4 rounded-2xl rounded-tl-xs bg-[#14201a] border border-[#1e2f25] text-slate-100 text-sm leading-relaxed shadow-xs space-y-2">
        <FormattedMessage content={msg.message} />
        {msg.message && (
          <button
            type="button"
            onClick={() => onSpeak(msg.message)}
            className="flex items-center gap-1 text-[11px] font-bold text-[#34d399] hover:text-[#6ee7b7] transition cursor-pointer pt-1"
          >
            <Volume2 className="w-3.5 h-3.5" />
            <span>Listen</span>
          </button>
        )}
      </div>
    </div>
  );
}

function TypingDots() {
  return (
    <div className="flex items-end gap-2.5 mb-5">
      <div className="w-8 h-8 rounded-xl bg-[#16271e] border border-[#233d2f] text-[#34d399] font-black text-xs flex items-center justify-center shrink-0 shadow-sm">
        C.
      </div>
      <div className="bg-[#14201a] rounded-2xl rounded-tl-xs px-4 py-3 border border-[#1e2f25] shadow-xs">
        <div className="flex gap-1.5">
          <div className="w-2 h-2 rounded-full bg-[#34d399] animate-bounce [animation-delay:-0.3s]" />
          <div className="w-2 h-2 rounded-full bg-[#34d399] animate-bounce [animation-delay:-0.15s]" />
          <div className="w-2 h-2 rounded-full bg-[#34d399] animate-bounce" />
        </div>
      </div>
    </div>
  );
}

function GoalsBar({ 
  goals, 
  open, 
  onToggle 
}: { 
  goals: TopicGoal[]; 
  open: boolean; 
  onToggle: () => void 
}) {
  if (!goals || goals.length === 0) return null;

  const completedCount = goals.filter((g) => g.is_completed || g.chat_goal_progress?.[0]?.is_completed).length;

  return (
    <div className="shrink-0 bg-[#0c1410] border-b border-[#18261e] shadow-xs">
      <button
        onClick={onToggle}
        className="w-full px-4 py-2 flex items-center justify-between text-left hover:bg-[#111c16] transition cursor-pointer"
      >
        <div className="flex items-center gap-2">
          <Trophy className="w-4 h-4 text-amber-400" />
          <span className="text-xs font-bold text-white">
            Session Goals ({completedCount}/{goals.length} completed)
          </span>
        </div>
        {open ? <ChevronUp className="w-4 h-4 text-[#8ea096]" /> : <ChevronDown className="w-4 h-4 text-[#8ea096]" />}
      </button>

      {open && (
        <div className="px-4 pb-3 flex gap-2.5 overflow-x-auto no-scrollbar">
          {goals.map((g, idx) => {
            const isDone = g.is_completed || g.chat_goal_progress?.[0]?.is_completed;
            return (
              <div
                key={g.id || idx}
                className={`min-w-[130px] p-2.5 rounded-xl border text-xs flex flex-col justify-between transition-all ${
                  isDone 
                    ? "bg-[#16271e] border-[#34d399]/60 text-white shadow-xs font-bold" 
                    : "bg-[#101914] border-[#1e2f25] text-[#8ea096]"
                }`}
              >
                <div className="flex items-center justify-between mb-1">
                  <div className="flex items-center gap-1.5">
                    {isDone ? (
                      <div className="w-4 h-4 rounded-full bg-[#34d399] flex items-center justify-center text-[#063321] text-[9px] font-bold">
                        ✓
                      </div>
                    ) : (
                      <div className="w-4 h-4 rounded-full border border-[#1e2f25] flex items-center justify-center text-[#62776d] text-[10px]">
                        {idx + 1}
                      </div>
                    )}
                    <span className="text-[10px] font-bold text-[#62776d]">GOAL {idx + 1}</span>
                  </div>
                </div>
                <p className="text-[11px] font-bold line-clamp-2 leading-tight">{g.title}</p>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

export const EnglishTutorChat: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const trackKey = searchParams.get("track");
  const chapterKey = searchParams.get("chapter");
  const rawScenarioId = searchParams.get("scenario") || searchParams.get("topicId");

  if (!rawScenarioId && !trackKey && !chapterKey) {
    return <GeneralTutorChat />;
  }

  const scenarioIdParam = rawScenarioId || (trackKey && chapterKey ? `${trackKey}_${chapterKey}` : "1");
  const courseChapter = trackKey && chapterKey ? getChapter(trackKey, chapterKey) : null;
  const courseTrack = trackKey ? getTrack(trackKey) : null;

  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [scenario, setScenario] = useState<Scenario | null>(null);
  const [messages, setMessages] = useState<TopicChatMessage[]>([]);
  const [goals, setGoals] = useState<TopicGoal[]>([]);
  const [input, setInput] = useState("");
  const [isDone, setIsDone] = useState(false);
  const [goalsOpen, setGoalsOpen] = useState(true);

  const [elapsed, setElapsed] = useState(0);
  const [isVoiceEnabled, setIsVoiceEnabled] = useState(true);
  const [isListening, setIsListening] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const scrollToBottom = () => {
    setTimeout(() => messagesEndRef.current?.scrollIntoView({ behavior: "smooth" }), 100);
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, sending]);

  useEffect(() => {
    const textarea = textareaRef.current;
    if (textarea) {
      textarea.style.height = "auto";
      textarea.style.height = `${Math.min(Math.max(textarea.scrollHeight, 48), 160)}px`;
    }
  }, [input]);

  useEffect(() => {
    if (isDone) return;
    const interval = setInterval(() => setElapsed((prev) => prev + 1), 1000);
    return () => clearInterval(interval);
  }, [isDone]);

  const handleSpeak = (text: string) => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = 0.95;
      utterance.pitch = 1.0;
      window.speechSynthesis.speak(utterance);
    }
  };

  useEffect(() => {
    let isMounted = true;
    setLoading(true);

    if (courseChapter) {
      const chapterGoals: TopicGoal[] = courseChapter.topics.map((t, idx) => ({
        id: idx + 1,
        title: t,
        is_completed: false,
      }));

      const greeting = `Hello! Welcome to our practice on "${courseChapter.title}". Let's get started: ${courseChapter.topics[0] || "How are you doing today?"}`;

      setGoals(chapterGoals);
      setMessages([
        {
          id: 1,
          sender: "ai",
          message: greeting,
        },
      ]);
      setLoading(false);
      return;
    }

    if (rawScenarioId) {
      Promise.all([
        fetchScenarioById(rawScenarioId),
        fetchEnglishChatMessages(rawScenarioId).catch(() => null)
      ]).then(([scData, chatData]) => {
        if (!isMounted) return;
        if (scData) setScenario(scData);

        if (chatData) {
          setMessages(chatData.messages || []);
          setGoals(chatData.goals || []);
          setIsDone(chatData.topic?.is_completed || chatData.session_ended || false);
        }
        setLoading(false);
      });
    }

    return () => {
      isMounted = false;
    };
  }, [rawScenarioId, trackKey, chapterKey]);

  const handleSend = async (textToSend?: string) => {
    const messageText = (textToSend || input).trim();
    if (!messageText || sending) return;

    setInput("");
    setSending(true);

    const tempUserMsgId = Date.now();
    setMessages((prev) => [
      ...prev,
      { id: tempUserMsgId, sender: "user", message: messageText }
    ]);

    try {
      const response: SendMessageResponse = await sendEnglishChatMessage(scenarioIdParam, {
        message: messageText,
        session_time_seconds: elapsed,
        voice_enabled: isVoiceEnabled
      });

      if (response.goals) {
        setGoals(response.goals);
      }

      if (response.all_goals_completed || response.session_ended) {
        setIsDone(true);
      }

      // Update user message with real correction bubble
      const corr = response.userCorrection;
      if (corr) {
        setMessages((prev) =>
          prev.map((m) =>
            m.id === tempUserMsgId
              ? {
                  ...m,
                  id: response.userMessage?.id || tempUserMsgId,
                  message_type: "user_correction",
                  diff_html: corr.diff_html,
                  emoji: corr.emoji,
                  feedback: corr.feedback
                }
              : m
          )
        );
      }

      // Add AI Response Messages
      const aiMsgs = response.aiMessages || response.messages || [];
      if (aiMsgs.length > 0) {
        setMessages((prev) => [...prev, ...aiMsgs]);

        if (isVoiceEnabled && aiMsgs[0]?.message) {
          handleSpeak(aiMsgs[0].message);
        }
      }
    } catch (err) {
      console.error("Failed to send message:", err);
    } finally {
      setSending(false);
      setTimeout(() => textareaRef.current?.focus(), 50);
    }
  };

  const topicTitle = scenario?.title || "English Conversational Practice";

  return (
    <DashboardLayout title={topicTitle} hideBottomNav={true} mainClassName="flex-1 flex flex-col min-h-0 p-0 overflow-hidden bg-[#0e1612]">
      <div className="flex-1 flex flex-col min-h-0 bg-[#0e1612] text-slate-100 font-['Plus_Jakarta_Sans','Inter',system-ui,sans-serif]">
        {/* Dark Sub-header Bar */}
        <div className="shrink-0 flex items-center justify-between px-4 py-2.5 bg-[#0a110e] border-b border-[#18261e]">
          <div className="min-w-0 flex items-center gap-2 overflow-hidden">
            <span className="text-sm font-bold text-white truncate">
              {topicTitle}
            </span>
            <span className="hidden sm:inline text-xs text-[#8ea096] truncate font-semibold">
              • English → Practical Speaking
            </span>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            {/* Voice On/Off button */}
            <button
              type="button"
              onClick={() => setIsVoiceEnabled((prev) => !prev)}
              className={`px-3 py-1 rounded-full text-xs font-semibold flex items-center gap-1.5 transition cursor-pointer ${
                isVoiceEnabled 
                  ? "bg-[#34d399] text-[#063321] shadow-xs hover:bg-[#2ecc8f]" 
                  : "bg-[#14201a] text-[#8ea096] border border-[#1e2f25] hover:text-white"
              }`}
            >
              {isVoiceEnabled ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
              <span>{isVoiceEnabled ? "Voice On" : "Voice Off"}</span>
            </button>

            {/* Timer Pill */}
            <div className="flex items-center gap-1.5 bg-[#14201a] border border-[#1e2f25] px-3 py-1 rounded-full text-xs font-bold text-slate-200 tabular-nums">
              <Clock className="w-3.5 h-3.5 text-[#34d399]" />
              <span>{fmtTime(elapsed)}</span>
            </div>
          </div>
        </div>

        {/* Learning Goals Bar */}
        {!loading && goals.length > 0 && (
          <GoalsBar goals={goals} open={goalsOpen} onToggle={() => setGoalsOpen((p) => !p)} />
        )}

        {/* Messages Area */}
        <div className="flex-1 overflow-y-auto px-4 py-6 bg-[#0e1612]">
          <div className="max-w-3xl mx-auto space-y-4">
            {loading ? (
              <div className="flex flex-col items-center justify-center py-20 space-y-3 text-[#8ea096]">
                <Loader2 className="w-6 h-6 animate-spin text-[#34d399]" />
                <p className="text-xs font-semibold">Connecting to Cloop...</p>
              </div>
            ) : messages.length === 0 ? (
              <div className="flex justify-center items-center py-20 text-[#8ea096] text-sm">
                <Loader2 className="w-5 h-5 animate-spin text-[#34d399] mr-2" />
                Initializing scenario...
              </div>
            ) : (
              messages.map((msg, index) => {
                if (msg.message_type === "user_correction" || msg.diff_html) {
                  return <CorrectionBubble key={msg.id || index} msg={msg} />;
                }
                if (msg.sender === "user") {
                  return <UserBubble key={msg.id || index} msg={msg} />;
                }
                return (
                  <AiBubble 
                    key={msg.id || index} 
                    msg={msg} 
                    onSpeak={handleSpeak}
                  />
                );
              })
            )}

            {sending && <TypingDots />}

            <div ref={messagesEndRef} />
          </div>
        </div>

        {/* Input Bar (Auto-expanding Multiline Support) */}
        <div className="shrink-0 border-t border-[#18261e] bg-[#0a110e] p-2 sm:p-4">
          <div className="max-w-3xl mx-auto">
            {isDone ? (
              <div className="bg-[#14201a] border border-[#1e2f25] rounded-2xl p-4 text-center space-y-3">
                <p className="text-sm font-bold text-white">
                  🎉 Congratulations! You have completed all scenario fluency goals.
                </p>
                <button
                  onClick={() => navigate(-1)}
                  className="px-6 py-2.5 bg-[#34d399] hover:bg-[#2ecc8f] text-[#063321] font-bold text-xs rounded-xl shadow-sm transition cursor-pointer"
                >
                  ← Back to Topics
                </button>
              </div>
            ) : (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  handleSend();
                }}
                className="flex items-end gap-1.5 sm:gap-2"
              >
                <textarea
                  ref={textareaRef}
                  rows={1}
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && !e.shiftKey) {
                      e.preventDefault();
                      handleSend();
                    }
                  }}
                  placeholder="Type your answer..."
                  disabled={sending || loading}
                  className="flex-1 min-h-[44px] sm:min-h-[48px] max-h-[160px] resize-none overflow-y-auto rounded-xl sm:rounded-2xl border border-[#1e2f25] bg-[#101914] px-3 sm:px-4 py-2.5 sm:py-3 text-white text-xs sm:text-sm font-medium placeholder-[#62776d] focus:outline-none focus:border-[#34d399] focus:bg-[#121c17] transition leading-relaxed"
                  autoFocus
                />

                {/* Microphone button */}
                <button
                  type="button"
                  onClick={() => {
                    if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
                      const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
                      const recognition = new SpeechRecognition();
                      recognition.lang = 'en-US';
                      recognition.onstart = () => setIsListening(true);
                      recognition.onend = () => setIsListening(false);
                      recognition.onresult = (event: any) => {
                        const transcript = event.results[0][0].transcript;
                        if (transcript) setInput(transcript);
                      };
                      recognition.start();
                    }
                  }}
                  disabled={sending}
                  className={`w-10 h-10 sm:w-11 sm:h-11 rounded-xl sm:rounded-2xl flex items-center justify-center shrink-0 transition cursor-pointer mb-0.5 border border-[#1e2f25] ${
                    isListening ? "bg-red-500 text-white animate-pulse" : "bg-[#14201a] hover:bg-[#18261f] text-[#8ea096] hover:text-white"
                  }`}
                  title="Speech Input"
                >
                  {isListening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
                </button>

                {/* Mint Circular Send Button */}
                <button
                  type="submit"
                  disabled={sending || !input.trim()}
                  className="w-10 h-10 sm:w-11 sm:h-11 rounded-xl sm:rounded-2xl bg-[#34d399] hover:bg-[#2ecc8f] disabled:opacity-30 text-[#063321] flex items-center justify-center shrink-0 shadow-md transition cursor-pointer mb-0.5"
                >
                  {sending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default EnglishTutorChat;
