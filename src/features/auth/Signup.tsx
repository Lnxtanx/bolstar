import React, { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowRight, Check, ChevronLeft, Mail, RefreshCw, Search, Sparkles } from "lucide-react";
import { resendGuestIdCode, signupUser } from "@/lib/api/auth";
import { SECOND_LANGUAGE_OPTIONS } from "@/lib/languages";
import { BolStarLogo } from "@/components/BolStarLogo";

type QuestionType = "text" | "email" | "tel" | "single-choice";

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

const GIG_ROLE_OPTIONS: QuestionOption[] = [
  { label: "🚕 Driver / Cab", value: "driver" },
  { label: "📦 Delivery Partner", value: "delivery" },
  { label: "📞 Telecaller / Support", value: "telecaller" },
  { label: "🛍️ Store / Retail Staff", value: "store_staff" },
  { label: "🛠️ Technician", value: "technician" },
  { label: "💡 Electrician", value: "electrician" },
  { label: "🔧 Plumber", value: "plumber" },
  { label: "🛡️ Security Guard", value: "security_guard" },
  { label: "🍳 Cook / Kitchen", value: "cook" },
  { label: "🧹 House Help / Cleaning", value: "house_help" },
  { label: "✂️ Salon / Grooming", value: "salon" },
  { label: "🤝 Caregiver", value: "caregiver" },
];

