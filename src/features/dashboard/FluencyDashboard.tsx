import React, { useState, useEffect } from "react";
import { DashboardLayout } from "@/layouts/DashboardLayout";
import { useNavigate } from "react-router-dom";
import {
  Check,
  ArrowRight,
  Flame,
  Volume2,
  Sparkles,
  MessageSquare,
  Lightbulb,
  ThumbsUp,
  Puzzle,
  BookOpen,
} from "lucide-react";
import { getCurrentUser } from "@/lib/api/auth";
import { getFluencyDashboardData } from "@/lib/api/voice-sessions";

/**
 * Parameterized data interface for Fluency Dashboard
 * Designed for immediate plug-and-play with future API endpoints.
 */
export interface FluencyDashboardModel {
  learnerName: string;
  learnerBadge: string;
  subtitle: string;
  stats: {
    daysInARow: number;
    sentencesFixed: number;
    currentLevelCode: string;
    levelName: string;
    levelSubtitle: string;
  };
  stages: {
    id: string;
    label: string;
    isCurrent: boolean;
    isPassed: boolean;
  }[];
  focusHero: {
    tag: string;
    title: string;
    description: string;
    ctaText: string;
    ctaUrl: string;
  };
  hardRightNow: {
    id: string;
    title: string;
    subtitle: string;
    statusBadge: string;
    simpleFixLabel: string;
    simpleFixText: string;
  }[];
  alreadyGoodAt: {
    id: string;
    icon: "message" | "lightbulb" | "thumbsUp";
    title: string;
    description: string;
  }[];
  journey: {
    id: string;
    stepNumber?: number;
    title: string;
    status: "DONE" | "YOU_ARE_HERE" | "NEXT";
  }[];
}

/** Default mock parameters matching the approved design screenshots exactly */
const DEFAULT_DASHBOARD_DATA: FluencyDashboardModel = {
  learnerName: "Learner",
  learnerBadge: "FOUNDATION LEARNER",
  subtitle: "Here's where your English is today — and the one thing to work on next.",
  stats: {
    daysInARow: 0,
    sentencesFixed: 0,
    currentLevelCode: "A1",
    levelName: "Beginner",
    levelSubtitle: "You are just getting started — that's perfectly okay.",
  },
  stages: [
    { id: "beginner", label: "Beginner", isCurrent: true, isPassed: false },
    { id: "basic", label: "Basic", isCurrent: false, isPassed: false },
    { id: "workplace", label: "Workplace ready", isCurrent: false, isPassed: false },
    { id: "fluent", label: "Fluent", isCurrent: false, isPassed: false },
  ],
  focusHero: {
    tag: "FOCUS ON THIS NOW",
    title: "Speaking in full sentences",
    description:
      "Forming complete, clear sentences is the foundation of fluent spoken English. Start today's practice with Cloop.",
    ctaText: "Start today's practice →",
    ctaUrl: "/chapters",
  },
  hardRightNow: [],
  alreadyGoodAt: [],
  journey: [
    {
      id: "saying_hello",
      title: "Saying Hello & Introductions",
      status: "YOU_ARE_HERE",
    },
    {
      id: "talking_with_friends",
      stepNumber: 2,
      title: "Talking with Friends",
      status: "NEXT",
    },
    {
      id: "at_home",
      stepNumber: 3,
      title: "At Home Conversations",
      status: "NEXT",
    },
  ],
};

