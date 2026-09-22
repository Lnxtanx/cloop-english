import React, { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowRight, Check, ChevronLeft, Sparkles } from "lucide-react";
import { signupUser } from "@/lib/api/auth";

type QuestionType = "text" | "single-choice" | "multi-choice";

interface QuestionOption {
  label: string;
  value: string;
}

interface Question {
  key: string;
  bot: string;
  required: boolean;
  type: QuestionType;
  options?: QuestionOption[];
}

interface ChatMessage {
  id: number;
  sender: "bot" | "user";
  text: string;
  type?: "error" | "warning" | "success";
}

const QUESTIONS: Question[] = [
  {
    key: "name",
    bot: "Welcome to Cloop English! 👋\n\nWhat's your name?",
    required: true,
    type: "text",
  },
  {
    key: "study_goal",
    bot: "Nice to meet you! 🎓\n\nWhat is your primary English learning goal? (Select one or more)",
    required: true,
    type: "multi-choice",
    options: [
      { label: "🌟 All Topics (Complete Fluency)", value: "All Topics & Complete Fluency" },
      { label: "Business & Workplace English", value: "Business & Workplace English" },
      { label: "Everyday Social Conversations", value: "Everyday Social Conversations" },
      { label: "Job Interview Preparation", value: "Job Interview Preparation" },
      { label: "IELTS / TOEFL Speaking Prep", value: "IELTS / TOEFL Speaking Prep" },
      { label: "Public Speaking & Accent Clarity", value: "Public Speaking & Accent Clarity" },
    ],
  },
  {
    key: "fluencyLevel",
    bot: "Great choice! What is your current target fluency level?",
    required: true,
    type: "single-choice",
    options: [
      { label: "Elementary (A1-A2)", value: "Elementary" },
      { label: "Intermediate (B1-B2)", value: "Intermediate" },
      { label: "Advanced (C1-C2)", value: "Advanced" },
    ],
  },
  {
    key: "preferred_language",
    bot: "What is your preferred native language for learning explanations?",
    required: false,
    type: "single-choice",
    options: [
      { label: "English", value: "English" },
      { label: "Hindi (हिन्दी)", value: "Hindi" },
      { label: "Spanish (Español)", value: "Spanish" },
      { label: "Arabic (العربية)", value: "Arabic" },
      { label: "French (Français)", value: "French" },
    ],
  },
];

