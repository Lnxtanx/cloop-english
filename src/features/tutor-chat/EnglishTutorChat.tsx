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
            <span key={i} className="line-through text-red-500 font-medium px-0.5">
              {p.replace(/<\/?del>/g, "")}
            </span>
          );
        }
        if (p.startsWith("<ins>")) {
          return (
            <span key={i} className="font-bold text-green-600 bg-green-50 px-1 rounded">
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
      <div className="max-w-[75%] sm:max-w-[65%] px-4 py-3 rounded-2xl rounded-tr-xs bg-gradient-to-r from-zinc-900 via-zinc-900 to-black text-white text-sm leading-relaxed shadow-sm whitespace-pre-wrap">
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
      <div className="relative max-w-[85%] sm:max-w-[70%]">
        <div className={`p-4 rounded-2xl border shadow-xs ${
          isCorrect 
            ? "bg-green-50 border-green-200 text-gray-900" 
            : "bg-red-50 border-red-200 text-gray-900"
        }`}>
          {msg.diff_html ? (
            <DiffText html={msg.diff_html} />
          ) : (
            <span className="text-sm font-medium">{msg.message}</span>
          )}

          {feedback && !isCorrect && feedback.explanation && (
            <div className="mt-2 pt-2 border-t border-red-200/60 text-xs font-semibold text-red-800 flex items-center gap-1.5">
              <span className="shrink-0 font-bold">💡 Tip:</span>
              <span>{feedback.explanation}</span>
            </div>
          )}
        </div>

        {score !== undefined && (
          <div className="flex items-center justify-end gap-1.5 mt-1 mr-1 text-[11px] font-bold text-gray-500">
            <span>Accuracy:</span>
            <span className={score >= 80 ? "text-green-600 font-extrabold" : score >= 50 ? "text-yellow-600 font-extrabold" : "text-red-600 font-extrabold"}>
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
      <div className="w-8 h-8 rounded-full bg-purple-600 flex items-center justify-center text-white font-bold text-xs shrink-0 shadow-sm mt-0.5">
        C.
      </div>
      <div className="p-4 rounded-2xl rounded-tl-xs bg-white border border-gray-200 text-gray-900 text-sm leading-relaxed shadow-xs space-y-2">
        <FormattedMessage content={msg.message} />
        {msg.message && (
          <button
            type="button"
            onClick={() => onSpeak(msg.message)}
            className="flex items-center gap-1 text-[11px] font-semibold text-purple-600 hover:text-purple-800 transition cursor-pointer pt-1"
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
      <div className="w-7 h-7 rounded-full bg-zinc-900 flex items-center justify-center text-white font-bold text-[10px] shrink-0">
        C.
      </div>
      <div className="bg-white rounded-2xl rounded-tl-xs px-4 py-3 border border-gray-200 shadow-xs">
        <div className="flex gap-1.5">
          <div className="w-2 h-2 rounded-full bg-zinc-400 animate-bounce [animation-delay:-0.3s]" />
          <div className="w-2 h-2 rounded-full bg-zinc-400 animate-bounce [animation-delay:-0.15s]" />
          <div className="w-2 h-2 rounded-full bg-zinc-400 animate-bounce" />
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
    <div className="shrink-0 bg-white border-b border-gray-200 shadow-2xs">
      <button
        onClick={onToggle}
        className="w-full px-4 py-2 flex items-center justify-between text-left hover:bg-gray-50 transition cursor-pointer"
      >
        <div className="flex items-center gap-2">
          <Trophy className="w-4 h-4 text-amber-500" />
          <span className="text-xs font-bold text-gray-900">
            Session Goals ({completedCount}/{goals.length} completed)
          </span>
        </div>
        {open ? <ChevronUp className="w-4 h-4 text-gray-400" /> : <ChevronDown className="w-4 h-4 text-gray-400" />}
      </button>

      {open && (
        <div className="px-4 pb-3 flex gap-2.5 overflow-x-auto">
          {goals.map((g, idx) => {
            const isDone = g.is_completed || g.chat_goal_progress?.[0]?.is_completed;
            return (
              <div
                key={g.id || idx}
                className={`min-w-[130px] p-2.5 rounded-xl border text-xs flex flex-col justify-between transition-all ${
                  isDone 
                    ? "bg-white border-black text-black shadow-xs font-bold" 
                    : "bg-gray-50 border-gray-200 text-gray-700"
                }`}
              >
                <div className="flex items-center justify-between mb-1">
                  <div className="flex items-center gap-1.5">
                    {isDone ? (
                      <div className="w-4 h-4 rounded-full bg-black flex items-center justify-center text-white text-[9px] font-bold">
                        ✓
                      </div>
                    ) : (
                      <div className="w-4 h-4 rounded-full border border-gray-300 flex items-center justify-center text-gray-400 text-[10px]">
                        {idx + 1}
                      </div>
                    )}
                    <span className="text-[10px] font-bold text-gray-500">GOAL {idx + 1}</span>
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
    <DashboardLayout title={topicTitle} mainClassName="flex-1 flex flex-col min-h-0 p-0 overflow-hidden">
      <div className="flex-1 flex flex-col min-h-0 bg-[#F0F2F8]">
        {/* Purple Sub-header Bar (Matching cloop-website Image 1) */}
        <div className="shrink-0 flex items-center justify-between px-4 py-2.5 bg-purple-50/90 border-b border-purple-200">
          <div className="min-w-0 flex items-center gap-2 overflow-hidden">
            <span className="text-sm font-bold text-purple-900 truncate">
              {topicTitle}
            </span>
            <span className="hidden sm:inline text-xs text-purple-600 truncate font-semibold">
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
                  ? "bg-purple-600 text-white shadow-xs hover:bg-purple-700" 
                  : "bg-purple-100 text-purple-700 hover:bg-purple-200"
              }`}
            >
              {isVoiceEnabled ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
              <span>{isVoiceEnabled ? "Voice On" : "Voice Off"}</span>
            </button>

            {/* Timer Pill */}
            <div className="flex items-center gap-1.5 bg-purple-100 px-3 py-1 rounded-full text-xs font-bold text-purple-700 tabular-nums">
              <Clock className="w-3.5 h-3.5 text-purple-600" />
              <span>{fmtTime(elapsed)}</span>
            </div>
          </div>
        </div>

        {/* Learning Goals Bar */}
        {!loading && goals.length > 0 && (
          <GoalsBar goals={goals} open={goalsOpen} onToggle={() => setGoalsOpen((p) => !p)} />
        )}

        {/* Messages Area */}
        <div className="flex-1 overflow-y-auto px-4 py-6 bg-[#F0F2F8]">
          <div className="max-w-3xl mx-auto space-y-4">
            {loading ? (
              <div className="flex flex-col items-center justify-center py-20 space-y-3 text-gray-400">
                <Loader2 className="w-6 h-6 animate-spin text-purple-600" />
                <p className="text-xs font-semibold">Connecting to AI Tutor...</p>
              </div>
            ) : messages.length === 0 ? (
              <div className="flex justify-center items-center py-20 text-gray-400 text-sm">
                <Loader2 className="w-5 h-5 animate-spin text-purple-600 mr-2" />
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
        <div className="shrink-0 border-t border-gray-200 bg-white p-4">
          <div className="max-w-3xl mx-auto">
            {isDone ? (
              <div className="bg-purple-50 border border-purple-200 rounded-2xl p-4 text-center space-y-3">
                <p className="text-sm font-bold text-purple-900">
                  🎉 Congratulations! You have completed all scenario fluency goals.
                </p>
                <button
                  onClick={() => navigate(-1)}
                  className="px-6 py-2.5 bg-black hover:bg-zinc-800 text-white font-bold text-xs rounded-xl shadow-sm transition"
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
                className="flex items-end gap-2"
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
                  placeholder="Type your answer... (Press Enter to send, Shift+Enter for new line)"
                  disabled={sending || loading}
                  className="flex-1 min-h-[48px] max-h-[160px] resize-none overflow-y-auto rounded-xl border border-gray-200 bg-[#f8fafc] px-4 py-3 text-gray-900 text-sm font-medium placeholder-gray-400 focus:outline-none focus:border-purple-500 focus:bg-white transition leading-relaxed"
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
                  className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 transition cursor-pointer mb-1 ${
                    isListening ? "bg-red-500 text-white animate-pulse" : "bg-gray-100 hover:bg-gray-200 text-gray-600"
                  }`}
                  title="Speech Input"
                >
                  {isListening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
                </button>

                {/* Close/Leave button */}
                <button
                  type="button"
                  onClick={() => navigate(-1)}
                  className="w-10 h-10 rounded-full bg-gray-100 hover:bg-gray-200 text-gray-500 flex items-center justify-center shrink-0 transition cursor-pointer mb-1"
                  title="Leave chat"
                >
                  <X className="w-4 h-4" />
                </button>

                {/* Purple Circular Send Button */}
                <button
                  type="submit"
                  disabled={sending || !input.trim()}
                  className="w-10 h-10 rounded-full bg-purple-600 hover:bg-purple-700 disabled:opacity-50 text-white flex items-center justify-center shrink-0 shadow-md transition cursor-pointer mb-1"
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
