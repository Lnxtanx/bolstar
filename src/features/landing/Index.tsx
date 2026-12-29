import React, { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import {
  User,
  ShieldCheck,
  MessageSquare,
  Target,
  Sparkles,
  Mic,
  Languages,
  ArrowRight,
  CheckCircle2,
  Briefcase,
} from "lucide-react";
import { useTranslation } from "react-i18next";
import { loginUser } from "@/lib/api/auth";
import { useDocumentHead } from "@/hooks/useDocumentHead";
import { BolStarLogo } from "@/components/BolStarLogo";
import { LanguageSwitcher } from "@/components/LanguageSwitcher";

export const Index: React.FC = () => {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const [guestId, setGuestId] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  useDocumentHead({
    description: t("landing.subtitle"),
  });

  useEffect(() => {
    const token = localStorage.getItem("cloop_token");
    if (token) {
      navigate("/dashboard", { replace: true });
    }
  }, [navigate]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    const value = guestId.trim();
    if (!value) {
      setError(t("landing.emptyError"));
      return;
    }

    try {
      setIsLoading(true);
      await loginUser(value);
      navigate("/dashboard");
    } catch (err: any) {
      setError(err?.message || t("landing.loginFailed"));
    } finally {
      setIsLoading(false);
    }
  };

  const features = [
    {
      icon: <Mic className="w-5 h-5 text-[#0284C7]" />,
      title: t("landing.features.voiceTitle"),
      desc: t("landing.features.voiceDesc"),
      badge: t("landing.features.voiceBadge"),
    },
    {
      icon: <Languages className="w-5 h-5 text-[#0284C7]" />,
      title: t("landing.features.langTitle"),
      desc: t("landing.features.langDesc"),
      badge: t("landing.features.langBadge"),
    },
    {
      icon: <Briefcase className="w-5 h-5 text-[#0284C7]" />,
      title: t("landing.features.rolesTitle"),
      desc: t("landing.features.rolesDesc"),
      badge: t("landing.features.rolesBadge"),
    },
    {
      icon: <MessageSquare className="w-5 h-5 text-[#0284C7]" />,
      title: t("landing.features.fixesTitle"),
      desc: t("landing.features.fixesDesc"),
      badge: t("landing.features.fixesBadge"),
    },
  ];

  const jobChipKeys = [
    "driver",
    "delivery",
    "telecaller",
    "store_staff",
    "technician",
    "electrician",
    "plumber",
    "security_guard",
    "cook",
    "caregiver",
  ] as const;

  return (
    <div className="min-h-screen bolstar-surface text-[#0B0F19] font-['Plus_Jakarta_Sans','Inter','Noto_Sans_Devanagari',system-ui,sans-serif] flex flex-col">
      {/* Top Bar */}
      <div className="w-full bg-[#0B0F19] text-white py-2 px-4 text-center text-[11px] sm:text-xs font-medium tracking-wide">
        <span>{t("landing.topBar")}</span>
      </div>

      {/* Navbar */}
      <header className="sticky top-0 z-30 flex items-center justify-between px-4 md:px-10 py-3.5 bg-[#FFFEFA]/90 backdrop-blur-md border-b border-slate-200/80 gap-2">
        <Link to="/" className="flex items-center gap-2.5 cursor-pointer shrink-0" aria-label="BolStar Home">
          <BolStarLogo size="md" />
        </Link>

        <div className="flex items-center gap-2 sm:gap-2.5">
          <LanguageSwitcher syncBackend={false} />
          <span className="hidden sm:inline-flex items-center gap-1.5 bg-[#EBF7FF] border border-[#BAE6FD] text-[#0369A1] rounded-full px-3.5 py-1.5 text-xs font-extrabold whitespace-nowrap">
            <Sparkles className="w-3.5 h-3.5 text-[#38B6FF]" />
            {t("common.betaFree")}
          </span>
          <a
            href="#sign-in-card"
            className="hidden md:inline-flex items-center px-4 py-1.5 rounded-full text-xs font-bold bg-[#0B0F19] text-white hover:bg-slate-800 transition"
          >
            {t("landing.signIn")}
          </a>
        </div>
      </header>

      {/* Main Split Hero */}
      <main className="flex-1 w-full max-w-6xl mx-auto px-4 md:px-8 py-8 md:py-14">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          {/* Left Column */}
          <div className="lg:col-span-7 space-y-6 text-left">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white border border-slate-200 shadow-xs text-xs font-bold text-slate-700">
              <span className="w-2 h-2 rounded-full bg-[#38B6FF] animate-pulse" />
              <span>{t("landing.heroBadge")}</span>
            </div>

            <div className="space-y-4">
              <h1 className="text-3xl sm:text-5xl font-black text-[#0B0F19] leading-[1.18] tracking-tight">
                {t("landing.headlineBefore")}{" "}
                <span className="relative inline-block text-[#0284C7]">
                  <span className="relative z-10">{t("landing.headlineHighlight")}</span>
                  <span className="absolute left-0 right-0 bottom-1 h-3 bg-[#38B6FF]/25 -z-0 rounded-sm" />
                </span>
              </h1>
              <p className="text-sm sm:text-lg text-slate-600 font-medium max-w-xl leading-relaxed">
                {t("landing.subtitle")}
              </p>
              <div className="pt-1 flex flex-wrap items-center gap-3">
                <span className="text-xs sm:text-sm font-extrabold uppercase tracking-wider text-slate-600">
                  {t("common.chooseLanguage")}:
                </span>
                <LanguageSwitcher syncBackend={false} align="left" />
              </div>
            </div>

            {/* Job Role Chips */}
            <div className="space-y-3">
              <p className="text-sm sm:text-base font-black uppercase tracking-wider text-slate-700 flex items-center gap-2">
                <Target className="w-4 h-4 text-[#38B6FF]" /> {t("landing.rolesHeading")}
              </p>
              <div className="flex flex-wrap gap-2.5">
                {jobChipKeys.map((roleKey) => (
                  <span
                    key={roleKey}
                    className="inline-flex items-center px-4 py-2 rounded-full bg-white border border-slate-200 text-slate-800 text-sm sm:text-[15px] font-bold shadow-xs"
                  >
                    {t(`landing.roleChips.${roleKey}`)}
                  </span>
                ))}
              </div>
            </div>

            {/* 4 Key Benefit Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 pt-2">
              {features.map((f) => (
                <div
                  key={f.title}
                  className="bg-white rounded-2xl p-4 border border-slate-200 hover:border-[#38B6FF] transition-all shadow-xs flex flex-col gap-2"
                >
                  <div className="flex items-center justify-between">
                    <div className="w-9 h-9 rounded-xl bg-[#EBF7FF] border border-[#BAE6FD] flex items-center justify-center shrink-0">
                      {f.icon}
                    </div>
                    <span className="text-[10px] font-extrabold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-600">
                      {f.badge}
                    </span>
                  </div>
                  <h3 className="text-[#0B0F19] font-extrabold text-sm leading-snug pt-0.5">
                    {f.title}
                  </h3>
                  <p className="text-slate-600 text-xs leading-relaxed">{f.desc}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Right Column */}
          <section
            id="sign-in-card"
            className="lg:col-span-5 w-full max-w-md mx-auto lg:mx-0 bg-white rounded-3xl shadow-[0_20px_50px_-15px_rgba(56,182,255,0.22)] border border-slate-200 overflow-hidden"
            aria-label="Access BolStar"
          >
            <div className="h-1.5 w-full bg-gradient-to-r from-[#0B0F19] via-[#38B6FF] to-[#0284C7]" />

            <div className="p-6 sm:p-8 space-y-6">
              <div className="space-y-3 text-center">
                <div className="flex justify-center">
                  <BolStarLogo size="md" />
                </div>
                <div className="space-y-1">
                  <h2 className="text-lg sm:text-xl font-black text-[#0B0F19]">
                    {t("landing.cardTitle")}
                  </h2>
                  <p className="text-xs text-slate-500 font-medium">
                    {t("landing.cardSubtitle")}
                  </p>
                </div>

                <Link
                  to="/signup"
                  className="w-full py-3.5 px-4 bg-[#38B6FF] hover:bg-[#1CA7FA] text-white font-extrabold rounded-2xl text-sm transition-all duration-200 shadow-md shadow-[#38B6FF]/25 active:scale-[0.98] cursor-pointer flex items-center justify-center gap-2"
                >
                  <span>{t("landing.createAccount")}</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>

                <div className="flex items-center justify-center gap-3 text-[11px] font-semibold text-slate-500 pt-1">
                  <span className="inline-flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5 text-[#38B6FF]" /> {t("landing.noCard")}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5 text-[#38B6FF]" /> {t("landing.localHelp")}
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <div className="flex-1 h-px bg-slate-200" />
                <span className="text-[11px] text-slate-400 uppercase font-extrabold tracking-wider">
                  {t("landing.alreadyHaveId")}
                </span>
                <div className="flex-1 h-px bg-slate-200" />
              </div>

              <form onSubmit={handleLogin} className="space-y-4">
                <div className="space-y-1.5 text-left">
                  <label
                    htmlFor="guest-id"
                    className="text-xs font-extrabold uppercase tracking-wider text-slate-600 block"
                  >
                    {t("landing.inputLabel")}
                  </label>
                  <div className="relative">
                    <User className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                    <input
                      id="guest-id"
                      name="guest-id"
                      type="text"
                      value={guestId}
                      onChange={(e) => setGuestId(e.target.value)}
                      placeholder={t("landing.inputPlaceholder")}
                      className="w-full pl-10 pr-4 py-3 rounded-2xl border border-slate-200 bg-[#FFFEFA] text-sm text-[#0B0F19] placeholder-slate-400 focus:outline-none focus:border-[#38B6FF] focus:bg-white transition font-medium"
                    />
                  </div>
                </div>

                {error && (
                  <div className="bg-rose-50 border border-rose-200 text-rose-700 text-xs p-3 rounded-xl flex items-center gap-2 font-semibold">
                    <ShieldCheck className="w-4 h-4 shrink-0" />
                    <span>{error}</span>
                  </div>
                )}

                <button
                  id="login-btn"
                  type="submit"
                  disabled={isLoading}
                  className="w-full py-3.5 bg-[#0B0F19] hover:bg-slate-800 text-white font-extrabold rounded-2xl text-sm transition-all duration-200 shadow-sm active:scale-[0.98] disabled:opacity-50 cursor-pointer"
                >
                  {isLoading ? t("landing.signingIn") : t("landing.continueLearning")}
                </button>
              </form>

              <p className="text-center text-[11px] text-slate-500 pt-2 border-t border-slate-100">
                {t("common.needHelp")}{" "}
                <a
                  href="mailto:vivek@cloopapp.com"
                  className="text-[#0284C7] font-bold hover:underline"
                >
                  vivek@cloopapp.com
                </a>
              </p>
            </div>
          </section>
        </div>
      </main>
    </div>
  );
};
