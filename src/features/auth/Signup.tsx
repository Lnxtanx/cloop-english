import React, { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowRight, Check, ChevronLeft, Mail, RefreshCw, Search, Sparkles } from "lucide-react";
import { resendGuestIdCode, signupUser } from "@/lib/api/auth";
import { SECOND_LANGUAGE_OPTIONS } from "@/lib/languages";

type QuestionType = "text" | "email" | "tel" | "single-choice" | "multi-choice";

interface QuestionOption {
  label: string;
  value: string;
  group?: "indian" | "other";
}

interface Question {
  key: string;
  bot: string;
  required: boolean;
  type: QuestionType;
  placeholder?: string;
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
    placeholder: "Enter your full name...",
  },
  {
    key: "email",
    bot: "Nice to meet you! 📧\n\nWhat's your email address? We'll send your Guest ID login code here.",
    required: true,
    type: "email",
    placeholder: "you@example.com",
  },
  {
    key: "phone",
    bot: "Got it! 📱\n\nWhat's your phone number?",
    required: true,
    type: "tel",
    placeholder: "+91 98765 43210",
  },
  {
    key: "course_track",
    bot: "Great! 🎯\n\nWhich Cloop English course fits you best right now?",
    required: true,
    type: "single-choice",
    options: [
      {
        label: "🛵 Gig Workers — Speak English at Work (6-min daily lessons in your own language)",
        value: "gig",
      },
      {
        label: "🎓 Graduates & Freshers — Interviews, Workplace & Role English (CV-tailored)",
        value: "graduate",
      },
    ],
  },
  {
    key: "fluencyLevel",
    bot: "Got it! How comfortable are you with English today? (We adjust speaking speed to match.)",
    required: true,
    type: "single-choice",
    options: [
      { label: "Basic (A1–A2 · Slow & clear pace)", value: "Elementary" },
      { label: "Intermediate (B1–B2 · Steady pace)", value: "Intermediate" },
      { label: "Advanced (C1–C2 · Natural pace)", value: "Advanced" },
    ],
  },
  {
    key: "second_language",
    bot: "One last thing! 🌍\n\nWhat is your second language? (Pick any Indian or global language you speak alongside English)",
    required: false,
    type: "single-choice",
    options: SECOND_LANGUAGE_OPTIONS,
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
  const [signupToken, setSignupToken] = useState("");
  const [emailSent, setEmailSent] = useState(false);
  const [emailNotice, setEmailNotice] = useState("");
  const [isResendingEmail, setIsResendingEmail] = useState(false);
  const [copiedId, setCopiedId] = useState(false);
  const [submitFailed, setSubmitFailed] = useState(false);
  const [selectedValues, setSelectedValues] = useState<string[]>([]);
  const [optionFilter, setOptionFilter] = useState("");
  const [error, setError] = useState("");
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const msgIdRef = useRef(1);
  const nextMsgId = () => msgIdRef.current++;

  const currentQuestion = QUESTIONS[currentIndex] || null;

  useEffect(() => {
    setSelectedValues([]);
    setOptionFilter("");
  }, [currentIndex]);

  useEffect(() => {
    setMessages([{ id: nextMsgId(), sender: "bot", text: QUESTIONS[0].bot }]);
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isTyping]);

  const addMessage = (message: ChatMessage) => setMessages((prev) => [...prev, message]);

  const showNextQuestion = (nextIndex: number, latestFormData?: Record<string, string>) => {
    if (nextIndex >= QUESTIONS.length) {
      submitSignup(latestFormData ?? formData);
      return;
    }

    setCurrentIndex(nextIndex);
    setIsTyping(true);
    setTimeout(() => {
      setIsTyping(false);
      addMessage({ id: nextMsgId(), sender: "bot", text: QUESTIONS[nextIndex].bot });
      inputRef.current?.focus();
    }, 400);
  };

  const handleTextSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentQuestion || isLoading || isTyping) return;

    const trimmed = inputValue.trim();
    if (!trimmed && currentQuestion.required) {
      setError("Please provide an answer before proceeding.");
      return;
    }

    let storedValue = trimmed;
    let displayValue = trimmed;

    if (currentQuestion.key === "email") {
      const normalizedEmail = trimmed.toLowerCase();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(normalizedEmail) || normalizedEmail.length > 100) {
        setError("Please enter a valid email address (for example, name@example.com).");
        return;
      }
      storedValue = normalizedEmail;
      displayValue = normalizedEmail;
    } else if (currentQuestion.key === "phone") {
      const normalizedPhone = trimmed.replace(/[\s\-().]+/g, "").replace(/^00/, "+");
      if (!/^\+?\d{10,15}$/.test(normalizedPhone)) {
        setError("Please enter a valid phone number (10 to 15 digits).");
        return;
      }
      storedValue = normalizedPhone;
      displayValue = trimmed;
    }

    setError("");
    let nextFormData = formData;
    if (storedValue) {
      addMessage({ id: nextMsgId(), sender: "user", text: displayValue });
      nextFormData = { ...formData, [currentQuestion.key]: storedValue };
      setFormData(nextFormData);
    }

    setInputValue("");
    showNextQuestion(currentIndex + 1, nextFormData);
  };

  const handleOptionSelect = (option: QuestionOption) => {
    if (!currentQuestion || isLoading || isTyping) return;
    setError("");
    addMessage({ id: nextMsgId(), sender: "user", text: option.label });
    const nextFormData = { ...formData, [currentQuestion.key]: option.value };
    setFormData(nextFormData);
    showNextQuestion(currentIndex + 1, nextFormData);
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
        const regularOptions =
          currentQuestion?.options?.filter((o) => o.value !== "All Topics & Complete Fluency") || [];
        if (next.length === regularOptions.length) {
          return currentQuestion?.options?.map((o) => o.value) || next;
        }
        return next;
      }
    });
  };

  const handleMultiChoiceSubmit = (valuesToSubmit?: string[]) => {
    const finalValues = valuesToSubmit || selectedValues;
    if (!currentQuestion || isLoading || isTyping || finalValues.length === 0) return;

    const isAll =
      finalValues.includes("All Topics & Complete Fluency") ||
      finalValues.length >= (currentQuestion.options?.length || 1) - 1;

    const displayLabel = isAll
      ? "🌟 All Topics (Complete English Fluency)"
      : finalValues.filter((v) => v !== "All Topics & Complete Fluency").join(", ");

    const savedValue = isAll
      ? "All Topics & Complete Fluency"
      : finalValues.filter((v) => v !== "All Topics & Complete Fluency").join(", ");

    setError("");
    addMessage({ id: nextMsgId(), sender: "user", text: displayLabel });
    const nextFormData = { ...formData, [currentQuestion.key]: savedValue };
    setFormData(nextFormData);
    setSelectedValues([]);
    showNextQuestion(currentIndex + 1, nextFormData);
  };

  const submitSignup = async (overrideData?: Record<string, string>) => {
    const data = overrideData ?? formData;
    setIsLoading(true);
    setIsTyping(true);
    setSubmitFailed(false);
    setError("");
    addMessage({ id: nextMsgId(), sender: "bot", text: "Setting up your Cloop English account..." });

    const selectedCourse: "gig" | "graduate" = data.course_track === "gig" ? "gig" : "graduate";
    const payload = {
      name: data.name || "Learner",
      email: data.email || "",
      phone: data.phone || "",
      course_track: selectedCourse,
      study_goal:
        selectedCourse === "gig"
          ? "Gig Workers Work English"
          : "Graduate Career & Interview English",
      fluencyLevel: data.fluencyLevel || "Elementary",
      preferred_language: "English",
      second_language: data.second_language || "",
    };

    try {
      const result = await signupUser(payload);

      const guestId =
        result.guestId || result.user?.guest_id || `GUEST-${Math.floor(10000 + Math.random() * 90000)}`;
      const didSendEmail = Boolean(result.emailSent);
      setGeneratedGuestId(guestId);
      setSignupToken(result.token || "");
      setEmailSent(didSendEmail);
      setEmailNotice(
        didSendEmail
          ? `We've also sent your Guest ID to ${payload.email}.`
          : result.emailError || "Could not send email right now, please copy and save your Guest ID above."
      );
      setHasCompleted(true);
      setIsTyping(false);

      addMessage({ id: nextMsgId(), sender: "bot", text: "🎉 You're all set!", type: "success" });
      addMessage({
        id: nextMsgId(),
        sender: "bot",
        text: didSendEmail
          ? `Your Guest ID is:\n\n**${guestId}**\n\nWe emailed a copy to **${payload.email}**. Save this ID to log in anytime!`
          : `Your Guest ID is:\n\n**${guestId}**\n\nSave this ID (or use your email/phone) to log in next time.`,
        type: "success",
      });
    } catch (err: any) {
      const message = err?.message || "Signup failed. Please try again.";
      setSubmitFailed(true);
      setError(message);
      addMessage({ id: nextMsgId(), sender: "bot", text: message, type: "error" });
      setIsTyping(false);
    } finally {
      setIsLoading(false);
    }
  };

  const handleRestartSignup = () => {
    setFormData({});
    setCurrentIndex(0);
    setInputValue("");
    setSelectedValues([]);
    setError("");
    setSubmitFailed(false);
    setHasCompleted(false);
    setGeneratedGuestId("");
    setSignupToken("");
    setEmailSent(false);
    setEmailNotice("");
    setMessages([{ id: nextMsgId(), sender: "bot", text: QUESTIONS[0].bot }]);
  };

  const handleResendEmail = async () => {
    if (!signupToken || isResendingEmail) return;
    setIsResendingEmail(true);
    try {
      const res = await resendGuestIdCode(signupToken);
      setEmailSent(Boolean(res.emailSent));
      setEmailNotice(`Guest ID email resent to ${res.email || formData.email}!`);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Failed to resend email.";
      setEmailNotice(message);
    } finally {
      setIsResendingEmail(false);
    }
  };

  const copyToClipboard = () => {
    navigator.clipboard.writeText(generatedGuestId);
    setCopiedId(true);
    setTimeout(() => setCopiedId(false), 2000);
  };

  const isTextInputStep =
    currentQuestion &&
    (currentQuestion.type === "text" ||
      currentQuestion.type === "email" ||
      currentQuestion.type === "tel");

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
                    ? msg.type === "error"
                      ? "bg-red-950/60 text-red-200 border border-red-800/60 shadow-sm rounded-2xl rounded-bl-xs px-4 py-3"
                      : "bg-[#14201a] text-slate-100 border border-[#1e2f25] shadow-sm rounded-2xl rounded-bl-xs px-4 py-3"
                    : "bg-[#16271e] text-white border border-[#233d2f] rounded-2xl rounded-br-xs px-4 py-3 shadow-xs"
                }`}
              >
                <p className="text-sm sm:text-base leading-relaxed whitespace-pre-wrap">
                  {msg.text.includes("**") ? (
                    msg.text.split("**").map((part, i) =>
                      i % 2 === 1 ? (
                        <strong key={i} className="font-bold text-[#34d399]">
                          {part}
                        </strong>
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
                  <p className="text-3xl font-black text-[#34d399] tracking-tight break-all">
                    {generatedGuestId}
                  </p>
                </div>
                <div>
                  <button
                    onClick={copyToClipboard}
                    className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#16271e] border border-[#233d2f] rounded-xl font-bold text-white hover:bg-[#1d3527] transition-colors text-xs cursor-pointer shadow-xs"
                  >
                    {copiedId ? (
                      <Check className="w-4 h-4 text-[#34d399]" />
                    ) : (
                      <Sparkles className="w-4 h-4 text-[#34d399]" />
                    )}
                    <span>{copiedId ? "Copied!" : "Copy ID"}</span>
                  </button>
                </div>

                <div
                  className={`mx-auto max-w-md rounded-xl border px-3.5 py-2.5 text-xs sm:text-sm flex flex-col items-center gap-2 ${
                    emailSent
                      ? "bg-emerald-950/60 border-emerald-700/60 text-emerald-200"
                      : "bg-amber-950/50 border-amber-700/60 text-amber-200"
                  }`}
                >
                  <span className="inline-flex items-center gap-1.5 font-medium">
                    <Mail className="w-4 h-4 shrink-0" />
                    <span>{emailNotice || `Saved for ${formData.email}`}</span>
                  </span>
                  {signupToken && (
                    <button
                      type="button"
                      onClick={handleResendEmail}
                      disabled={isResendingEmail}
                      className="inline-flex items-center gap-1.5 text-xs font-bold text-[#34d399] underline hover:no-underline disabled:opacity-50 cursor-pointer"
                    >
                      <RefreshCw className={`w-3 h-3 ${isResendingEmail ? "animate-spin" : ""}`} />
                      <span>{isResendingEmail ? "Sending..." : "Resend Guest ID email"}</span>
                    </button>
                  )}
                </div>

                <p className="text-xs text-[#8ea096] max-w-sm mx-auto">
                  Sign in anytime with your Guest ID, email, or phone number.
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
            {error && (
              <div className="mb-3 rounded-xl border border-red-800/60 bg-red-950/60 px-3.5 py-2.5 text-xs sm:text-sm text-red-200 flex flex-wrap items-center justify-between gap-2">
                <span>{error}</span>
                {submitFailed && (
                  <div className="flex items-center gap-3 font-bold text-[#34d399]">
                    <button
                      type="button"
                      onClick={() => submitSignup()}
                      className="underline hover:no-underline cursor-pointer"
                    >
                      Try again
                    </button>
                    <button
                      type="button"
                      onClick={handleRestartSignup}
                      className="underline hover:no-underline cursor-pointer"
                    >
                      Start over
                    </button>
                    <Link to="/" className="underline hover:no-underline">
                      Sign in
                    </Link>
                  </div>
                )}
              </div>
            )}

            {isTextInputStep && (
              <form onSubmit={handleTextSubmit} noValidate className="flex gap-2">
                <input
                  ref={inputRef}
                  aria-label="Your answer"
                  type={currentQuestion.type}
                  inputMode={
                    currentQuestion.type === "email"
                      ? "email"
                      : currentQuestion.type === "tel"
                      ? "tel"
                      : "text"
                  }
                  autoComplete={
                    currentQuestion.key === "email"
                      ? "email"
                      : currentQuestion.key === "phone"
                      ? "tel"
                      : currentQuestion.key === "name"
                      ? "name"
                      : "off"
                  }
                  value={inputValue}
                  onChange={(e) => {
                    setInputValue(e.target.value);
                    if (error) setError("");
                  }}
                  placeholder={currentQuestion.placeholder || "Type your answer..."}
                  className="flex-1 h-12 rounded-xl border border-[#1e2f25] bg-[#101914] px-4 text-white placeholder-[#62776d] focus:outline-none focus:border-[#34d399] focus:bg-[#121c17] text-sm font-medium transition"
                  disabled={isLoading || isTyping}
                  autoFocus
                />
                <button
                  type="submit"
                  aria-label="Send"
                  disabled={isLoading || isTyping || !inputValue.trim()}
                  className="h-12 w-12 rounded-xl bg-[#34d399] hover:bg-[#2ecc8f] disabled:opacity-30 text-[#063321] flex items-center justify-center shrink-0 shadow-sm transition active:scale-95 cursor-pointer"
                >
                  <ArrowRight className="w-5 h-5" />
                </button>
              </form>
            )}

            {currentQuestion.type === "single-choice" && currentQuestion.key === "second_language" ? (
              <div className="space-y-3">
                <div className="relative max-w-sm mx-auto">
                  <Search className="w-3.5 h-3.5 text-[#62776d] absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={optionFilter}
                    onChange={(e) => setOptionFilter(e.target.value)}
                    placeholder="Filter Indian or other languages..."
                    aria-label="Filter languages"
                    className="w-full h-9 rounded-full border border-[#1e2f25] bg-[#101914] pl-9 pr-3 text-xs text-white placeholder-[#62776d] focus:outline-none focus:border-[#34d399]"
                  />
                </div>
                <div className="max-h-[38vh] overflow-y-auto space-y-3 pr-1">
                  {(["indian", "other"] as const).map((groupKey) => {
                    const query = optionFilter.trim().toLowerCase();
                    const groupOptions = (currentQuestion.options || []).filter(
                      (opt) =>
                        opt.group === groupKey &&
                        (!query ||
                          opt.label.toLowerCase().includes(query) ||
                          opt.value.toLowerCase().includes(query))
                    );
                    if (groupOptions.length === 0) return null;
                    return (
                      <div key={groupKey} className="space-y-1.5">
                        <p className="text-[10px] font-bold uppercase tracking-wider text-[#8ea096] text-center">
                          {groupKey === "indian" ? "Indian Languages" : "Other Global Languages"}
                        </p>
                        <div className="flex flex-wrap gap-2 justify-center">
                          {groupOptions.map((opt) => (
                            <button
                              key={opt.value}
                              type="button"
                              onClick={() => handleOptionSelect(opt)}
                              className="px-3.5 py-2 rounded-full text-xs font-bold bg-[#14201a] border border-[#1e2f25] text-slate-200 hover:border-[#34d399] hover:text-[#34d399] hover:bg-[#16271e] transition-all shadow-xs cursor-pointer"
                              disabled={isLoading || isTyping}
                            >
                              {opt.label}
                            </button>
                          ))}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            ) : currentQuestion.type === "single-choice" && (
              <div className="flex flex-wrap gap-2 justify-center max-h-[40vh] overflow-y-auto">
                {currentQuestion.options?.map((opt) => (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => handleOptionSelect(opt)}
                    className="px-4 py-2.5 rounded-full text-xs font-bold bg-[#14201a] border border-[#1e2f25] text-slate-200 hover:border-[#34d399] hover:text-[#34d399] hover:bg-[#16271e] transition-all shadow-xs cursor-pointer"
                    disabled={isLoading || isTyping}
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
                        disabled={isLoading || isTyping}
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
                    disabled={selectedValues.length === 0 || isLoading || isTyping}
                    className="px-6 py-2.5 rounded-xl bg-[#34d399] hover:bg-[#2ecc8f] disabled:opacity-30 disabled:cursor-not-allowed text-[#063321] font-extrabold text-xs flex items-center gap-2 shadow-md transition cursor-pointer"
                  >
                    <span>
                      {selectedValues.length > 0
                        ? `Continue with (${
                            selectedValues.filter((v) => v !== "All Topics & Complete Fluency").length ||
                            selectedValues.length
                          } selected)`
                        : "Select at least 1 goal"}
                    </span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}

            {/* Progress indicator */}
            <div className="mt-4 flex justify-center gap-1.5">
              {QUESTIONS.map((_, idx) => (
                <div
                  key={idx}
                  className={`h-1.5 rounded-full transition-all ${
                    idx === currentIndex
                      ? "w-6 bg-[#34d399]"
                      : idx < currentIndex
                      ? "w-1.5 bg-emerald-700"
                      : "w-1.5 bg-[#1e2f25]"
                  }`}
                />
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Signup;
