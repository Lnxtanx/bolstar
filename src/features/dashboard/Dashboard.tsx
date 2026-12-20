import React from "react";
import { DashboardLayout } from "@/layouts/DashboardLayout";
import { useNavigate } from "react-router-dom";
import {
  Mic,
  MessageCircle,
  ArrowRight,
  Sparkles,
  Volume2,
  PenLine,
  BarChart3,
  Globe,
} from "lucide-react";
import { useTranslation } from "react-i18next";
import { getCurrentUser } from "@/lib/api/auth";
import { resolveUiLanguage } from "@/i18n/languages";

export const Dashboard: React.FC = () => {
  const navigate = useNavigate();
  const { t, i18n } = useTranslation();
  const user = getCurrentUser();
  const firstName = user?.name ? user.name.split(" ")[0] : t("common.learner");
  const activeUiLang = resolveUiLanguage(i18n.language);
  const supportLang =
    user?.second_language && !/^none|english$/i.test(user.second_language)
      ? resolveUiLanguage(user.second_language).nativeLabel
      : activeUiLang.code !== "en"
      ? activeUiLang.nativeLabel
      : t("dashboard.yourLanguage");

  return (
    <DashboardLayout title={t("nav.home")}>
      <div className="w-full max-w-4xl space-y-6 sm:space-y-8 pb-16 sm:pb-24 text-[#0B0F19] font-['Plus_Jakarta_Sans','Inter','Noto_Sans_Devanagari',system-ui,sans-serif]">
        {/* Header */}
        <div className="pt-2 sm:pt-4 space-y-2 text-left">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#EBF7FF] border border-[#BAE6FD] text-[#0369A1] text-[11px] font-extrabold uppercase tracking-wider">
            <Globe className="w-3.5 h-3.5 text-[#38B6FF]" />
            <span>
              {t("dashboard.supportLanguageLabel")}: {supportLang}
            </span>
          </div>
          <h1 className="text-2xl sm:text-4xl font-black text-[#0B0F19] tracking-tight flex items-center gap-2">
            <span>{t("dashboard.greeting", { name: firstName })}</span>
            <span className="inline-block animate-wave origin-[70%_70%]">👋</span>
          </h1>
          <p className="text-sm sm:text-base text-slate-600 font-medium leading-relaxed">
            {t("dashboard.subtitle")}
          </p>
        </div>

        {/* 2 Main Action Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 sm:gap-6">
          <div
            onClick={() => navigate("/assessment")}
            className="group relative bg-white border border-slate-200 hover:border-[#38B6FF] rounded-3xl p-6 sm:p-8 cursor-pointer transition-all duration-300 shadow-sm hover:shadow-xl hover:shadow-[#38B6FF]/15 hover:-translate-y-0.5 flex flex-col justify-between"
          >
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="w-14 h-14 rounded-2xl bg-[#EBF7FF] border border-[#BAE6FD] text-[#0284C7] flex items-center justify-center group-hover:scale-105 group-hover:bg-[#38B6FF] group-hover:text-white group-hover:border-[#38B6FF] transition-all duration-300">
                  <Mic className="w-7 h-7" />
                </div>
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#EBF7FF] text-[#0369A1] border border-[#BAE6FD] text-xs font-extrabold uppercase tracking-wider">
                  {t("dashboard.voiceBadge")}
                </span>
              </div>

              <div>
                <h2 className="text-xl sm:text-2xl font-black text-[#0B0F19] tracking-tight group-hover:text-[#0284C7] transition-colors">
                  {t("dashboard.voiceTitle")}
                </h2>
                <p className="text-sm text-slate-600 font-normal mt-2 leading-relaxed">
                  {t("dashboard.voiceDesc", { lang: supportLang })}
                </p>
              </div>

              <div className="space-y-2 pt-2">
                <div className="flex items-center gap-2 text-xs font-semibold text-slate-700">
                  <Volume2 className="w-4 h-4 text-[#38B6FF]" />
                  <span>{t("dashboard.voiceBullet1")}</span>
                </div>
                <div className="flex items-center gap-2 text-xs font-semibold text-slate-700">
                  <Sparkles className="w-4 h-4 text-[#38B6FF]" />
                  <span>{t("dashboard.voiceBullet2")}</span>
                </div>
              </div>
            </div>

            <div className="pt-6 sm:pt-8">
              <div className="w-full bg-[#38B6FF] group-hover:bg-[#1CA7FA] text-white font-extrabold text-sm h-12 rounded-2xl flex items-center justify-center gap-2 shadow-sm shadow-[#38B6FF]/25 transition-all duration-300">
                <span>{t("dashboard.voiceCta")}</span>
                <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
              </div>
            </div>
          </div>

          <div
            onClick={() => navigate("/modules")}
            className="group relative bg-white border border-slate-200 hover:border-[#0B0F19] rounded-3xl p-6 sm:p-8 cursor-pointer transition-all duration-300 shadow-sm hover:shadow-xl hover:-translate-y-0.5 flex flex-col justify-between"
          >
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="w-14 h-14 rounded-2xl bg-slate-100 border border-slate-200 text-[#0B0F19] flex items-center justify-center group-hover:scale-105 group-hover:bg-[#0B0F19] group-hover:text-white transition-all duration-300">
                  <MessageCircle className="w-7 h-7" />
                </div>
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-100 text-slate-700 border border-slate-200 text-xs font-extrabold uppercase tracking-wider">
                  {t("dashboard.chatBadge")}
                </span>
              </div>

              <div>
                <h2 className="text-xl sm:text-2xl font-black text-[#0B0F19] tracking-tight">
                  {t("dashboard.chatTitle")}
                </h2>
                <p className="text-sm text-slate-600 font-normal mt-2 leading-relaxed">
                  {t("dashboard.chatDesc")}
                </p>
              </div>

              <div className="space-y-2 pt-2">
                <div className="flex items-center gap-2 text-xs font-semibold text-slate-700">
                  <PenLine className="w-4 h-4 text-[#0B0F19]" />
                  <span>{t("dashboard.chatBullet1")}</span>
                </div>
                <div className="flex items-center gap-2 text-xs font-semibold text-slate-700">
                  <Sparkles className="w-4 h-4 text-[#38B6FF]" />
                  <span>{t("dashboard.chatBullet2")}</span>
                </div>
              </div>
            </div>

            <div className="pt-6 sm:pt-8">
              <div className="w-full bg-[#0B0F19] group-hover:bg-slate-800 text-white font-extrabold text-sm h-12 rounded-2xl flex items-center justify-center gap-2 shadow-sm transition-all duration-300">
                <span>{t("dashboard.chatCta")}</span>
                <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
              </div>
            </div>
          </div>
        </div>

        {/* Quick Shortcut Row */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <button
            type="button"
            onClick={() => navigate("/fluency-dashboard")}
            className="bg-white border border-slate-200 hover:border-[#38B6FF] rounded-2xl p-4 flex items-center justify-between transition cursor-pointer shadow-xs"
          >
            <div className="flex items-center gap-3 text-left">
              <div className="w-10 h-10 rounded-xl bg-[#EBF7FF] text-[#0284C7] flex items-center justify-center shrink-0">
                <BarChart3 className="w-5 h-5" />
              </div>
              <div>
                <p className="text-sm font-extrabold text-[#0B0F19]">
                  {t("dashboard.shortcutProgressTitle")}
                </p>
                <p className="text-xs text-slate-500">{t("dashboard.shortcutProgressDesc")}</p>
              </div>
            </div>
            <ArrowRight className="w-4 h-4 text-slate-400" />
          </button>

          <button
            type="button"
            onClick={() => navigate("/profile")}
            className="bg-white border border-slate-200 hover:border-[#38B6FF] rounded-2xl p-4 flex items-center justify-between transition cursor-pointer shadow-xs"
          >
            <div className="flex items-center gap-3 text-left">
              <div className="w-10 h-10 rounded-xl bg-slate-100 text-[#0B0F19] flex items-center justify-center shrink-0">
                <Globe className="w-5 h-5" />
              </div>
              <div>
                <p className="text-sm font-extrabold text-[#0B0F19]">
                  {t("dashboard.shortcutLangTitle")}
                </p>
                <p className="text-xs text-slate-500">{t("dashboard.shortcutLangDesc")}</p>
              </div>
            </div>
            <ArrowRight className="w-4 h-4 text-slate-400" />
          </button>
        </div>
      </div>
    </DashboardLayout>
  );
};
