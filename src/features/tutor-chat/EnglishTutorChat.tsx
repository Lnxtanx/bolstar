import React, { useEffect, useRef, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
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
  Sparkles,
  CheckCircle2,
  RotateCcw,
  ArrowRight,
  Award,
  Star,
  Languages
} from "lucide-react";
import { 
  fetchEnglishChatMessages, 
  sendEnglishChatMessage, 
  translateTopicMessage,
  TopicChatMessage, 
  TopicGoal, 
  SendMessageResponse 
} from "@/lib/api/topic-chat";
import { fetchScenarioById, Scenario } from "@/lib/api/modules";
import { getTrack, getChapter } from "@/lib/course-catalog";
import { getCurrentUser } from "@/lib/api/auth";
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
            <span key={i} className="line-through text-rose-600 font-semibold px-1 bg-rose-100 rounded">
              {p.replace(/<\/?del>/g, "")}
            </span>
          );
        }
        if (p.startsWith("<ins>")) {
          return (
            <span key={i} className="font-extrabold text-[#0369A1] bg-[#EBF7FF] border border-[#BAE6FD] px-1 rounded">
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
      <div className="max-w-[85%] sm:max-w-[75%] px-4 py-3 rounded-2xl rounded-tr-xs bg-[#0B0F19] text-white text-sm leading-relaxed shadow-xs whitespace-pre-wrap">
        {msg.message}
      </div>
    </div>
  );
}

function CorrectionBubble({ msg }: { msg: TopicChatMessage }) {
  const { t } = useTranslation();
  const feedback = msg.feedback;
  const isCorrect = feedback?.is_correct ?? true;
  const score = feedback?.score_percent;

  return (
    <div className="flex justify-end mb-5">
      <div className="relative max-w-[85%] sm:max-w-[75%]">
        <div className={`p-4 rounded-2xl border shadow-xs ${
          isCorrect
            ? "bg-emerald-50 border-emerald-200 text-emerald-950"
            : "bg-rose-50 border-rose-200 text-rose-950"
        }`}>
          {msg.diff_html ? (
            <DiffText html={msg.diff_html} />
          ) : (
            <span className="text-sm font-medium">{msg.message}</span>
          )}

          {feedback && !isCorrect && feedback.explanation && (
            <div className="mt-2.5 pt-2.5 border-t border-rose-200 text-xs font-semibold text-rose-800 flex items-center gap-1.5">
              <span className="shrink-0 font-bold text-amber-600">{t("workChats.tip")}</span>
              <span>{feedback.explanation}</span>
            </div>
          )}
        </div>

        {score !== undefined && (
          <div className="flex items-center justify-end gap-1.5 mt-1 mr-1 text-[11px] font-bold text-slate-500">
            <span>{t("workChats.accuracy")}</span>
            <span className={score >= 80 ? "text-emerald-600 font-extrabold" : score >= 50 ? "text-amber-600 font-extrabold" : "text-rose-600 font-extrabold"}>
              {score}%
            </span>
          </div>
        )}
      </div>
    </div>
  );
}