export const FluencyDashboard: React.FC = () => {
  const navigate = useNavigate();
  const user = getCurrentUser();
  const [model, setModel] = useState<FluencyDashboardModel>(DEFAULT_DASHBOARD_DATA);

  // Load live fluency dashboard data from backend API
  useEffect(() => {
    const rawUser = getCurrentUser();
    const fallbackName = rawUser?.name ? rawUser.name.split(" ")[0] : "Learner";

    getFluencyDashboardData()
      .then((apiData) => {
        if (apiData) {
          setModel({
            ...apiData,
            learnerName: apiData.learnerName || fallbackName,
          });
        } else {
          setModel((prev) => ({
            ...prev,
            learnerName: fallbackName,
            learnerBadge: "FOUNDATION LEARNER",
          }));
        }
      })
      .catch(() => {
        setModel((prev) => ({
          ...prev,
          learnerName: fallbackName,
          learnerBadge: "FOUNDATION LEARNER",
        }));
      });
  }, []);

  return (
    <DashboardLayout title="My Progress">
      <div className="w-full max-w-4xl space-y-5 sm:space-y-6 pb-16 sm:pb-24 text-[#0B0F19] font-['Plus_Jakarta_Sans','Inter',system-ui,sans-serif]">
        {/* ── 1. Header with greeting, subtitle, and learner badge ── */}
        <div className="pt-1 space-y-1 sm:space-y-1.5 text-left">
          <h1 className="text-2xl sm:text-4xl font-black text-[#0B0F19] tracking-tight flex items-center gap-2">
            <span>Hi {model.learnerName}</span>
            <span className="inline-block animate-wave origin-[70%_70%]">👋</span>
          </h1>
          <p className="text-xs sm:text-base text-slate-600 font-medium leading-relaxed">
            {model.subtitle}
          </p>
          <div className="pt-0.5">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#EBF7FF] text-[#0369A1] border border-[#BAE6FD] text-[10px] sm:text-[11px] font-extrabold tracking-wider uppercase">
              <span className="w-1.5 h-1.5 rounded-full bg-[#38B6FF]" />
              {model.learnerBadge}
            </span>
          </div>
        </div>

        {/* ── 2. Three Metric Stat Cards ── */}
        <div className="grid grid-cols-3 gap-2.5 sm:gap-4 text-left">
          <div className="bg-white border border-slate-200 rounded-2xl sm:rounded-3xl p-3.5 sm:p-5 shadow-xs hover:border-[#38B6FF] transition-colors">
            <div className="text-xl sm:text-3xl font-black text-[#0B0F19]">
              {model.stats.daysInARow}
            </div>
            <div className="text-[11px] sm:text-sm text-slate-600 font-semibold mt-0.5 sm:mt-1 flex items-center gap-1">
              <span>days in a row</span>
              <span className="text-xs sm:text-sm">🔥</span>
            </div>
          </div>

          <div className="bg-white border border-slate-200 rounded-2xl sm:rounded-3xl p-3.5 sm:p-5 shadow-xs hover:border-[#38B6FF] transition-colors">
            <div className="text-xl sm:text-3xl font-black text-[#0284C7]">
              {model.stats.sentencesFixed}
            </div>
            <div className="text-[11px] sm:text-sm text-slate-600 font-semibold mt-0.5 sm:mt-1 truncate">
              sentences fixed
            </div>
          </div>

          <div className="bg-white border border-slate-200 rounded-2xl sm:rounded-3xl p-3.5 sm:p-5 shadow-xs hover:border-[#38B6FF] transition-colors">
            <div className="text-xl sm:text-3xl font-black text-[#0B0F19]">
              {model.stats.currentLevelCode}
            </div>
            <div className="text-[11px] sm:text-sm text-slate-600 font-semibold mt-0.5 sm:mt-1 truncate">
              your level now
            </div>
          </div>
        </div>

        {/* ── 3. Level & Progress Stepper Card ── */}
        <div className="bg-white border border-slate-200 rounded-2xl sm:rounded-3xl p-4 sm:p-6 shadow-xs space-y-5 sm:space-y-6 text-left">
          <div className="flex items-start justify-between gap-3">
            <div className="space-y-0.5">
              <h2 className="text-lg sm:text-2xl font-black text-[#0B0F19] tracking-tight">
                {model.stats.levelName}
              </h2>
              <p className="text-xs sm:text-sm text-slate-600 font-medium">
                {model.stats.levelSubtitle}
              </p>
            </div>

            <span className="inline-flex items-center px-3 py-1 rounded-full bg-[#EBF7FF] text-[#0369A1] border border-[#BAE6FD] text-[11px] sm:text-xs font-extrabold tracking-wide shrink-0">
              Level {model.stats.currentLevelCode}
            </span>
          </div>

          <div className="pt-6 pb-2 px-1 sm:px-4">
            <div className="relative">
              <div className="absolute top-2.5 left-3 right-3 h-[2px] bg-slate-200 z-0" />

              <div className="relative z-10 flex items-start justify-between">
                {model.stages.map((stage) => {
                  return (
                    <div
                      key={stage.id}
                      className="flex flex-col items-center text-center relative px-0.5"
                      style={{ width: "25%" }}
                    >
                      {stage.isCurrent && (
                        <div className="absolute -top-8 sm:-top-9 flex flex-col items-center pointer-events-none animate-bounce-subtle">
                          <div className="bg-[#0B0F19] text-white text-[8px] sm:text-[10px] font-black uppercase tracking-wider px-2 sm:px-2.5 py-0.5 rounded shadow-sm whitespace-nowrap">
                            YOU ARE HERE
                          </div>
                          <div className="w-0 h-0 border-x-4 border-x-transparent border-t-[5px] border-t-[#0B0F19]" />
                        </div>
                      )}

                      <div className="h-5 flex items-center justify-center">
                        {stage.isCurrent ? (
                          <div className="w-5 h-5 rounded-full border-4 border-[#38B6FF] bg-white shadow-sm flex items-center justify-center" />
                        ) : stage.isPassed ? (
                          <div className="w-4 h-4 rounded-full bg-[#38B6FF] flex items-center justify-center text-white">
                            <Check className="w-2.5 h-2.5 stroke-[3]" />
                          </div>
                        ) : (
                          <div className="w-3.5 h-3.5 rounded-full border-2 border-slate-300 bg-white" />
                        )}
                      </div>

                      <span
                        className={`text-[10px] sm:text-xs mt-2 transition-colors leading-tight ${
                          stage.isCurrent
                            ? "text-[#0284C7] font-extrabold"
                            : "text-slate-600 font-semibold"
                        }`}
                      >
                        {stage.label}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        {/* ── 4. "FOCUS ON THIS NOW" BolStar Sky Hero Card ── */}
        <div className="bg-gradient-to-br from-[#38B6FF] via-[#26A7F6] to-[#0284C7] rounded-2xl sm:rounded-3xl p-5 sm:p-8 relative overflow-hidden shadow-lg shadow-[#38B6FF]/25 text-white">
          <div className="absolute -right-6 sm:-right-4 -bottom-6 sm:-bottom-4 pointer-events-none select-none opacity-15">
            <svg
              viewBox="0 0 160 160"
              className="w-40 h-40 sm:w-56 sm:h-56"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <circle cx="80" cy="80" r="68" stroke="#ffffff" strokeWidth="12" />
              <circle cx="80" cy="80" r="44" stroke="#ffffff" strokeWidth="12" />
              <circle cx="80" cy="80" r="22" stroke="#ffffff" strokeWidth="12" />
              <circle cx="80" cy="80" r="8" fill="#ffffff" />
              <path
                d="M80 80L135 25M135 25L148 27L146 40L135 25Z"
                stroke="#ffffff"
                strokeWidth="7"
                strokeLinecap="round"
                strokeLinejoin="round"
                fill="#ffffff"
              />
            </svg>
          </div>

          <div className="relative z-10 max-w-xl space-y-2">
            <span className="text-[10px] sm:text-xs font-black tracking-widest text-sky-100 uppercase block">
              {model.focusHero.tag}
            </span>

            <h3 className="text-xl sm:text-3xl font-black text-white tracking-tight leading-tight">
              {model.focusHero.title}
            </h3>

            <p className="text-xs sm:text-base font-medium text-sky-50 leading-relaxed max-w-md pt-0.5">
              {model.focusHero.description.replace(/Cloop/g, "BolStar")}
            </p>

            <div className="pt-2.5 sm:pt-3">
              <button
                onClick={() => navigate("/assessment")}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full bg-[#0B0F19] hover:bg-slate-800 text-white font-extrabold text-xs sm:text-sm shadow-md transition-all active:scale-95 cursor-pointer text-center"
              >
                <span>{model.focusHero.ctaText}</span>
              </button>
            </div>
          </div>
        </div>

        {/* ── 5. "🧩 WHAT'S HARD RIGHT NOW — AND WE'RE FIXING IT" ── */}
        <div className="space-y-3 pt-1 text-left">
          <div className="flex items-center gap-2 text-sm sm:text-base font-black uppercase tracking-wider text-[#0B0F19] px-1">
            <span className="text-base sm:text-lg">🧩</span>
            <span>WHAT'S HARD RIGHT NOW — AND WE'RE FIXING IT</span>
          </div>

          {model.hardRightNow && model.hardRightNow.length > 0 ? (
            model.hardRightNow.map((item) => (
              <div
                key={item.id}
                className="bg-white border border-slate-200 rounded-2xl sm:rounded-3xl p-5 sm:p-6 space-y-4 shadow-xs"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-3.5">
                    <div className="w-10 h-10 rounded-xl bg-[#EBF7FF] border border-[#BAE6FD] flex items-center justify-center text-[#0284C7] shrink-0">
                      <Volume2 className="w-5 h-5" />
                    </div>

                    <div>
                      <h4 className="text-base font-extrabold text-[#0B0F19] inline mr-2">
                        {item.title}
                      </h4>
                      <span className="text-sm text-slate-600 font-normal">
                        {item.subtitle}
                      </span>
                    </div>
                  </div>

                  <div className="shrink-0 flex items-center gap-1.5 text-[11px] font-black uppercase tracking-wider text-amber-800 bg-amber-50 border border-amber-200 px-2.5 py-0.5 rounded-full">
                    <span className="tracking-tighter text-sm">•••</span>
                    <span>{item.statusBadge}</span>
                  </div>
                </div>

                <div className="pt-2 text-sm leading-relaxed border-t border-slate-100 mt-2">
                  <span className="font-extrabold text-[#0284C7] mr-1.5">
                    {item.simpleFixLabel}
                  </span>
                  <span className="text-slate-700">{item.simpleFixText}</span>
                </div>
              </div>
            ))
          ) : (
            <div className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 text-left text-xs sm:text-sm text-slate-600">
              ✨ No speech errors recorded yet! Complete your first spoken practice session to see personalized speech diagnostics.
            </div>
          )}
        </div>

        {/* ── 6. "🌟 WHAT YOU'RE ALREADY GOOD AT" ── */}
        <div className="space-y-3 pt-1 text-left">
          <div className="flex items-center gap-2 text-sm sm:text-base font-black uppercase tracking-wider text-[#0B0F19] px-1">
            <span className="text-base sm:text-lg">🌟</span>
            <span>WHAT YOU'RE ALREADY GOOD AT</span>
          </div>

          {model.alreadyGoodAt && model.alreadyGoodAt.length > 0 ? (
            <div className="space-y-3">
              {model.alreadyGoodAt.map((item) => {
                return (
                  <div
                    key={item.id}
                    className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 flex items-center gap-4 hover:border-[#38B6FF] transition-colors shadow-xs"
                  >
                    <div className="w-9 h-9 rounded-full bg-[#EBF7FF] border border-[#BAE6FD] flex items-center justify-center text-base shrink-0">
                      {item.icon === "message" && <span>💬</span>}
                      {item.icon === "lightbulb" && <span>💡</span>}
                      {item.icon === "thumbsUp" && <span>🙌</span>}
                    </div>

                    <div className="text-sm sm:text-base leading-snug">
                      <span className="font-extrabold text-[#0B0F19] mr-2">
                        {item.title}
                      </span>
                      <span className="text-slate-600 font-normal">
                        {item.description}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 text-left text-xs sm:text-sm text-slate-600">
              🌟 Complete your first speaking session with BolStar to reveal your natural conversation strengths!
            </div>
          )}
        </div>

        {/* ── 7. "📖 YOUR JOURNEY" ── */}
        <div className="space-y-3 pt-1 text-left">
          <div className="flex items-center gap-2 text-sm sm:text-base font-black uppercase tracking-wider text-[#0B0F19] px-1">
            <span className="text-base sm:text-lg">📖</span>
            <span>YOUR JOURNEY</span>
          </div>

          <div className="bg-white border border-slate-200 rounded-2xl sm:rounded-3xl p-3 sm:p-4 space-y-2.5 shadow-xs">
            {model.journey.map((step) => {
              return (
                <div
                  key={step.id}
                  className="flex items-center justify-between p-2.5 sm:p-3 rounded-xl transition-colors hover:bg-[#FFFEFA]"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    {step.status === "DONE" && (
                      <div className="w-7 h-7 rounded-full bg-emerald-500 flex items-center justify-center text-white shrink-0">
                        <Check className="w-4 h-4 stroke-[3]" />
                      </div>
                    )}

                    {step.status === "YOU_ARE_HERE" && (
                      <div className="w-7 h-7 rounded-full border-2 border-[#38B6FF] bg-[#EBF7FF] flex items-center justify-center shrink-0">
                        <div className="w-2.5 h-2.5 rounded-full bg-[#38B6FF]" />
                      </div>
                    )}

                    {step.status === "NEXT" && (
                      <div className="w-7 h-7 rounded-full border border-dashed border-slate-300 text-slate-500 text-xs font-bold flex items-center justify-center shrink-0">
                        {step.stepNumber || 2}
                      </div>
                    )}

                    <span className="text-sm sm:text-base truncate text-[#0B0F19] font-bold">
                      {step.title}
                    </span>
                  </div>

                  <div className="shrink-0 ml-3">
                    {step.status === "DONE" && (
                      <span className="px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-extrabold uppercase tracking-wider">
                        DONE
                      </span>
                    )}

                    {step.status === "YOU_ARE_HERE" && (
                      <span className="px-3 py-1 rounded-full bg-[#38B6FF] text-white text-xs font-extrabold uppercase tracking-wider shadow-xs">
                        YOU'RE HERE
                      </span>
                    )}

                    {step.status === "NEXT" && (
                      <span className="px-3 py-1 rounded-full bg-slate-100 text-slate-600 border border-slate-200 text-xs font-bold uppercase tracking-wider">
                        NEXT
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default FluencyDashboard;
