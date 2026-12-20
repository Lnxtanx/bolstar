import React, { useEffect, useState } from "react";
import { DashboardLayout } from "@/layouts/DashboardLayout";
import { useNavigate } from "react-router-dom";
import { Mic, Radio, ArrowRight, Loader2, Volume2, Globe, Play } from "lucide-react";
import { useTranslation } from "react-i18next";
import {
  getEnglishCatalog,
  updateCourseSettings,
  type EnglishCatalogResponse,
} from "@/lib/api/voice-sessions";
import { resolveUiLanguage } from "@/i18n/languages";
import { toast } from "sonner";

const GIG_BADGE_MAP: Record<string, string> = {
  driver: "🚕",
  delivery: "📦",
  telecaller: "📞",
  cook: "🍳",
  house_help: "🧹",
  plumber: "🔧",
  electrician: "💡",
  security_guard: "🛡️",
  salon: "✂️",
  technician: "🛠️",
  store_staff: "🛍️",
  caregiver: "🤝",
};

export const VoiceTracksView: React.FC = () => {
  const navigate = useNavigate();
  const { t, i18n } = useTranslation();
  const [catalog, setCatalog] = useState<EnglishCatalogResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const loadCatalog = async () => {
    try {
      const data = await getEnglishCatalog();
      setCatalog(data);
      if (data.activeCourse !== "gig") {
        updateCourseSettings({ activeCourse: "gig" }).catch(() => {});
      }
    } catch (err) {
      console.error("[VoiceTracksView] Catalog error:", err);
      toast.error(t("voiceTracks.loadError"));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCatalog();
  }, []);

  const handleSelectGigRole = async (roleKey: string) => {
    try {
      setSaving(true);
      await updateCourseSettings({ activeCourse: "gig", gigRole: roleKey });
      navigate(`/assessment/gig_role_${roleKey}`);
    } catch {
      navigate(`/assessment/gig_role_${roleKey}`);
    } finally {
      setSaving(false);
    }
  };

  if (loading || !catalog) {
    return (
      <DashboardLayout title={t("nav.speakAndPractise")}>
        <div className="flex flex-col items-center justify-center min-h-[60vh] space-y-3">
          <Loader2 className="w-8 h-8 animate-spin text-[#38B6FF]" />
          <p className="text-sm font-semibold text-slate-500">{t("voiceTracks.loading")}</p>
        </div>
      </DashboardLayout>
    );
  }

  const activeUiLang = resolveUiLanguage(i18n.language);
  const supportLang =
    catalog.secondLanguage && !/^none|english$/i.test(catalog.secondLanguage)
      ? resolveUiLanguage(catalog.secondLanguage).nativeLabel
      : activeUiLang.code !== "en"
      ? activeUiLang.nativeLabel
      : null;

  const gigData = catalog.gig;
  const nextRoleName = t(`curriculum.roles.${gigData.nextPlan.role}`, {
    defaultValue: gigData.nextPlan.roleName,
  });
  const nextSituationTitle = gigData.nextPlan.situation?.key
    ? t(`curriculum.situations.${gigData.nextPlan.role}_${gigData.nextPlan.situation.key}`, {
        defaultValue: gigData.nextPlan.situation.title,
      })
    : t("voiceTracks.everydayWorkSentences");

  return (
    <DashboardLayout title={t("nav.speakAndPractise")}>
      <div className="max-w-4xl mx-auto space-y-6 pb-20 text-[#0B0F19] font-['Plus_Jakarta_Sans','Inter','Noto_Sans_Devanagari',system-ui,sans-serif]">
        <div className="pt-1 flex flex-wrap items-center justify-between gap-3">
          <div>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#EBF7FF] text-[#0369A1] border border-[#BAE6FD] text-[10px] font-extrabold tracking-wider uppercase mb-2">
              <Radio className="w-3 h-3 animate-pulse text-[#38B6FF]" /> {t("voiceTracks.badge")}
            </span>
            <h1 className="text-2xl sm:text-4xl font-black text-[#0B0F19] tracking-tight">
              {t("voiceTracks.heading")}
            </h1>
            <p className="text-xs sm:text-sm text-slate-600 font-medium mt-1">
              {t("voiceTracks.subtitle", {
                jobs: gigData.stats.jobs,
                words: gigData.stats.coreWords,
                sentences: gigData.stats.jobSentences,
                lang: supportLang || t("voiceTracks.simpleEnglish"),
              })}
            </p>
          </div>

          {supportLang && (
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white border border-slate-200 text-xs font-extrabold text-[#0284C7] shadow-xs">
              <Globe className="w-3.5 h-3.5 text-[#38B6FF]" />
              <span>
                {t("common.supportLabel")}: {supportLang}
              </span>
            </div>
          )}
        </div>

        {/* Next Lesson Hero */}
        <div className="bg-white border border-slate-200 rounded-3xl p-5 sm:p-7 space-y-5 shadow-md shadow-[#38B6FF]/10">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-[11px] font-extrabold uppercase tracking-wider px-3 py-1 rounded-full bg-[#EBF7FF] text-[#0369A1] border border-[#BAE6FD]">
                  {GIG_BADGE_MAP[gigData.nextPlan.role] || "💼"} {nextRoleName}
                </span>
                <span className="text-xs font-semibold text-slate-500">
                  {t("voiceTracks.masteredMeta", { count: gigData.progress.mastered.length })}
                </span>
              </div>
              <h2 className="text-xl sm:text-2xl font-black text-[#0B0F19]">
                {t("voiceTracks.nextLesson", { title: nextSituationTitle })}
              </h2>
              <p className="text-xs sm:text-sm text-slate-600">
                {t("voiceTracks.practiseIn", { lang: supportLang || t("voiceTracks.simpleEnglish") })}{" "}
                <span lang="en" dir="ltr" className="font-bold text-[#0B0F19]">
                  {gigData.nextPlan.newSentences
                    .slice(0, 2)
                    .map((s) => `"${s}"`)
                    .join(" · ")}
                </span>
              </p>
            </div>

            <button
              type="button"
              onClick={() => navigate(`/assessment/gig_role_${gigData.nextPlan.role}/auto`)}
              className="px-6 h-12 rounded-2xl bg-[#38B6FF] hover:bg-[#1CA7FA] text-white font-extrabold text-xs sm:text-sm flex items-center justify-center gap-2 shrink-0 shadow-md shadow-[#38B6FF]/25 transition cursor-pointer"
            >
              <Mic className="w-4 h-4" /> {t("voiceTracks.startLesson")} <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          {(gigData.progress.sentenceForToday || gigData.progress.soundsToPractise.length > 0) && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-4 border-t border-slate-100">
              {gigData.progress.sentenceForToday && (
                <div className="p-4 rounded-2xl bg-[#EBF7FF] border border-[#BAE6FD] space-y-1">
                  <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#0284C7] flex items-center gap-1.5">
                    <Volume2 className="w-3.5 h-3.5" /> {t("voiceTracks.sentenceToday")}
                  </span>
                  <p lang="en" dir="ltr" className="text-sm font-extrabold text-[#0B0F19]">
                    "{gigData.progress.sentenceForToday}"
                  </p>
                </div>
              )}

              {gigData.progress.soundsToPractise.length > 0 && (
                <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 space-y-1.5">
                  <span className="text-[10px] font-extrabold uppercase tracking-wider text-amber-800">
                    {t("voiceTracks.soundsToPractise")}
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {gigData.progress.soundsToPractise.map((s) => (
                      <span
                        key={s}
                        lang="en"
                        dir="ltr"
                        className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-white text-amber-900 border border-amber-200"
                      >
                        {s}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* 12 Job Roles Grid */}
        <div className="space-y-3">
          <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-500 px-1">
            {t("voiceTracks.chooseRoleHeading", { count: gigData.roles.length })}
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
            {gigData.roles.map((role) => {
              const isCurrent = gigData.progress.role === role.key;
              const translatedRoleName = t(`curriculum.roles.${role.key}`, {
                defaultValue: role.name,
              });
              return (
                <div
                  key={role.key}
                  onClick={() => !saving && handleSelectGigRole(role.key)}
                  className={`p-5 rounded-2xl border transition-all cursor-pointer flex flex-col justify-between group bg-white shadow-xs hover:shadow-md ${
                    isCurrent
                      ? "border-[#38B6FF] ring-2 ring-[#38B6FF]/20"
                      : "border-slate-200 hover:border-[#38B6FF]"
                  }`}
                >
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between">
                      <span className="text-2xl">{GIG_BADGE_MAP[role.key] || "💼"}</span>
                      <span
                        className={`text-[10px] font-extrabold uppercase px-2.5 py-0.5 rounded-full border ${
                          isCurrent
                            ? "bg-[#EBF7FF] text-[#0284C7] border-[#BAE6FD]"
                            : "bg-slate-50 text-slate-600 border-slate-200"
                        }`}
                      >
                        {isCurrent
                          ? t("voiceTracks.selected")
                          : t("voiceTracks.momentsCount", { count: role.situations.length })}
                      </span>
                    </div>
                    <div>
                      <h4 className="text-base font-black text-[#0B0F19] group-hover:text-[#0284C7] transition-colors">
                        {translatedRoleName}
                      </h4>
                      <p className="text-xs text-slate-500 mt-1 line-clamp-2">
                        {t("voiceTracks.wordsPrefix")}{" "}
                        <span lang="en" dir="ltr" className="font-semibold text-slate-700">
                          {role.wordsSample.slice(0, 4).join(", ")}
                        </span>
                      </p>
                    </div>
                  </div>

                  <div className="pt-4">
                    <div
                      className={`w-full h-9 rounded-full font-extrabold text-xs flex items-center justify-center gap-1.5 transition ${
                        isCurrent
                          ? "bg-[#38B6FF] text-white"
                          : "bg-[#FFFEFA] border border-slate-200 text-[#0B0F19] group-hover:bg-[#0B0F19] group-hover:text-white group-hover:border-[#0B0F19]"
                      }`}
                    >
                      <Play className="w-3 h-3 fill-current" /> {t("voiceTracks.openMoments")}
                    </div>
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

export default VoiceTracksView;
