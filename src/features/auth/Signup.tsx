import React, { useEffect, useMemo, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowRight, Check, ChevronLeft, Mail, RefreshCw, Search, Sparkles } from "lucide-react";
import { useTranslation } from "react-i18next";
import { resendGuestIdCode, signupUser } from "@/lib/api/auth";
import { SECOND_LANGUAGE_OPTIONS } from "@/lib/languages";
import { BolStarLogo } from "@/components/BolStarLogo";
import { LanguageSwitcher } from "@/components/LanguageSwitcher";
import { changeUiLanguage } from "@/i18n";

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
  keyRef?: string;
  textOverride?: string;
  type?: "error" | "warning" | "success";
}

export const Signup: React.FC = () => {
  const navigate = useNavigate();
  const { t, i18n } = useTranslation();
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

  const questions: Question[] = useMemo(
    () => [
      {
        key: "name",
        bot: t("signup.qName"),
        required: true,
        type: "text",
        placeholder: t("signup.pName"),
      },
      {
        key: "email",
        bot: t("signup.qEmail"),
        required: true,
        type: "email",
        placeholder: t("signup.pEmail"),
      },
      {
        key: "phone",
        bot: t("signup.qPhone"),
        required: true,
        type: "tel",
        placeholder: t("signup.pPhone"),
      },
      {
        key: "gig_role",
        bot: t("signup.qJob"),
        required: true,
        type: "single-choice",
        options: [
          { label: t("signup.roles.driver"), value: "driver" },
          { label: t("signup.roles.delivery"), value: "delivery" },
          { label: t("signup.roles.telecaller"), value: "telecaller" },
          { label: t("signup.roles.store_staff"), value: "store_staff" },
          { label: t("signup.roles.technician"), value: "technician" },
          { label: t("signup.roles.electrician"), value: "electrician" },
          { label: t("signup.roles.plumber"), value: "plumber" },
          { label: t("signup.roles.security_guard"), value: "security_guard" },
          { label: t("signup.roles.cook"), value: "cook" },
          { label: t("signup.roles.house_help"), value: "house_help" },
          { label: t("signup.roles.salon"), value: "salon" },
          { label: t("signup.roles.caregiver"), value: "caregiver" },
        ],
      },
      {
        key: "fluencyLevel",
        bot: t("signup.qLevel"),
        required: true,
        type: "single-choice",
        options: [
          { label: t("signup.levels.basic"), value: "Elementary" },
          { label: t("signup.levels.intermediate"), value: "Intermediate" },
          { label: t("signup.levels.advanced"), value: "Advanced" },
        ],
      },
      {
        key: "second_language",
        bot: t("signup.qLang"),
        required: true,
        type: "single-choice",
        options: SECOND_LANGUAGE_OPTIONS,
      },
    ],
    [t, i18n.language]
  );

  const currentQuestion = questions[currentIndex] || null;

  useEffect(() => {
    setOptionFilter("");
  }, [currentIndex]);

  useEffect(() => {
    setMessages([{ id: nextMsgId(), sender: "bot", text: t("signup.qName"), keyRef: "signup.qName" }]);
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isTyping]);

  const addMessage = (message: ChatMessage) => setMessages((prev) => [...prev, message]);

  const showNextQuestion = (nextIndex: number, latestFormData?: Record<string, string>) => {
    if (nextIndex >= questions.length) {
      submitSignup(latestFormData ?? formData);
      return;
    }

    const qKeyMap = [
      "signup.qName",
      "signup.qEmail",
      "signup.qPhone",
      "signup.qJob",
      "signup.qLevel",
      "signup.qLang",
    ];
    setCurrentIndex(nextIndex);
    setIsTyping(true);
    setTimeout(() => {
      setIsTyping(false);
      addMessage({
        id: nextMsgId(),
        sender: "bot",
        text: questions[nextIndex].bot,
        keyRef: qKeyMap[nextIndex],
      });
      inputRef.current?.focus();
    }, 350);
  };

  const handleTextSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentQuestion || isLoading || isTyping) return;

    const trimmed = inputValue.trim();
    if (!trimmed && currentQuestion.required) {
      setError(t("signup.answerRequired"));
      return;
    }

    let storedValue = trimmed;
    let displayValue = trimmed;

    if (currentQuestion.key === "email") {
      const normalizedEmail = trimmed.toLowerCase();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(normalizedEmail) || normalizedEmail.length > 100) {
        setError(t("signup.invalidEmail"));
        return;
      }
      storedValue = normalizedEmail;
      displayValue = normalizedEmail;
    } else if (currentQuestion.key === "phone") {
      const normalizedPhone = trimmed.replace(/[\s\-().]+/g, "").replace(/^00/, "+");
      if (!/^\+?\d{10,15}$/.test(normalizedPhone)) {
        setError(t("signup.invalidPhone"));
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

  const handleOptionSelect = async (option: QuestionOption) => {
    if (!currentQuestion || isLoading || isTyping) return;
    setError("");
    addMessage({ id: nextMsgId(), sender: "user", text: option.label });
    const nextFormData = { ...formData, [currentQuestion.key]: option.value };
    setFormData(nextFormData);

    if (currentQuestion.key === "second_language") {
      await changeUiLanguage(option.value === "None" ? "en" : option.value, { syncBackend: false });
    }

    showNextQuestion(currentIndex + 1, nextFormData);
  };

  const submitSignup = async (overrideData?: Record<string, string>) => {
    const data = overrideData ?? formData;
    setIsLoading(true);
    setIsTyping(true);
    setSubmitFailed(false);
    setError("");
    addMessage({ id: nextMsgId(), sender: "bot", text: t("signup.settingUp"), keyRef: "signup.settingUp" });

    const payload = {
      name: data.name || t("common.learner"),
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
          ? t("signup.emailedNotice", { email: payload.email })
          : result.emailError || t("signup.fallbackNotice")
      );
      setHasCompleted(true);
      setIsTyping(false);

      addMessage({ id: nextMsgId(), sender: "bot", text: t("signup.allSet"), keyRef: "signup.allSet", type: "success" });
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
    setMessages([{ id: nextMsgId(), sender: "bot", text: t("signup.qName"), keyRef: "signup.qName" }]);
  };

  const handleResendEmail = async () => {
    if (!signupToken || isResendingEmail) return;
    setIsResendingEmail(true);
    try {
      const res = await resendGuestIdCode(signupToken);
      setEmailSent(Boolean(res.emailSent));
      setEmailNotice(t("signup.resentNotice", { email: res.email || formData.email }));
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
    <div className="fixed inset-0 bolstar-surface text-[#0B0F19] flex flex-col font-['Plus_Jakarta_Sans','Inter','Noto_Sans_Devanagari',system-ui,sans-serif]">
      <header className="shrink-0 flex items-center justify-between px-4 sm:px-6 py-3 border-b border-slate-200 bg-white/95 backdrop-blur-md z-50 gap-2">
        <button
          onClick={() => navigate("/")}
          className="flex items-center gap-1.5 text-slate-600 hover:text-[#0B0F19] transition-colors cursor-pointer shrink-0"
        >
          <ChevronLeft className="w-5 h-5" />
          <span className="text-sm font-semibold hidden sm:inline">{t("common.backToHome")}</span>
        </button>

        <Link to="/" aria-label="BolStar Home" className="shrink-0">
          <BolStarLogo size="sm" />
        </Link>

        <div className="flex items-center gap-2 shrink-0">
          <LanguageSwitcher compact syncBackend={false} />
          <Link to="/" className="text-xs sm:text-sm font-extrabold text-[#0284C7] hover:underline whitespace-nowrap">
            {t("signup.logIn")}
          </Link>
        </div>
      </header>

      <div className="flex-1 overflow-y-auto px-4 py-6">
        <div className="max-w-2xl mx-auto space-y-4">
          {messages.map((msg) => {
            const displayText = msg.keyRef ? t(msg.keyRef, { defaultValue: msg.text }) : msg.text;
            return (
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
                    {displayText}
                  </p>
                </div>
              </div>
            );
          })}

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
                    {t("signup.yourUserId")}
                  </p>
                  <p dir="ltr" className="text-3xl font-black text-[#0284C7] tracking-tight break-all">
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
                    <span>{copiedId ? t("signup.copied") : t("signup.copyId")}</span>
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
                    <span>{emailNotice || formData.email}</span>
                  </span>
                  {signupToken && (
                    <button
                      type="button"
                      onClick={handleResendEmail}
                      disabled={isResendingEmail}
                      className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[#0284C7] underline hover:no-underline disabled:opacity-50 cursor-pointer"
                    >
                      <RefreshCw className={`w-3 h-3 ${isResendingEmail ? "animate-spin" : ""}`} />
                      <span>{isResendingEmail ? t("signup.resending") : t("signup.resendBtn")}</span>
                    </button>
                  )}
                </div>

                <p className="text-xs text-slate-500 max-w-sm mx-auto">
                  {t("signup.saveHint")}
                </p>
                <div className="pt-2">
                  <button
                    onClick={() => navigate("/dashboard")}
                    className="w-full py-3.5 bg-[#0B0F19] hover:bg-slate-800 text-white rounded-2xl font-extrabold text-sm shadow-md flex items-center justify-center gap-2 transition active:scale-[0.98] cursor-pointer"
                  >
                    <span>{t("signup.startPracticing")}</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>
      </div>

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
                      {t("signup.tryAgain")}
                    </button>
                    <button
                      type="button"
                      onClick={handleRestartSignup}
                      className="underline hover:no-underline cursor-pointer"
                    >
                      {t("signup.startOver")}
                    </button>
                    <Link to="/" className="underline hover:no-underline">
                      {t("landing.signIn")}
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
                  placeholder={currentQuestion.placeholder || "..."}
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
                    placeholder={t("signup.filterLangs")}
                    aria-label={t("signup.filterLangs")}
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
                          {groupKey === "indian"
                            ? t("signup.indianLanguages")
                            : t("signup.otherLanguages")}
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

            <div className="mt-4 flex justify-center gap-1.5">
              {questions.map((_, idx) => (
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
