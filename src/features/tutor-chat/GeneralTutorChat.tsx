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
  "How do I politely say 'Wait for 5 minutes' to a customer?",
  "What is the difference between 'Wait' and 'Please hold on'?",
  "Teach me 5 polite English sentences for delivery and directions",
  "How do I say 'Sorry, I am stuck in traffic' in simple English?"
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
            message: "I'm your BolStar coach! Ask me what any English word means or how to say something at work."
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
    <DashboardLayout title="Chat with BolStar" hideBottomNav={true} mainClassName="flex-1 flex flex-col min-h-0 p-0 overflow-hidden bg-[#FFFEFA]">
      <div className="flex-1 flex flex-col min-h-0 bg-[#FFFEFA] text-[#0B0F19] font-['Plus_Jakarta_Sans','Inter',system-ui,sans-serif]">
        {/* Messages Container */}
        <div className="flex-1 overflow-y-auto px-3 sm:px-4 py-4 sm:py-6">
          <div className="max-w-3xl mx-auto">
            {messages.length === 0 ? (
              <div className="text-center py-6 sm:py-12 space-y-4">
                <div className="w-12 h-12 rounded-2xl bg-[#EBF7FF] border border-[#BAE6FD] text-[#0284C7] flex items-center justify-center mx-auto shadow-xs">
                  <Sparkles className="w-6 h-6" />
                </div>
                <div className="space-y-1">
                  <h3 className="text-base sm:text-lg font-black text-[#0B0F19]">How can BolStar help your English today?</h3>
                  <p className="text-xs sm:text-sm text-slate-600 max-w-md mx-auto">
                    Ask any question, translate a message, or practise polite sentences for work.
                  </p>
                </div>

                {/* Quick Prompts */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 max-w-xl mx-auto pt-2 sm:pt-4 text-left">
                  {STARTER_PROMPTS.map((prompt, idx) => (
                    <button
                      key={idx}
                      onClick={() => handleSend(prompt)}
                      className="p-3.5 rounded-2xl bg-white hover:bg-[#EBF7FF] border border-slate-200 hover:border-[#38B6FF] text-xs font-bold text-[#0B0F19] transition cursor-pointer text-left shadow-xs"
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
                    <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-xl bg-[#EBF7FF] border border-[#BAE6FD] text-[#0284C7] font-black text-xs flex items-center justify-center shrink-0 shadow-xs mt-0.5">
                      B★
                    </div>
                  )}

                  <div
                    className={`max-w-[90%] sm:max-w-[75%] px-3.5 sm:px-4 py-2.5 sm:py-3 rounded-2xl ${
                      msg.sender === "user"
                        ? "bg-[#0B0F19] text-white rounded-tr-xs text-xs sm:text-sm leading-relaxed whitespace-pre-wrap shadow-xs"
                        : "bg-white border border-slate-200 text-[#0B0F19] rounded-tl-xs text-xs sm:text-sm leading-relaxed shadow-xs space-y-2"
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
                          className="flex items-center gap-1 text-[11px] font-bold text-[#0284C7] hover:text-[#38B6FF] transition cursor-pointer pt-1"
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
                <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-xl bg-[#EBF7FF] border border-[#BAE6FD] text-[#0284C7] font-black text-xs flex items-center justify-center shrink-0">
                  B★
                </div>
                <div className="bg-white rounded-2xl rounded-tl-xs px-4 py-3 border border-slate-200 shadow-xs">
                  <div className="flex gap-1.5">
                    <div className="w-2 h-2 rounded-full bg-[#38B6FF] animate-bounce [animation-delay:-0.3s]" />
                    <div className="w-2 h-2 rounded-full bg-[#38B6FF] animate-bounce [animation-delay:-0.15s]" />
                    <div className="w-2 h-2 rounded-full bg-[#38B6FF] animate-bounce" />
                  </div>
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>
        </div>

        {/* Input Bar */}
        <div className="shrink-0 border-t border-slate-200 bg-white p-2 sm:p-4">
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
                className="flex-1 min-h-[44px] sm:min-h-[48px] max-h-[160px] resize-none overflow-y-auto rounded-xl sm:rounded-2xl border border-slate-200 bg-[#FFFEFA] px-3 sm:px-4 py-2.5 sm:py-3 text-[#0B0F19] text-xs sm:text-sm font-medium placeholder-slate-400 focus:outline-none focus:border-[#38B6FF] focus:bg-white transition leading-relaxed"
                autoFocus
              />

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
                className={`h-11 w-11 sm:h-12 sm:w-12 rounded-xl sm:rounded-2xl flex items-center justify-center shrink-0 transition cursor-pointer mb-0.5 border border-slate-200 ${
                  isListening ? "bg-rose-500 text-white animate-pulse" : "bg-[#FFFEFA] hover:bg-slate-100 text-slate-600 hover:text-[#0B0F19]"
                }`}
                title="Speech Input"
              >
                {isListening ? <MicOff className="w-4 h-4 sm:w-5 sm:h-5" /> : <Mic className="w-4 h-4 sm:w-5 sm:h-5" />}
              </button>

              <button
                type="button"
                onClick={() => setIsVoiceEnabled((prev) => !prev)}
                className={`h-11 w-11 sm:h-12 sm:w-12 rounded-xl sm:rounded-2xl flex items-center justify-center shrink-0 transition cursor-pointer mb-0.5 border ${
                  isVoiceEnabled
                    ? "bg-[#EBF7FF] border-[#38B6FF] text-[#0284C7]"
                    : "bg-[#FFFEFA] border-slate-200 text-slate-500 hover:text-[#0B0F19]"
                }`}
                title={isVoiceEnabled ? "Voice Output On" : "Voice Output Muted"}
              >
                {isVoiceEnabled ? <Volume2 className="w-4 h-4 sm:w-5 sm:h-5" /> : <VolumeX className="w-4 h-4 sm:w-5 sm:h-5" />}
              </button>

              <button
                type="submit"
                disabled={sending || !input.trim()}
                className="h-11 w-11 sm:h-12 sm:w-12 rounded-xl sm:rounded-2xl bg-[#38B6FF] hover:bg-[#1CA7FA] disabled:opacity-35 text-white flex items-center justify-center shrink-0 shadow-sm transition cursor-pointer mb-0.5 active:scale-95"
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