function AiBubble({ 
  msg, 
  onSpeak,
  preferredLanguage = "Hindi" 
}: { 
  msg: TopicChatMessage; 
  onSpeak: (text: string) => void;
  preferredLanguage?: string;
}) {
  const { t } = useTranslation();
  const effectiveLang = (preferredLanguage && preferredLanguage !== "English") ? preferredLanguage : "Hindi";
  const [isTranslating, setIsTranslating] = useState(false);
  const [translatedText, setTranslatedText] = useState<string | null>(null);
  const [showTranslation, setShowTranslation] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleToggleTranslate = async () => {
    if (showTranslation) {
      setShowTranslation(false);
      return;
    }

    if (translatedText) {
      setShowTranslation(true);
      return;
    }

    if (!msg.message) return;

    try {
      setIsTranslating(true);
      setError(null);
      const res = await translateTopicMessage(msg.message, effectiveLang);
      setTranslatedText(res.translatedText);
      setShowTranslation(true);
    } catch (err: any) {
      console.error("Translation error:", err);
      setError(t("workChats.translateError"));
    } finally {
      setIsTranslating(false);
    }
  };

  return (
    <div className="flex justify-start gap-2.5 mb-4 max-w-[85%] sm:max-w-[75%]">
      <div className="w-8 h-8 rounded-xl bg-[#EBF7FF] border border-[#BAE6FD] text-[#0284C7] font-black text-xs flex items-center justify-center shrink-0 shadow-xs mt-0.5">
        B★
      </div>
      <div className="p-4 rounded-2xl rounded-tl-xs bg-white border border-slate-200 text-[#0B0F19] text-sm leading-relaxed shadow-xs space-y-2.5">
        <FormattedMessage content={msg.message} />

        {/* Translation Box */}
        {showTranslation && translatedText && (
          <div className="mt-2 pt-2 bg-[#EBF7FF] rounded-xl p-3 border border-[#BAE6FD] animate-in fade-in duration-200">
            <div className="flex items-center gap-1.5 text-[10px] font-extrabold uppercase tracking-wider text-[#0284C7] mb-1">
              <Languages className="w-3.5 h-3.5" />
              <span>{t("workChats.langTranslation", { lang: effectiveLang })}</span>
            </div>
            <p className="text-xs sm:text-sm font-semibold text-[#0B0F19] leading-relaxed break-words">
              {translatedText}
            </p>
          </div>
        )}

        {/* Action Controls: Listen + Translate */}
        {msg.message && (
          <div className="flex items-center gap-4 pt-1.5 border-t border-slate-100">
            <button
              type="button"
              onClick={() => onSpeak(msg.message)}
              className="flex items-center gap-1 text-[11px] font-extrabold text-[#0284C7] hover:text-[#38B6FF] transition cursor-pointer"
            >
              <Volume2 className="w-3.5 h-3.5" />
              <span>{t("common.listen")}</span>
            </button>

            <button
              type="button"
              onClick={handleToggleTranslate}
              disabled={isTranslating}
              className={`flex items-center gap-1 text-[11px] font-bold transition cursor-pointer ${
                showTranslation
                  ? "text-[#0284C7]"
                  : "text-slate-500 hover:text-[#0B0F19]"
              }`}
            >
              {isTranslating ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin text-[#38B6FF]" />
                  <span>{t("workChats.translating")}</span>
                </>
              ) : (
                <>
                  <Languages className="w-3.5 h-3.5 text-[#38B6FF]" />
                  <span>{showTranslation ? t("workChats.hideTranslation", { lang: effectiveLang }) : t("workChats.translateBtn", { lang: effectiveLang })}</span>
                </>
              )}
            </button>
            {error && <span className="text-[10px] text-rose-600 font-semibold">{error}</span>}
          </div>
        )}
      </div>
    </div>
  );
}

