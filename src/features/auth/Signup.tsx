import React, { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowRight, Check, ChevronLeft, Sparkles } from "lucide-react";
import { signupUser } from "@/lib/api/auth";

type QuestionType = "text" | "single-choice";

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
    bot: "Nice to meet you! 🎓\n\nWhat is your primary English learning goal?",
    required: true,
    type: "single-choice",
    options: [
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
  const [error, setError] = useState("");
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const currentQuestion = QUESTIONS[currentIndex] || null;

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
    <div className="fixed inset-0 bg-[#F0F2F8] flex flex-col font-['Inter',system-ui,sans-serif]">
      {/* Header */}
      <header className="flex-shrink-0 flex items-center justify-between px-4 py-3 border-b border-gray-200 bg-[#F0F2F8] z-50">
        <button
          onClick={() => navigate("/")}
          className="flex items-center gap-2 text-gray-600 hover:text-gray-900 transition-colors"
        >
          <ChevronLeft className="w-5 h-5" />
          <span className="text-sm font-medium hidden sm:inline">Back to Home</span>
        </button>

        <Link to="/" className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-purple-600 flex items-center justify-center text-white font-bold text-base shadow-sm shrink-0">
            C.
          </div>
          <span className="font-bold text-gray-900 text-lg">Cloop English</span>
        </Link>

        <Link to="/" className="text-sm font-semibold text-black hover:underline">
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
                    ? "bg-white text-gray-900 border border-gray-200 shadow-sm rounded-2xl rounded-bl-md px-4 py-3"
                    : "bg-black text-white rounded-2xl rounded-br-md px-4 py-3 shadow-sm"
                }`}
              >
                <p className="text-sm sm:text-base leading-relaxed whitespace-pre-wrap">
                  {msg.text.includes("**") ? (
                    msg.text.split("**").map((part, i) =>
                      i % 2 === 1 ? (
                        <strong key={i} className="font-bold text-purple-700">{part}</strong>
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
            <div className="flex items-center gap-1 text-gray-400 pl-2">
              <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce [animation-delay:-0.3s]" />
              <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce [animation-delay:-0.15s]" />
              <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" />
            </div>
          )}

          {hasCompleted && (
            <div className="pt-4 animate-fade-in">
              <div className="bg-white border border-gray-200 rounded-3xl p-6 text-center shadow-lg">
                <div className="w-14 h-14 bg-black rounded-full flex items-center justify-center mx-auto mb-4 text-white">
                  <Check className="w-7 h-7" />
                </div>
                <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">
                  Your User ID
                </p>
                <p className="text-3xl font-black text-gray-900 mb-4 tracking-tight">
                  {generatedGuestId}
                </p>
                <button
                  onClick={copyToClipboard}
                  className="inline-flex items-center gap-2 px-5 py-2.5 bg-gray-100 border border-gray-300 rounded-xl font-semibold text-gray-900 hover:bg-gray-200 transition-colors mb-4 text-sm"
                >
                  <Sparkles className="w-4 h-4 text-purple-600" />
                  Copy ID
                </button>
                <p className="text-xs text-gray-500 mb-6">
                  ⚠️ Save this ID to log in on the landing page next time.
                </p>
                <button
                  onClick={() => navigate("/dashboard")}
                  className="w-full py-3 bg-black hover:bg-zinc-800 text-white rounded-xl font-bold text-sm shadow-md flex items-center justify-center gap-2"
                >
                  Start Practicing Now <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>
      </div>

      {/* Input Options */}
      {!hasCompleted && currentQuestion && (
        <div className="flex-shrink-0 border-t border-gray-200 bg-white">
          <div className="max-w-2xl mx-auto px-4 py-4">
            {currentQuestion.type === "text" && (
              <form onSubmit={handleTextSubmit} className="flex gap-2">
                <input
                  ref={inputRef}
                  type="text"
                  value={inputValue}
                  onChange={(e) => setInputValue(e.target.value)}
                  placeholder="Type your name..."
                  className="flex-1 h-12 rounded-xl border border-gray-300 bg-gray-50 px-4 text-gray-900 placeholder-gray-400 focus:outline-none focus:border-black focus:bg-white text-sm font-medium transition"
                  disabled={isLoading}
                  autoFocus
                />
                <button
                  type="submit"
                  disabled={isLoading || !inputValue.trim()}
                  className="h-12 w-12 rounded-xl bg-black hover:bg-zinc-800 disabled:opacity-50 text-white flex items-center justify-center shrink-0 shadow-sm"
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
                    className="px-4 py-2.5 rounded-full text-xs font-semibold bg-gray-100 text-gray-800 hover:bg-black hover:text-white transition-all shadow-xs"
                    disabled={isLoading}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default Signup;
