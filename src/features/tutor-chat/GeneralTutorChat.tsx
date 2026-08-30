import React, { useEffect, useRef, useState } from "react";
import { DashboardLayout } from "@/layouts/DashboardLayout";
import { Send, Loader2, Sparkles, MessageCircle, Volume2, VolumeX } from "lucide-react";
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
            message: "I'm here to help! Ask me any question about English grammar, vocabulary, or speaking."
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
    <DashboardLayout title="Chat with AI Tutor" mainClassName="flex-1 flex flex-col min-h-0 p-0 overflow-hidden">
      <div className="flex-1 flex flex-col min-h-0 bg-[#F0F2F8]">
        {/* Top Header Controls */}
        <div className="shrink-0 flex items-center justify-between px-4 py-2.5 bg-white border-b border-gray-200">
          <div className="flex items-center gap-2">
            <MessageCircle className="w-5 h-5 text-purple-600" />
            <span className="text-sm font-bold text-gray-900">General AI English Companion</span>
          </div>

          <button
            type="button"
            onClick={() => setIsVoiceEnabled((prev) => !prev)}
            className={`px-3 py-1 rounded-full text-xs font-semibold flex items-center gap-1.5 transition cursor-pointer ${
              isVoiceEnabled 
                ? "bg-purple-600 text-white shadow-xs hover:bg-purple-700" 
                : "bg-gray-100 text-gray-600 hover:bg-gray-200"
            }`}
          >
            {isVoiceEnabled ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
            <span>{isVoiceEnabled ? "Voice On" : "Voice Off"}</span>
          </button>
        </div>

        {/* Messages Container */}
        <div className="flex-1 overflow-y-auto px-4 py-6">
          <div className="max-w-3xl mx-auto space-y-4">
            {messages.length === 0 ? (
              <div className="py-12 text-center space-y-6 animate-fade-in">
                <div className="w-14 h-14 bg-purple-100 rounded-full flex items-center justify-center mx-auto text-purple-600 shadow-xs">
                  <Sparkles className="w-7 h-7" />
                </div>
                <div>
                  <h3 className="text-xl font-black text-gray-900">How can I help your English today?</h3>
                  <p className="text-xs text-gray-500 mt-1 max-w-md mx-auto">
                    Ask me grammar questions, request sentence rewrites, or start a free conversation on any topic!
                  </p>
                </div>

                {/* Quick Starter Chips */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-w-xl mx-auto pt-2">
                  {STARTER_PROMPTS.map((prompt) => (
                    <button
                      key={prompt}
                      onClick={() => handleSend(prompt)}
                      className="p-3 bg-white hover:bg-gray-50 border border-gray-200 hover:border-black rounded-2xl text-xs font-semibold text-gray-800 text-left transition-all shadow-2xs cursor-pointer"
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
                  className={`flex ${msg.sender === "user" ? "justify-end" : "justify-start gap-2.5"} mb-4`}
                >
                  {msg.sender === "ai" && (
                    <div className="w-7 h-7 rounded-full bg-zinc-900 text-white font-bold text-[10px] flex items-center justify-center shrink-0 shadow-xs mt-0.5">
                      C.
                    </div>
                  )}

                  <div
                    className={`max-w-[85%] sm:max-w-[75%] px-4 py-3.5 rounded-2xl ${
                      msg.sender === "user"
                        ? "bg-gradient-to-r from-zinc-900 via-zinc-900 to-black text-white rounded-tr-xs text-sm leading-relaxed whitespace-pre-wrap"
                        : "bg-white text-gray-900 border border-gray-200 rounded-tl-xs shadow-2xs"
                    }`}
                  >
                    {msg.sender === "user" ? (
                      msg.message
                    ) : (
                      <FormattedMessage content={msg.message} />
                    )}
                  </div>
                </div>
              ))
            )}

            {sending && (
              <div className="flex items-center gap-2.5 mb-4">
                <div className="w-7 h-7 rounded-full bg-zinc-900 text-white font-bold text-[10px] flex items-center justify-center shrink-0">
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
            )}

            <div ref={messagesEndRef} />
          </div>
        </div>

        {/* Input Bar (Auto-expanding Multiline Support) */}
        <div className="shrink-0 border-t border-gray-200 bg-white p-4">
          <div className="max-w-3xl mx-auto">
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
                placeholder="Ask any English question or start chatting... (Press Enter to send, Shift+Enter for new line)"
                disabled={sending || loading}
                className="flex-1 min-h-[48px] max-h-[160px] resize-none overflow-y-auto rounded-xl border border-gray-200 bg-[#f8fafc] px-4 py-3 text-gray-900 text-sm font-medium placeholder-gray-400 focus:outline-none focus:border-black focus:bg-white transition leading-relaxed"
                autoFocus
              />

              <button
                type="submit"
                disabled={sending || !input.trim()}
                className="h-12 w-12 rounded-xl bg-black hover:bg-zinc-800 disabled:opacity-50 text-white flex items-center justify-center shrink-0 shadow-sm transition cursor-pointer mb-0.5"
              >
                {sending ? <Loader2 className="w-5 h-5 animate-spin" /> : <Send className="w-5 h-5" />}
              </button>
            </form>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default GeneralTutorChat;