function TypingDots() {
  return (
    <div className="flex items-end gap-2.5 mb-5">
      <div className="w-8 h-8 rounded-xl bg-[#EBF7FF] border border-[#BAE6FD] text-[#0284C7] font-black text-xs flex items-center justify-center shrink-0 shadow-xs">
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
  const { t } = useTranslation();
  if (!goals || goals.length === 0) return null;

  const completedCount = goals.filter((g) => g.is_completed || g.chat_goal_progress?.[0]?.is_completed).length;

  return (
    <div className="shrink-0 bg-white border-b border-slate-200 shadow-xs">
      <button
        onClick={onToggle}
        className="w-full px-4 py-2 flex items-center justify-between text-left hover:bg-[#FFFEFA] transition cursor-pointer"
      >
        <div className="flex items-center gap-2">
          <Trophy className="w-4 h-4 text-amber-500" />
          <span className="text-xs font-extrabold text-[#0B0F19]">
            {t("workChats.sessionGoals", { done: completedCount, total: goals.length })}
          </span>
        </div>
        {open ? <ChevronUp className="w-4 h-4 text-slate-500" /> : <ChevronDown className="w-4 h-4 text-slate-500" />}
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
                    ? "bg-[#EBF7FF] border-[#38B6FF] text-[#0B0F19] shadow-xs font-bold"
                    : "bg-[#FFFEFA] border-slate-200 text-slate-600"
                }`}
              >
                <div className="flex items-center justify-between mb-1">
                  <div className="flex items-center gap-1.5">
                    {isDone ? (
                      <div className="w-4 h-4 rounded-full bg-[#38B6FF] flex items-center justify-center text-white text-[9px] font-bold">
                        ✓
                      </div>
                    ) : (
                      <div className="w-4 h-4 rounded-full border border-slate-300 flex items-center justify-center text-slate-500 text-[10px]">
                        {idx + 1}
                      </div>
                    )}
                    <span className="text-[10px] font-extrabold text-slate-500">{t("workChats.goalPrefix", { num: idx + 1 })}</span>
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

interface TopicScorecardProps {
  topicTitle: string;
  trackTitle?: string;
  elapsedSeconds: number;
  messages: TopicChatMessage[];
  goals: TopicGoal[];
  onPracticeAgain: () => void;
  onNextChapter?: () => void;
  nextChapterTitle?: string;
  onBackToModules: () => void;
}

function TopicScorecard({
  topicTitle,
  trackTitle,
  elapsedSeconds,
  messages,
  goals,
  onPracticeAgain,
  onNextChapter,
  nextChapterTitle,
  onBackToModules
}: TopicScorecardProps) {
  const { t } = useTranslation();
  const userTurns = messages.filter((m) => m.sender === "user");
  const scores = userTurns
    .map((m) => m.feedback?.score_percent)
    .filter((s): s is number => typeof s === "number");

  const avgScore = scores.length > 0
    ? Math.round(scores.reduce((a, b) => a + b, 0) / scores.length)
    : 85;

  const correctionsCount = userTurns.filter(
    (m) => m.message_type === "user_correction" || (m.diff_html && m.diff_html !== m.message)
  ).length;

  const completedGoalsCount = goals.filter((g) => g.is_completed).length;
  const lastAiMsg = [...messages].reverse().find((m) => m.sender === "ai");

  return (
    <div className="my-8 rounded-3xl bg-white border border-slate-200 p-6 sm:p-8 shadow-xl shadow-[#38B6FF]/10 space-y-6 text-[#0B0F19] animate-in fade-in zoom-in-95 duration-500">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-6">
        <div className="flex items-center gap-3.5">
          <div className="w-12 h-12 rounded-2xl bg-[#EBF7FF] border border-[#BAE6FD] flex items-center justify-center shrink-0">
            <Trophy className="w-6 h-6 text-[#0284C7]" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-[11px] font-extrabold tracking-wider uppercase px-2.5 py-0.5 rounded-full bg-[#EBF7FF] text-[#0369A1] border border-[#BAE6FD]">
                {t("workChats.completedBadge")}
              </span>
              <span className="flex items-center gap-1 text-[11px] font-extrabold text-amber-600">
                <Sparkles className="w-3 h-3 fill-amber-400 text-amber-500" /> 100 XP
              </span>
            </div>
            <h3 className="text-xl sm:text-2xl font-black text-[#0B0F19] mt-1 tracking-tight">
              {topicTitle}
            </h3>
            {trackTitle && (
              <p className="text-xs font-semibold text-slate-500">
                Track: {trackTitle}
              </p>
            )}
          </div>
        </div>

        <div className="flex items-center gap-3 bg-[#FFFEFA] border border-slate-200 rounded-2xl px-5 py-3 shrink-0 self-start sm:self-auto">
          <div className="text-right">
            <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-500 block">
              {t("workChats.overallAccuracy")}
            </span>
            <span className="text-xs font-extrabold text-[#0284C7]">
              {avgScore >= 85 ? t("workChats.mastery") : avgScore >= 70 ? t("workChats.proficient") : t("workChats.developing")}
            </span>
          </div>
          <div className="w-14 h-14 rounded-full bg-[#EBF7FF] border-2 border-[#38B6FF] flex items-center justify-center font-black text-xl text-[#0B0F19]">
            {avgScore}%
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="bg-[#FFFEFA] border border-slate-200 rounded-2xl p-3.5 flex flex-col justify-between">
          <div className="flex items-center gap-2 text-slate-500 text-xs font-bold">
            <Clock className="w-4 h-4 text-[#38B6FF]" />
            <span>{t("workChats.timePracticed")}</span>
          </div>
          <p className="text-lg font-black text-[#0B0F19] mt-2 tabular-nums">
            {fmtTime(elapsedSeconds)}
          </p>
        </div>

        <div className="bg-[#FFFEFA] border border-slate-200 rounded-2xl p-3.5 flex flex-col justify-between">
          <div className="flex items-center gap-2 text-slate-500 text-xs font-bold">
            <Star className="w-4 h-4 text-amber-500" />
            <span>{t("workChats.turnsPracticed")}</span>
          </div>
          <p className="text-lg font-black text-[#0B0F19] mt-2">
            {t("workChats.turnsCount", { count: userTurns.length })}
          </p>
        </div>

        <div className="bg-[#FFFEFA] border border-slate-200 rounded-2xl p-3.5 flex flex-col justify-between">
          <div className="flex items-center gap-2 text-slate-500 text-xs font-bold">
            <CheckCircle2 className="w-4 h-4 text-emerald-500" />
            <span>{t("workChats.goalsMet")}</span>
          </div>
          <p className="text-lg font-black text-[#0B0F19] mt-2">
            {t("workChats.goalsOf", { done: completedGoalsCount, total: goals.length })}
          </p>
        </div>

        <div className="bg-[#FFFEFA] border border-slate-200 rounded-2xl p-3.5 flex flex-col justify-between">
          <div className="flex items-center gap-2 text-slate-500 text-xs font-bold">
            <Award className="w-4 h-4 text-[#0284C7]" />
            <span>{t("workChats.corrections")}</span>
          </div>
          <p className="text-lg font-black text-[#0B0F19] mt-2">
            {t("workChats.refinements", { count: correctionsCount })}
          </p>
        </div>
      </div>

      <div className="bg-[#FFFEFA] border border-slate-200 rounded-2xl p-4 sm:p-5 space-y-3">
        <div className="flex items-center justify-between">
          <h4 className="text-xs font-black uppercase tracking-wider text-slate-600 flex items-center gap-2">
            <Trophy className="w-3.5 h-3.5 text-amber-500" />
            <span>{t("workChats.goalsChecklist")}</span>
          </h4>
          <span className="text-xs font-extrabold text-[#0284C7]">
            {t("workChats.completedFraction", { done: completedGoalsCount, total: goals.length })}
          </span>
        </div>

        <div className="space-y-2">
          {goals.map((g, idx) => (
            <div
              key={g.id || idx}
              className="flex items-start gap-3 p-3 rounded-xl bg-white border border-slate-200 text-xs leading-relaxed"
            >
              <div className="w-5 h-5 rounded-full bg-[#38B6FF] flex items-center justify-center shrink-0 mt-0.5 text-white font-black text-xs">
                ✓
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-bold text-[#0B0F19] leading-snug">{g.title}</p>
                {g.description && g.description !== g.title && (
                  <p className="text-[11px] text-slate-500 mt-0.5">{g.description}</p>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {lastAiMsg?.message && (
        <div className="bg-[#EBF7FF] border border-[#BAE6FD] rounded-2xl p-4 sm:p-5 text-xs text-[#0B0F19] space-y-1.5">
          <div className="flex items-center gap-1.5 font-extrabold text-[#0284C7]">
            <Sparkles className="w-3.5 h-3.5" />
            <span>{t("workChats.coachTakeaway")}</span>
          </div>
          <p className="leading-relaxed text-slate-700 italic">
            "{lastAiMsg.message}"
          </p>
        </div>
      )}

      <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-2">
        <button
          type="button"
          onClick={onPracticeAgain}
          className="w-full sm:w-auto px-5 py-3 rounded-xl bg-[#FFFEFA] hover:bg-slate-100 text-[#0B0F19] border border-slate-200 font-bold text-xs flex items-center justify-center gap-2 transition cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5 text-[#38B6FF]" />
          <span>{t("workChats.practiceAgain")}</span>
        </button>

        <div className="flex items-center gap-2.5 w-full sm:w-auto">
          <button
            type="button"
            onClick={onBackToModules}
            className="flex-1 sm:flex-none px-5 py-3 rounded-xl bg-white hover:bg-slate-100 text-slate-600 hover:text-[#0B0F19] border border-slate-200 font-bold text-xs transition cursor-pointer"
          >
            {t("workChats.allChats")}
          </button>

          {nextChapterTitle && onNextChapter ? (
            <button
              type="button"
              onClick={onNextChapter}
              className="flex-1 sm:flex-none px-6 py-3 rounded-xl bg-[#38B6FF] hover:bg-[#1CA7FA] text-white font-extrabold text-xs flex items-center justify-center gap-2 shadow-sm transition cursor-pointer"
            >
              <span>{t("workChats.nextBtn", { title: nextChapterTitle })}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          ) : (
            <button
              type="button"
              onClick={onBackToModules}
              className="flex-1 sm:flex-none px-6 py-3 rounded-xl bg-[#38B6FF] hover:bg-[#1CA7FA] text-white font-extrabold text-xs flex items-center justify-center gap-2 shadow-sm transition cursor-pointer"
            >
              <span>{t("workChats.exploreMore")}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

export const EnglishTutorChat: React.FC = () => {
  const { t } = useTranslation();
  const currentUser = getCurrentUser();
  const preferredLanguage =
    (currentUser?.second_language && currentUser.second_language !== "English"
      ? currentUser.second_language
      : currentUser?.preferred_language && currentUser.preferred_language !== "English"
      ? currentUser.preferred_language
      : "Hindi");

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
  const currentChapterIdx = courseTrack?.chapters.findIndex((c) => c.key === chapterKey) ?? -1;
  const nextChapter = (courseTrack && currentChapterIdx >= 0 && currentChapterIdx < courseTrack.chapters.length - 1)
    ? courseTrack.chapters[currentChapterIdx + 1]
    : null;

  const handlePracticeAgain = () => {
    setIsDone(false);
    setElapsed(0);
    setInput("");
    const fallbackGoals: TopicGoal[] = courseChapter?.topics
      ? courseChapter.topics.map((t, idx) => ({
          id: idx + 1,
          title: t,
          is_completed: false,
        }))
      : [
          { id: 1, title: "Opening Context & Introduction", is_completed: false },
          { id: 2, title: "Target Vocabulary & Key Expressions", is_completed: false },
          { id: 3, title: "Fluent Conversation & Closing", is_completed: false },
        ];
    setGoals(fallbackGoals);
    const greeting = courseChapter
      ? `Hello! Welcome back to our practice on "${courseChapter.title}". Let's start fresh: ${courseChapter.topics[0] || "How are you doing today?"}`
      : "Welcome back! What would you like to practice today?";
    setMessages([{ id: Date.now(), sender: "ai", message: greeting }]);
  };

  const handleNextChapter = () => {
    if (nextChapter && trackKey) {
      setIsDone(false);
      setElapsed(0);
      setMessages([]);
      navigate(`/tutor-chat?track=${trackKey}&chapter=${nextChapter.key}`);
    } else {
      navigate("/modules");
    }
  };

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
  }, [messages, sending, isDone]);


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

    const fallbackGoals: TopicGoal[] = courseChapter?.topics
      ? courseChapter.topics.map((t, idx) => ({
          id: idx + 1,
          title: t,
          is_completed: false,
        }))
      : [
          { id: 1, title: "Opening Context & Introduction", is_completed: false },
          { id: 2, title: "Target Vocabulary & Key Expressions", is_completed: false },
          { id: 3, title: "Fluent Conversation & Closing", is_completed: false },
        ];

    const fallbackGreeting = courseChapter
      ? `Hello! Welcome to our topic practice on "${courseChapter.title}". Let's get started: ${courseChapter.topics[0] || "How are you doing today?"}`
      : "Welcome to English topic practice! What would you like to speak about today?";

    // Attempt to load conversation history and goals from backend
    fetchEnglishChatMessages(scenarioIdParam, { trackKey, chapterKey })
      .then((chatData) => {
        if (!isMounted) return;
        if (chatData) {
          if (chatData.topic) {
            setScenario({
              id: String(chatData.topic.id),
              title: chatData.topic.title,
              description: chatData.topic.description || ""
            } as Scenario);
          }
          if (chatData.messages && chatData.messages.length > 0) {
            setMessages(chatData.messages);
          } else {
            setMessages([{ id: 1, sender: "ai", message: fallbackGreeting }]);
          }

          if (chatData.goals && chatData.goals.length > 0) {
            setGoals(chatData.goals);
          } else {
            setGoals(fallbackGoals);
          }

          setIsDone(chatData.topic?.is_completed || chatData.session_ended || false);
        }
        setLoading(false);
      })
      .catch((err) => {
        console.warn("Could not fetch server chat history, using catalog fallback:", err.message);
        if (!isMounted) return;
        setGoals(fallbackGoals);
        setMessages([{ id: 1, sender: "ai", message: fallbackGreeting }]);
        setLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, [scenarioIdParam, trackKey, chapterKey]);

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
        trackKey,
        chapterKey,
        session_time_seconds: elapsed,
        voice_enabled: isVoiceEnabled,
        completed_goal_ids: goals.filter((g) => g.is_completed).map((g) => g.id)
      } as any);

      if (response.goals && response.goals.length > 0) {
        const newGoals = response.goals;
        setGoals((prevGoals) => {
          if (prevGoals.length === 0) return newGoals;
          return prevGoals.map((g) => {
            const updated = newGoals.find((rg: TopicGoal) => rg.id === g.id || rg.title === g.title);
            return {
              ...g,
              is_completed: g.is_completed || (updated?.is_completed ?? false)
            };
          });
        });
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

      // Add AI Response Messages (in-character acknowledgement + next question)
      const aiMsgs = response.aiMessages || response.messages || [];
      if (aiMsgs.length > 0) {
        setMessages((prev) => [...prev, ...aiMsgs]);

        if (isVoiceEnabled && aiMsgs[0]?.message) {
          handleSpeak(aiMsgs[0].message);
        }
      }
    } catch (err) {
      console.error("Failed to send message:", err);
      // Give the user clear visual feedback if server encounters a momentary issue
      setMessages((prev) => [
        ...prev,
        {
          id: Date.now() + 1,
          sender: "ai",
          message: "I had a momentary connection issue evaluating that. Could you please send that sentence again?"
        }
      ]);
    } finally {
      setSending(false);
      setTimeout(() => textareaRef.current?.focus(), 50);
    }
  };

  const topicTitle = scenario?.title || courseChapter?.title || (courseTrack ? `${courseTrack.name}` : "English Topic Chat");


  return (
    <DashboardLayout title={topicTitle} hideBottomNav={true} mainClassName="flex-1 flex flex-col min-h-0 p-0 overflow-hidden bg-[#FFFEFA]">
      <div className="flex-1 flex flex-col min-h-0 bg-[#FFFEFA] text-[#0B0F19] font-['Plus_Jakarta_Sans','Inter',system-ui,sans-serif]">
        <div className="shrink-0 flex items-center justify-between px-4 py-2.5 bg-white border-b border-slate-200">
          <div className="min-w-0 flex items-center gap-2 overflow-hidden">
            <span className="text-sm font-extrabold text-[#0B0F19] truncate">
              {topicTitle}
            </span>
            <span className="hidden sm:inline text-xs text-slate-500 truncate font-semibold">
              {t("workChats.subTitleTag")}
            </span>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => setIsVoiceEnabled((prev) => !prev)}
              className={`px-3 py-1 rounded-full text-xs font-bold flex items-center gap-1.5 transition cursor-pointer border ${
                isVoiceEnabled
                  ? "bg-[#38B6FF] text-white border-[#38B6FF]"
                  : "bg-[#FFFEFA] text-slate-600 border-slate-200 hover:text-[#0B0F19]"
              }`}
            >
              {isVoiceEnabled ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
              <span>{isVoiceEnabled ? t("workChats.voiceOn") : t("workChats.voiceOff")}</span>
            </button>

            <div className="flex items-center gap-1.5 bg-[#FFFEFA] border border-slate-200 px-3 py-1 rounded-full text-xs font-extrabold text-[#0B0F19] tabular-nums">
              <Clock className="w-3.5 h-3.5 text-[#38B6FF]" />
              <span>{fmtTime(elapsed)}</span>
            </div>
          </div>
        </div>

        {!loading && goals.length > 0 && (
          <GoalsBar goals={goals} open={goalsOpen} onToggle={() => setGoalsOpen((p) => !p)} />
        )}

        <div className="flex-1 overflow-y-auto px-4 py-6 bg-[#FFFEFA]">
          <div className="max-w-3xl mx-auto space-y-4">
            {loading ? (
              <div className="flex flex-col items-center justify-center py-20 space-y-3 text-slate-500">
                <Loader2 className="w-6 h-6 animate-spin text-[#38B6FF]" />
                <p className="text-xs font-semibold">{t("workChats.connecting")}</p>
              </div>
            ) : messages.length === 0 ? (
              <div className="flex justify-center items-center py-20 text-slate-500 text-sm">
                <Loader2 className="w-5 h-5 animate-spin text-[#38B6FF] mr-2" />
                {t("workChats.initializing")}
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
                    preferredLanguage={preferredLanguage}
                  />
                );
              })
            )}

            {sending && <TypingDots />}

            {/* Topic Completion Scorecard */}
            {isDone && (
              <TopicScorecard
                topicTitle={topicTitle}
                trackTitle={courseTrack?.name}
                elapsedSeconds={elapsed}
                messages={messages}
                goals={goals}
                onPracticeAgain={handlePracticeAgain}
                onNextChapter={nextChapter ? handleNextChapter : undefined}
                nextChapterTitle={nextChapter?.title}
                onBackToModules={() => navigate("/modules")}
              />
            )}

            <div ref={messagesEndRef} />
          </div>
        </div>

        {/* Input Bar (Auto-expanding Multiline Support) */}
        <div className="shrink-0 border-t border-slate-200 bg-white p-2 sm:p-4">
          <div className="max-w-3xl mx-auto">
            {isDone ? (
              <div className="flex flex-col sm:flex-row items-center justify-between gap-3 bg-[#EBF7FF] border border-[#BAE6FD] rounded-2xl p-3.5 px-5 shadow-sm">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-xl bg-white border border-[#BAE6FD] flex items-center justify-center text-[#0284C7]">
                    <Trophy className="w-4 h-4" />
                  </div>
                  <div>
                    <p className="text-xs font-extrabold text-[#0B0F19]">
                      {t("workChats.completedLabel", { title: topicTitle })}
                    </p>
                    <p className="text-[11px] text-slate-600 font-medium">
                      {t("workChats.completedHint")}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 w-full sm:w-auto">
                  <button
                    type="button"
                    onClick={handlePracticeAgain}
                    className="flex-1 sm:flex-none px-4 py-2 bg-white hover:bg-slate-50 text-[#0B0F19] border border-slate-200 font-bold text-xs rounded-xl transition cursor-pointer"
                  >
                    {t("workChats.practiceAgain")}
                  </button>
                  {nextChapter ? (
                    <button
                      type="button"
                      onClick={handleNextChapter}
                      className="flex-1 sm:flex-none px-5 py-2 bg-[#38B6FF] hover:bg-[#1CA7FA] text-white font-extrabold text-xs rounded-xl shadow-xs transition flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <span>{t("workChats.nextBtn", { title: nextChapter.title })}</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => navigate("/modules")}
                      className="flex-1 sm:flex-none px-5 py-2 bg-[#38B6FF] hover:bg-[#1CA7FA] text-white font-extrabold text-xs rounded-xl shadow-xs transition flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <span>{t("workChats.allChats")}</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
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
                  placeholder={t("workChats.typeAnswerPlaceholder")}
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
                  className={`w-10 h-10 sm:w-11 sm:h-11 rounded-xl sm:rounded-2xl flex items-center justify-center shrink-0 transition cursor-pointer mb-0.5 border border-slate-200 ${
                    isListening ? "bg-rose-500 text-white animate-pulse" : "bg-[#FFFEFA] hover:bg-slate-100 text-slate-600 hover:text-[#0B0F19]"
                  }`}
                  title="Speech Input"
                >
                  {isListening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
                </button>

                <button
                  type="submit"
                  disabled={sending || !input.trim()}
                  className="w-10 h-10 sm:w-11 sm:h-11 rounded-xl sm:rounded-2xl bg-[#38B6FF] hover:bg-[#1CA7FA] disabled:opacity-35 text-white flex items-center justify-center shrink-0 shadow-sm transition cursor-pointer mb-0.5"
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
