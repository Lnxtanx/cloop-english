import React, { useEffect, useRef, useState } from "react";
import { DashboardLayout } from "@/layouts/DashboardLayout";
import { Send, Loader2, Sparkles, MessageCircle, Volume2, VolumeX, Mic, MicOff } from "lucide-react";
import { fetchWithAuth } from "@/lib/api/interceptors";
import FormattedMessage from "@/components/FormattedMessage";

interface ChatMessage {
  id: string | number;
  sender: "user" | "ai";
  message: string;
  created_at?: string;
}

const STARTER_PROMPTS = [
  "Explain the difference between 'since' and 'for' with examples",
  "Help me write a polite email asking for project feedback",
  "What are 5 common business idioms used in tech workplaces?",
  "How can I politely decline a meeting invitation in English?"
];

export const GeneralTutorChat: React.FC = () => {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [sending, setSending] = useState(false);
  const [isVoiceEnabled, setIsVoiceEnabled] = useState(false);
  const [isListening, setIsListening] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const scrollToBottom = () => {
    setTimeout(() => messagesEndRef.current?.scrollIntoView({ behavior: "smooth" }), 100);
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, sending]);

  // Auto-resize textarea height dynamically
  useEffect(() => {
    const textarea = textareaRef.current;
    if (textarea) {
      textarea.style.height = "auto";
      textarea.style.height = `${Math.min(Math.max(textarea.scrollHeight, 48), 160)}px`;
    }
  }, [input]);

  const handleSpeak = (text: string) => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = 0.95;
      window.speechSynthesis.speak(utterance);
    }
  };

  const handleSend = async (textToSend?: string) => {
    const text = (textToSend || input).trim();
    if (!text || sending) return;

    setInput("");
    setSending(true);

    const tempUserMsgId = Date.now();
    setMessages((prev) => [
      ...prev,
      { id: tempUserMsgId, sender: "user", message: text }
    ]);

    try {
      const response = await fetchWithAuth("/english/chat/general", {
        method: "POST",
        body: JSON.stringify({ message: text })
      });

      if (response.ok) {
        const data = await response.json();
        if (data.aiMessage) {
          const aiMsg: ChatMessage = {
            id: data.aiMessage.id || Date.now() + 1,
            sender: "ai",
            message: data.aiMessage.message
          };
          setMessages((prev) => [...prev, aiMsg]);

          if (isVoiceEnabled) {
            handleSpeak(aiMsg.message);
          }
        }
      } else {
        setMessages((prev) => [
          ...prev,
          {
            id: Date.now() + 1,
            sender: "ai",
            message: "I'm Cloop, your English tutor! Ask me any question about grammar, vocabulary, or speaking practice."
          }
        ]);
      }
    } catch (err) {
      console.error("Failed to send general chat message:", err);
      setMessages((prev) => [
        ...prev,
        {
          id: Date.now() + 1,
          sender: "ai",
          message: "Great question! How else can I help you practice your English today?"
        }
      ]);
    } finally {
      setSending(false);
      setTimeout(() => textareaRef.current?.focus(), 50);
    }
  };

  return (
    <DashboardLayout title="Chat with Cloop" hideBottomNav={true} mainClassName="flex-1 flex flex-col min-h-0 p-0 overflow-hidden bg-[#0e1612]">
      <div className="flex-1 flex flex-col min-h-0 bg-[#0e1612] text-slate-100 font-['Plus_Jakarta_Sans','Inter',system-ui,sans-serif]">
        
        {/* Messages Container */}
        <div className="flex-1 overflow-y-auto px-3 sm:px-4 py-4 sm:py-6">
          <div className="max-w-3xl mx-auto">
            {messages.length === 0 ? (
              <div className="text-center py-6 sm:py-12 space-y-4">
                <div className="w-12 h-12 rounded-2xl bg-[#16271e] border border-[#233d2f] text-[#34d399] flex items-center justify-center mx-auto shadow-sm">
                  <Sparkles className="w-6 h-6" />
                </div>
                <div className="space-y-1">
                  <h3 className="text-base sm:text-lg font-bold text-white">How can Cloop help your English today?</h3>
                  <p className="text-xs sm:text-sm text-[#8ea096] max-w-md mx-auto">
                    Ask any grammar doubt, rewrite an email, or practice conversational phrases.
                  </p>
                </div>

                {/* Quick Prompts */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-w-xl mx-auto pt-2 sm:pt-4 text-left">
                  {STARTER_PROMPTS.map((prompt, idx) => (
                    <button
                      key={idx}
                      onClick={() => handleSend(prompt)}
                      className="p-3 rounded-xl bg-[#14201a] hover:bg-[#18261f] border border-[#1e2f25] text-xs font-semibold text-slate-200 hover:text-white transition cursor-pointer text-left shadow-xs"
                    >
                      💡 {prompt}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              messages.map((msg, index) => (
                <div
                  key={msg.id || index}
                  className={`flex ${msg.sender === "user" ? "justify-end" : "justify-start gap-2 sm:gap-2.5"} mb-3.5 sm:mb-4`}
                >
                  {msg.sender === "ai" && (
                    <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-xl bg-[#16271e] border border-[#233d2f] text-[#34d399] font-black text-xs flex items-center justify-center shrink-0 shadow-sm mt-0.5">
                      C.
                    </div>
                  )}

                  <div
                    className={`max-w-[90%] sm:max-w-[75%] px-3.5 sm:px-4 py-2.5 sm:py-3 rounded-2xl ${
                      msg.sender === "user"
                        ? "bg-[#16271e] border border-[#233d2f] text-white rounded-tr-xs text-xs sm:text-sm leading-relaxed whitespace-pre-wrap shadow-xs"
                        : "bg-[#14201a] border border-[#1e2f25] text-slate-100 rounded-tl-xs text-xs sm:text-sm leading-relaxed shadow-sm space-y-2"
                    }`}
                  >
                    {msg.sender === "user" ? (
                      msg.message
                    ) : (
                      <>
                        <FormattedMessage content={msg.message} />
                        <button
                          type="button"
                          onClick={() => handleSpeak(msg.message)}
                          className="flex items-center gap-1 text-[11px] font-bold text-[#34d399] hover:text-[#6ee7b7] transition cursor-pointer pt-1"
                        >
                          <Volume2 className="w-3.5 h-3.5" />
                          <span>Listen</span>
                        </button>
                      </>
                    )}
                  </div>
                </div>
              ))
            )}

            {sending && (
              <div className="flex items-center gap-2 sm:gap-2.5 mb-3.5 sm:mb-4">
                <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-xl bg-[#16271e] border border-[#233d2f] text-[#34d399] font-black text-xs flex items-center justify-center shrink-0">
                  C.
                </div>
                <div className="bg-[#14201a] rounded-2xl rounded-tl-xs px-4 py-3 border border-[#1e2f25] shadow-sm">
                  <div className="flex gap-1.5">
                    <div className="w-2 h-2 rounded-full bg-[#34d399] animate-bounce [animation-delay:-0.3s]" />
                    <div className="w-2 h-2 rounded-full bg-[#34d399] animate-bounce [animation-delay:-0.15s]" />
                    <div className="w-2 h-2 rounded-full bg-[#34d399] animate-bounce" />
                  </div>
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>
        </div>

        {/* Input Bar */}
        <div className="shrink-0 border-t border-[#18261e] bg-[#0a110e] p-2 sm:p-4">
          <div className="max-w-3xl mx-auto">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSend();
              }}
              className="flex items-end gap-1.5 sm:gap-2.5"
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
                placeholder="Ask any question or chat in English..."
                disabled={sending || loading}
                className="flex-1 min-h-[44px] sm:min-h-[48px] max-h-[160px] resize-none overflow-y-auto rounded-xl sm:rounded-2xl border border-[#1e2f25] bg-[#101914] px-3 sm:px-4 py-2.5 sm:py-3 text-white text-xs sm:text-sm font-medium placeholder-[#62776d] focus:outline-none focus:border-[#34d399] focus:bg-[#121c17] transition leading-relaxed"
                autoFocus
              />

              {/* Speech Recognition Mic */}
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
                className={`h-11 w-11 sm:h-12 sm:w-12 rounded-xl sm:rounded-2xl flex items-center justify-center shrink-0 transition cursor-pointer mb-0.5 border border-[#1e2f25] ${
                  isListening ? "bg-red-500 text-white animate-pulse" : "bg-[#14201a] hover:bg-[#18261f] text-[#8ea096] hover:text-white"
                }`}
                title="Speech Input"
              >
                {isListening ? <MicOff className="w-4 h-4 sm:w-5 sm:h-5" /> : <Mic className="w-4 h-4 sm:w-5 sm:h-5" />}
              </button>

              {/* Voice Readout Toggle */}
              <button
                type="button"
                onClick={() => setIsVoiceEnabled((prev) => !prev)}
                className={`h-11 w-11 sm:h-12 sm:w-12 rounded-xl sm:rounded-2xl flex items-center justify-center shrink-0 transition cursor-pointer mb-0.5 border border-[#1e2f25] ${
                  isVoiceEnabled 
                    ? "bg-[#16271e] border-[#34d399] text-[#34d399]" 
                    : "bg-[#14201a] text-[#8ea096] hover:text-white"
                }`}
                title={isVoiceEnabled ? "Voice Output On" : "Voice Output Muted"}
              >
                {isVoiceEnabled ? <Volume2 className="w-4 h-4 sm:w-5 sm:h-5" /> : <VolumeX className="w-4 h-4 sm:w-5 sm:h-5" />}
              </button>

              <button
                type="submit"
                disabled={sending || !input.trim()}
                className="h-11 w-11 sm:h-12 sm:w-12 rounded-xl sm:rounded-2xl bg-[#34d399] hover:bg-[#2ecc8f] disabled:opacity-30 text-[#063321] flex items-center justify-center shrink-0 shadow-sm transition cursor-pointer mb-0.5 active:scale-95"
              >
                {sending ? <Loader2 className="w-4 h-4 sm:w-5 sm:h-5 animate-spin" /> : <Send className="w-4 h-4 sm:w-5 sm:h-5" />}
              </button>
            </form>
          </div>
        </div>

      </div>
    </DashboardLayout>
  );
};

export default GeneralTutorChat;