export const Signup: React.FC = () => {
  const navigate = useNavigate();
  const [currentIndex, setCurrentIndex] = useState(0);
  const [formData, setFormData] = useState<Record<string, string>>({});
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputValue, setInputValue] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [hasCompleted, setHasCompleted] = useState(false);
  const [generatedGuestId, setGeneratedGuestId] = useState("");
  const [selectedValues, setSelectedValues] = useState<string[]>([]);
  const [error, setError] = useState("");
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const currentQuestion = QUESTIONS[currentIndex] || null;

  useEffect(() => {
    setSelectedValues([]);
  }, [currentIndex]);

  useEffect(() => {
    setMessages([{ id: Date.now(), sender: "bot", text: QUESTIONS[0].bot }]);
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isTyping]);

  const addMessage = (message: ChatMessage) => setMessages((prev) => [...prev, message]);

  const showNextQuestion = (nextIndex: number) => {
    if (nextIndex >= QUESTIONS.length) {
      submitSignup();
      return;
    }

    setCurrentIndex(nextIndex);
    setIsTyping(true);
    setTimeout(() => {
      setIsTyping(false);
      addMessage({ id: Date.now(), sender: "bot", text: QUESTIONS[nextIndex].bot });
      inputRef.current?.focus();
    }, 400);
  };

  const handleTextSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentQuestion || isLoading) return;

    const trimmed = inputValue.trim();
    if (!trimmed && currentQuestion.required) {
      setError("Please provide an answer before proceeding.");
      return;
    }

    setError("");
    if (trimmed) {
      addMessage({ id: Date.now() + 1, sender: "user", text: trimmed });
      setFormData((f) => ({ ...f, [currentQuestion.key]: trimmed }));
    }

    setInputValue("");
    showNextQuestion(currentIndex + 1);
  };

  const handleOptionSelect = (option: QuestionOption) => {
    if (!currentQuestion || isLoading) return;
    addMessage({ id: Date.now() + 1, sender: "user", text: option.label });
    setFormData((f) => ({ ...f, [currentQuestion.key]: option.value }));
    showNextQuestion(currentIndex + 1);
  };

  const handleToggleOption = (val: string) => {
    if (val === "All Topics & Complete Fluency") {
      const allValues = currentQuestion?.options?.map((o) => o.value) || [];
      if (selectedValues.length === allValues.length) {
        setSelectedValues([]);
      } else {
        setSelectedValues(allValues);
      }
      return;
    }

    setSelectedValues((prev) => {
      const withoutAll = prev.filter((v) => v !== "All Topics & Complete Fluency");
      if (prev.includes(val)) {
        return withoutAll.filter((v) => v !== val);
      } else {
        const next = [...withoutAll, val];
        const regularOptions = currentQuestion?.options?.filter((o) => o.value !== "All Topics & Complete Fluency") || [];
        if (next.length === regularOptions.length) {
          return currentQuestion?.options?.map((o) => o.value) || next;
        }
        return next;
      }
    });
  };

  const handleMultiChoiceSubmit = (valuesToSubmit?: string[]) => {
    const finalValues = valuesToSubmit || selectedValues;
    if (!currentQuestion || isLoading || finalValues.length === 0) return;

    const isAll =
      finalValues.includes("All Topics & Complete Fluency") ||
      finalValues.length >= (currentQuestion.options?.length || 1) - 1;

    const displayLabel = isAll
      ? "🌟 All Topics (Complete English Fluency)"
      : finalValues.filter((v) => v !== "All Topics & Complete Fluency").join(", ");

    const savedValue = isAll
      ? "All Topics & Complete Fluency"
      : finalValues.filter((v) => v !== "All Topics & Complete Fluency").join(", ");

    addMessage({ id: Date.now() + 1, sender: "user", text: displayLabel });
    setFormData((f) => ({ ...f, [currentQuestion.key]: savedValue }));
    setSelectedValues([]);
    showNextQuestion(currentIndex + 1);
  };


  const submitSignup = async () => {
    setIsLoading(true);
    setIsTyping(true);
    addMessage({ id: Date.now() + 1, sender: "bot", text: "Setting up your Cloop English account..." });

    try {
      const result = await signupUser({
        name: formData.name || "Learner",
        study_goal: formData.study_goal || "English Fluency",
        fluencyLevel: formData.fluencyLevel || "Intermediate",
        preferred_language: formData.preferred_language || "English",
      });

      const guestId = result.guestId || `GUEST-${Math.floor(10000 + Math.random() * 90000)}`;
      setGeneratedGuestId(guestId);
      setHasCompleted(true);
      setIsTyping(false);

      addMessage({ id: Date.now() + 2, sender: "bot", text: "🎉 You're all set!", type: "success" });
      addMessage({ id: Date.now() + 3, sender: "bot", text: `Your User ID is:\n\n**${guestId}**\n\nSave this ID to log in next time.`, type: "success" });
    } catch (err: any) {
      setError(err.message || "Signup failed");
      addMessage({ id: Date.now() + 2, sender: "bot", text: err.message || "Signup failed", type: "error" });
      setIsTyping(false);
    } finally {
      setIsLoading(false);
    }
  };

  const copyToClipboard = () => {
    navigator.clipboard.writeText(generatedGuestId);
  };

  return (
    <div className="fixed inset-0 bg-[#0e1612] text-slate-100 flex flex-col font-['Plus_Jakarta_Sans','Inter',system-ui,sans-serif]">
      {/* Header */}
      <header className="shrink-0 flex items-center justify-between px-4 py-3 border-b border-[#18261e] bg-[#0a110e]/90 backdrop-blur-md z-50">
        <button
          onClick={() => navigate("/")}
          className="flex items-center gap-1.5 text-[#8ea096] hover:text-white transition-colors cursor-pointer"
        >
          <ChevronLeft className="w-5 h-5" />
          <span className="text-sm font-semibold hidden sm:inline">Back to Home</span>
        </button>

        <Link to="/" className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-emerald-600 flex items-center justify-center text-white font-extrabold text-base shadow-sm shrink-0">
            C.
          </div>
          <div className="flex items-baseline gap-1.5">
            <span className="font-extrabold text-white text-lg tracking-tight">Cloop</span>
            <span className="text-[10px] font-extrabold text-emerald-300 bg-emerald-950/80 border border-emerald-800/60 px-1.5 py-0.5 rounded uppercase tracking-wider">
              English
            </span>
          </div>
        </Link>

        <Link to="/" className="text-xs sm:text-sm font-bold text-[#34d399] hover:underline">
          Log in
        </Link>
      </header>

      {/* Chat Messages */}
      <div className="flex-1 overflow-y-auto px-4 py-6">
        <div className="max-w-2xl mx-auto space-y-4">
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex ${msg.sender === "bot" ? "justify-start" : "justify-end"}`}
            >
              <div
                className={`max-w-[90%] sm:max-w-[80%] ${
                  msg.sender === "bot"
                    ? "bg-[#14201a] text-slate-100 border border-[#1e2f25] shadow-sm rounded-2xl rounded-bl-xs px-4 py-3"
                    : "bg-[#16271e] text-white border border-[#233d2f] rounded-2xl rounded-br-xs px-4 py-3 shadow-xs"
                }`}
              >
                <p className="text-sm sm:text-base leading-relaxed whitespace-pre-wrap">
                  {msg.text.includes("**") ? (
                    msg.text.split("**").map((part, i) =>
                      i % 2 === 1 ? (
                        <strong key={i} className="font-bold text-[#34d399]">{part}</strong>
                      ) : (
                        <span key={i}>{part}</span>
                      )
                    )
                  ) : (
                    msg.text
                  )}
                </p>
              </div>
            </div>
          ))}

          {isTyping && (
            <div className="flex items-center gap-1.5 text-[#62776d] pl-2">
              <div className="w-2 h-2 bg-[#34d399] rounded-full animate-bounce [animation-delay:-0.3s]" />
              <div className="w-2 h-2 bg-[#34d399] rounded-full animate-bounce [animation-delay:-0.15s]" />
              <div className="w-2 h-2 bg-[#34d399] rounded-full animate-bounce" />
            </div>
          )}

          {hasCompleted && (
            <div className="pt-4 animate-fade-in">
              <div className="bg-[#14201a] border border-[#1e2f25] rounded-3xl p-6 text-center shadow-xl space-y-4">
                <div className="w-14 h-14 bg-emerald-600 rounded-2xl flex items-center justify-center mx-auto text-white shadow-sm">
                  <Check className="w-7 h-7 stroke-[3]" />
                </div>
                <div className="space-y-1">
                  <p className="text-xs font-bold text-[#8ea096] uppercase tracking-wider">
                    Your Registered User ID
                  </p>
                  <p className="text-3xl font-black text-[#34d399] tracking-tight">
                    {generatedGuestId}
                  </p>
                </div>
                <div>
                  <button
                    onClick={copyToClipboard}
                    className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#16271e] border border-[#233d2f] rounded-xl font-bold text-white hover:bg-[#1d3527] transition-colors text-xs cursor-pointer shadow-xs"
                  >
                    <Sparkles className="w-4 h-4 text-[#34d399]" />
                    <span>Copy ID</span>
                  </button>
                </div>
                <p className="text-xs text-[#8ea096] max-w-sm mx-auto">
                  ⚠️ Save this ID to log in on the landing page next time.
                </p>
                <div className="pt-2">
                  <button
                    onClick={() => navigate("/dashboard")}
                    className="w-full py-3.5 bg-[#34d399] hover:bg-[#2ecc8f] text-[#063321] rounded-xl font-extrabold text-sm shadow-md flex items-center justify-center gap-2 transition active:scale-95 cursor-pointer"
                  >
                    <span>Start Practicing Now</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>
      </div>

      {/* Input Options */}
      {!hasCompleted && currentQuestion && (
        <div className="shrink-0 border-t border-[#18261e] bg-[#0a110e]">
          <div className="max-w-2xl mx-auto px-4 py-4">
            {currentQuestion.type === "text" && (
              <form onSubmit={handleTextSubmit} className="flex gap-2">
                <input
                  ref={inputRef}
                  type="text"
                  value={inputValue}
                  onChange={(e) => setInputValue(e.target.value)}
                  placeholder="Type your name..."
                  className="flex-1 h-12 rounded-xl border border-[#1e2f25] bg-[#101914] px-4 text-white placeholder-[#62776d] focus:outline-none focus:border-[#34d399] focus:bg-[#121c17] text-sm font-medium transition"
                  disabled={isLoading}
                  autoFocus
                />
                <button
                  type="submit"
                  disabled={isLoading || !inputValue.trim()}
                  className="h-12 w-12 rounded-xl bg-[#34d399] hover:bg-[#2ecc8f] disabled:opacity-30 text-[#063321] flex items-center justify-center shrink-0 shadow-sm transition active:scale-95 cursor-pointer"
                >
                  <ArrowRight className="w-5 h-5" />
                </button>
              </form>
            )}

            {currentQuestion.type === "single-choice" && (
              <div className="flex flex-wrap gap-2 justify-center max-h-[40vh] overflow-y-auto">
                {currentQuestion.options?.map((opt) => (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => handleOptionSelect(opt)}
                    className="px-4 py-2.5 rounded-full text-xs font-bold bg-[#14201a] border border-[#1e2f25] text-slate-200 hover:border-[#34d399] hover:text-[#34d399] hover:bg-[#16271e] transition-all shadow-xs cursor-pointer"
                    disabled={isLoading}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            )}

            {currentQuestion.type === "multi-choice" && (
              <div className="space-y-3">
                <div className="flex items-center justify-between px-1">
                  <span className="text-xs font-semibold text-[#8ea096]">
                    Select one or multiple goals:
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      const allValues = currentQuestion.options?.map((o) => o.value) || [];
                      if (selectedValues.length === allValues.length) {
                        setSelectedValues([]);
                      } else {
                        setSelectedValues(allValues);
                      }
                    }}
                    className="text-xs font-bold text-[#34d399] hover:text-[#6ee7b7] transition cursor-pointer"
                  >
                    {selectedValues.length === (currentQuestion.options?.length || 0)
                      ? "Deselect All"
                      : "Select All"}
                  </button>
                </div>

                <div className="flex flex-wrap gap-2 justify-center max-h-[35vh] overflow-y-auto">
                  {currentQuestion.options?.map((opt) => {
                    const isSelected = selectedValues.includes(opt.value);
                    const isAllPill = opt.value === "All Topics & Complete Fluency";

                    return (
                      <button
                        key={opt.value}
                        type="button"
                        onClick={() => handleToggleOption(opt.value)}
                        className={`px-4 py-2.5 rounded-full text-xs font-bold transition-all shadow-xs flex items-center gap-1.5 cursor-pointer ${
                          isSelected
                            ? "bg-[#173824] border-2 border-[#34d399] text-white shadow-sm"
                            : isAllPill
                            ? "bg-[#14201a] border border-amber-400/50 text-amber-300 hover:border-amber-400 hover:bg-[#1a2b22]"
                            : "bg-[#14201a] border border-[#1e2f25] text-slate-200 hover:border-[#34d399] hover:text-[#34d399] hover:bg-[#16271e]"
                        }`}
                        disabled={isLoading}
                      >
                        {isSelected && (
                          <span className="w-4 h-4 rounded-full bg-[#34d399] text-[#063321] text-[10px] font-black flex items-center justify-center">
                            ✓
                          </span>
                        )}
                        <span>{opt.label}</span>
                      </button>
                    );
                  })}
                </div>

                {/* Continue Button */}
                <div className="flex justify-center pt-1">
                  <button
                    type="button"
                    onClick={() => handleMultiChoiceSubmit()}
                    disabled={selectedValues.length === 0 || isLoading}
                    className="px-6 py-2.5 rounded-xl bg-[#34d399] hover:bg-[#2ecc8f] disabled:opacity-30 disabled:cursor-not-allowed text-[#063321] font-extrabold text-xs flex items-center gap-2 shadow-md transition cursor-pointer"
                  >
                    <span>
                      {selectedValues.length > 0
                        ? `Continue with (${selectedValues.filter((v) => v !== "All Topics & Complete Fluency").length || selectedValues.length} selected)`
                        : "Select at least 1 goal"}
                    </span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}

          </div>
        </div>
      )}
    </div>
  );
};

export default Signup;