const QUESTIONS: Question[] = [
  {
    key: "name",
    bot: "Welcome to BolStar! 👋\n\nWhat's your name?",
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
    key: "gig_role",
    bot: "Great! 💼\n\nWhich type of work do you want to practise English for?",
    required: true,
    type: "single-choice",
    options: GIG_ROLE_OPTIONS,
  },
  {
    key: "fluencyLevel",
    bot: "How comfortable are you with English today? (We adjust tutor speed to match.)",
    required: true,
    type: "single-choice",
    options: [
      { label: "Basic (Slow & clear 0.8x pace)", value: "Elementary" },
      { label: "Intermediate (Steady 0.9x pace)", value: "Intermediate" },
      { label: "Advanced (Natural pace)", value: "Advanced" },
    ],
  },
  {
    key: "second_language",
    bot: "One last thing! 🌍\n\nWhich language should your BolStar coach use to explain words and meanings?",
    required: true,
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
  const [optionFilter, setOptionFilter] = useState("");
  const [error, setError] = useState("");
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const msgIdRef = useRef(1);
  const nextMsgId = () => msgIdRef.current++;

  const currentQuestion = QUESTIONS[currentIndex] || null;

  useEffect(() => {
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
    }, 350);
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

  const submitSignup = async (overrideData?: Record<string, string>) => {
    const data = overrideData ?? formData;
    setIsLoading(true);
    setIsTyping(true);
    setSubmitFailed(false);
    setError("");
    addMessage({ id: nextMsgId(), sender: "bot", text: "Setting up your BolStar account..." });

    const payload = {
      name: data.name || "Learner",
      email: data.email || "",
      phone: data.phone || "",
      course_track: "gig" as const,
      ...(data.gig_role ? { gig_role: data.gig_role } : {}),
      study_goal: "Gig Workers Work English",
      fluencyLevel: data.fluencyLevel || "Elementary",
      preferred_language: "English",
      second_language: data.second_language || "Hindi",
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
    <div className="fixed inset-0 bolstar-surface text-[#0B0F19] flex flex-col font-['Plus_Jakarta_Sans','Inter',system-ui,sans-serif]">
      {/* Header */}
      <header className="shrink-0 flex items-center justify-between px-4 sm:px-6 py-3 border-b border-slate-200 bg-white/95 backdrop-blur-md z-50">
        <button
          onClick={() => navigate("/")}
          className="flex items-center gap-1.5 text-slate-600 hover:text-[#0B0F19] transition-colors cursor-pointer"
        >
          <ChevronLeft className="w-5 h-5" />
          <span className="text-sm font-semibold hidden sm:inline">Back to Home</span>
        </button>

        <Link to="/" aria-label="BolStar Home">
          <BolStarLogo size="sm" />
        </Link>

        <Link to="/" className="text-xs sm:text-sm font-extrabold text-[#0284C7] hover:underline">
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
                      ? "bg-rose-50 text-rose-800 border border-rose-200 shadow-xs rounded-2xl rounded-bl-xs px-4 py-3"
                      : "bg-white text-[#0B0F19] border border-slate-200 shadow-xs rounded-2xl rounded-bl-xs px-4 py-3"
                    : "bg-[#0B0F19] text-white rounded-2xl rounded-br-xs px-4 py-3 shadow-sm"
                }`}
              >
                <p className="text-sm sm:text-base leading-relaxed whitespace-pre-wrap">
                  {msg.text.includes("**") ? (
                    msg.text.split("**").map((part, i) =>
                      i % 2 === 1 ? (
                        <strong key={i} className="font-extrabold text-[#0284C7]">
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
            <div className="flex items-center gap-1.5 text-slate-400 pl-2">
              <div className="w-2 h-2 bg-[#38B6FF] rounded-full animate-bounce [animation-delay:-0.3s]" />
              <div className="w-2 h-2 bg-[#38B6FF] rounded-full animate-bounce [animation-delay:-0.15s]" />
              <div className="w-2 h-2 bg-[#38B6FF] rounded-full animate-bounce" />
            </div>
          )}

          {hasCompleted && (
            <div className="pt-4 animate-fade-in">
              <div className="bg-white border border-slate-200 rounded-3xl p-6 text-center shadow-xl shadow-[#38B6FF]/15 space-y-4">
                <div className="w-14 h-14 bg-[#38B6FF] rounded-2xl flex items-center justify-center mx-auto text-white shadow-md shadow-[#38B6FF]/25">
                  <Check className="w-7 h-7 stroke-[3]" />
                </div>
                <div className="space-y-1">
                  <p className="text-xs font-extrabold text-slate-500 uppercase tracking-wider">
                    Your Registered User ID
                  </p>
                  <p className="text-3xl font-black text-[#0284C7] tracking-tight break-all">
                    {generatedGuestId}
                  </p>
                </div>
                <div>
                  <button
                    onClick={copyToClipboard}
                    className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#EBF7FF] border border-[#BAE6FD] rounded-xl font-bold text-[#0369A1] hover:bg-[#dff2ff] transition-colors text-xs cursor-pointer shadow-xs"
                  >
                    {copiedId ? (
                      <Check className="w-4 h-4 text-[#0284C7]" />
                    ) : (
                      <Sparkles className="w-4 h-4 text-[#38B6FF]" />
                    )}
                    <span>{copiedId ? "Copied!" : "Copy ID"}</span>
                  </button>
                </div>

                <div
                  className={`mx-auto max-w-md rounded-xl border px-3.5 py-2.5 text-xs sm:text-sm flex flex-col items-center gap-2 ${
                    emailSent
                      ? "bg-[#EBF7FF] border-[#BAE6FD] text-[#0369A1]"
                      : "bg-amber-50 border-amber-200 text-amber-800"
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
                      className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[#0284C7] underline hover:no-underline disabled:opacity-50 cursor-pointer"
                    >
                      <RefreshCw className={`w-3 h-3 ${isResendingEmail ? "animate-spin" : ""}`} />
                      <span>{isResendingEmail ? "Sending..." : "Resend Guest ID email"}</span>
                    </button>
                  )}
                </div>

                <p className="text-xs text-slate-500 max-w-sm mx-auto">
                  Sign in anytime with your Guest ID, email, or phone number.
                </p>
                <div className="pt-2">
                  <button
                    onClick={() => navigate("/dashboard")}
                    className="w-full py-3.5 bg-[#0B0F19] hover:bg-slate-800 text-white rounded-2xl font-extrabold text-sm shadow-md flex items-center justify-center gap-2 transition active:scale-[0.98] cursor-pointer"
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
        <div className="shrink-0 border-t border-slate-200 bg-white">
          <div className="max-w-2xl mx-auto px-4 py-4">
            {error && (
              <div className="mb-3 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs sm:text-sm text-rose-700 flex flex-wrap items-center justify-between gap-2">
                <span>{error}</span>
                {submitFailed && (
                  <div className="flex items-center gap-3 font-bold text-[#0284C7]">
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
                  className="flex-1 h-12 rounded-2xl border border-slate-200 bg-[#FFFEFA] px-4 text-[#0B0F19] placeholder-slate-400 focus:outline-none focus:border-[#38B6FF] focus:bg-white text-sm font-medium transition"
                  disabled={isLoading || isTyping}
                  autoFocus
                />
                <button
                  type="submit"
                  aria-label="Send"
                  disabled={isLoading || isTyping || !inputValue.trim()}
                  className="h-12 w-12 rounded-2xl bg-[#38B6FF] hover:bg-[#1CA7FA] disabled:opacity-35 text-white flex items-center justify-center shrink-0 shadow-sm transition active:scale-95 cursor-pointer"
                >
                  <ArrowRight className="w-5 h-5" />
                </button>
              </form>
            )}

            {currentQuestion.type === "single-choice" && currentQuestion.key === "second_language" ? (
              <div className="space-y-3">
                <div className="relative max-w-sm mx-auto">
                  <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={optionFilter}
                    onChange={(e) => setOptionFilter(e.target.value)}
                    placeholder="Filter Indian or other languages..."
                    aria-label="Filter languages"
                    className="w-full h-9 rounded-full border border-slate-200 bg-[#FFFEFA] pl-9 pr-3 text-xs text-[#0B0F19] placeholder-slate-400 focus:outline-none focus:border-[#38B6FF]"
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
                        <p className="text-[10px] font-extrabold uppercase tracking-wider text-slate-500 text-center">
                          {groupKey === "indian" ? "Indian Languages" : "Other Global Languages"}
                        </p>
                        <div className="flex flex-wrap gap-2 justify-center">
                          {groupOptions.map((opt) => (
                            <button
                              key={opt.value}
                              type="button"
                              onClick={() => handleOptionSelect(opt)}
                              className="px-3.5 py-2 rounded-full text-xs font-bold bg-[#FFFEFA] border border-slate-200 text-[#0B0F19] hover:border-[#38B6FF] hover:text-[#0284C7] hover:bg-[#EBF7FF] transition-all shadow-xs cursor-pointer"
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
            ) : (
              currentQuestion.type === "single-choice" && (
                <div className="flex flex-wrap gap-2 justify-center max-h-[40vh] overflow-y-auto">
                  {currentQuestion.options?.map((opt) => (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => handleOptionSelect(opt)}
                      className="px-4 py-2.5 rounded-full text-xs font-bold bg-[#FFFEFA] border border-slate-200 text-[#0B0F19] hover:border-[#38B6FF] hover:text-[#0284C7] hover:bg-[#EBF7FF] transition-all shadow-xs cursor-pointer"
                      disabled={isLoading || isTyping}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              )
            )}

            {/* Progress indicator */}
            <div className="mt-4 flex justify-center gap-1.5">
              {QUESTIONS.map((_, idx) => (
                <div
                  key={idx}
                  className={`h-1.5 rounded-full transition-all ${
                    idx === currentIndex
                      ? "w-6 bg-[#38B6FF]"
                      : idx < currentIndex
                      ? "w-2 bg-[#7DD3FC]"
                      : "w-1.5 bg-slate-200"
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
