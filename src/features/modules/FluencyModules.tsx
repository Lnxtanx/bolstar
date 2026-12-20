import React, { useEffect, useState } from "react";
import { DashboardLayout } from "@/layouts/DashboardLayout";
import { useNavigate } from "react-router-dom";
import { ChevronRight, MessageCircle, Sparkles, Loader2, Globe } from "lucide-react";
import { useTranslation } from "react-i18next";
import { getEnglishCatalog, type EnglishCatalogResponse } from "@/lib/api/voice-sessions";
import { resolveUiLanguage } from "@/i18n/languages";

export const FluencyModules: React.FC = () => {
  const navigate = useNavigate();
  const { t, i18n } = useTranslation();
  const [catalog, setCatalog] = useState<EnglishCatalogResponse | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getEnglishCatalog()
      .then((res) => setCatalog(res))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <DashboardLayout title={t("nav.workChats")}>
        <div className="flex flex-col items-center justify-center min-h-[60vh] space-y-3">
          <Loader2 className="w-8 h-8 animate-spin text-[#38B6FF]" />
          <p className="text-sm font-semibold text-slate-500">{t("workChats.loading")}</p>
        </div>
      </DashboardLayout>
    );
  }

  const activeUiLang = resolveUiLanguage(i18n.language);
  const supportLang =
    catalog?.secondLanguage && !/^none|english$/i.test(catalog.secondLanguage)
      ? resolveUiLanguage(catalog.secondLanguage).nativeLabel
      : activeUiLang.code !== "en"
      ? activeUiLang.nativeLabel
      : null;

  return (
    <DashboardLayout title={t("nav.workChats")}>
      <div className="max-w-4xl mx-auto space-y-6 pb-20 text-[#0B0F19] font-['Plus_Jakarta_Sans','Inter','Noto_Sans_Devanagari',system-ui,sans-serif]">
        <div className="pt-1 flex flex-wrap items-end justify-between gap-3">
          <div className="space-y-1.5">
            <h1 className="text-2xl sm:text-4xl font-black text-[#0B0F19] tracking-tight">
              {t("workChats.heading")}
            </h1>
            <p className="text-xs sm:text-base text-slate-600 font-medium leading-relaxed">
              {t("workChats.subtitle")}
            </p>
          </div>

          {supportLang && (
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#EBF7FF] border border-[#BAE6FD] text-xs font-extrabold text-[#0369A1]">
              <Globe className="w-3.5 h-3.5 text-[#38B6FF]" />{" "}
              {t("workChats.explanationsIn", { lang: supportLang })}
            </span>
          )}
        </div>

        {/* Open AI Tutor Chat Banner */}
        <div className="bg-white border border-slate-200 p-5 sm:p-6 rounded-3xl shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <span className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-wider bg-[#EBF7FF] text-[#0369A1] border border-[#BAE6FD]">
              <Sparkles className="w-3 h-3 text-[#38B6FF]" /> {t("workChats.freeBadge")}
            </span>
            <h3 className="text-lg sm:text-xl font-black text-[#0B0F19]">
              {t("workChats.openChatTitle")}
            </h3>
            <p className="text-xs sm:text-sm text-slate-600 max-w-xl">
              {t("workChats.openChatDesc")}
            </p>
          </div>
          <button
            onClick={() => navigate("/tutor-chat")}
            className="px-6 py-3 bg-[#0B0F19] hover:bg-slate-800 text-white rounded-full text-xs sm:text-sm font-extrabold transition flex items-center justify-center gap-2 shrink-0 cursor-pointer shadow-sm"
          >
            <MessageCircle className="w-4 h-4" /> {t("workChats.startOpenChat")}{" "}
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        {/* Job Role Written Scenarios */}
        <div className="space-y-4">
          {(catalog?.gig?.roles || []).map((role) => {
            const roleName = t(`curriculum.roles.${role.key}`, { defaultValue: role.name });
            return (
              <div
                key={role.key}
                className="bg-white border border-slate-200 p-5 sm:p-6 rounded-3xl space-y-4 shadow-xs"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-3.5">
                  <div>
                    <h3 className="text-lg font-black text-[#0B0F19]">{roleName}</h3>
                    <p className="text-xs text-slate-500 mt-0.5">
                      {t("workChats.keyWords", { words: "" })}{" "}
                      <span lang="en" dir="ltr" className="font-semibold text-slate-700">
                        {role.wordsSample.join(", ")}
                      </span>
                    </p>
                  </div>
                  <span className="text-[11px] font-extrabold px-3 py-1 rounded-full bg-[#EBF7FF] text-[#0369A1] border border-[#BAE6FD] self-start">
                    {t("workChats.momentsCount", { count: role.situations.length })}
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {role.situations.slice(0, 4).map((sit) => {
                    const sitTitle = t(`curriculum.situations.${role.key}_${sit.key}`, {
                      defaultValue: sit.title,
                    });
                    return (
                      <div
                        key={sit.key}
                        className="p-4 rounded-2xl bg-[#FFFEFA] border border-slate-200 hover:border-[#38B6FF] transition flex flex-col justify-between gap-3"
                      >
                        <div>
                          <h4 className="text-sm font-extrabold text-[#0B0F19]">{sitTitle}</h4>
                          <p lang="en" dir="ltr" className="text-xs text-slate-500 mt-1 line-clamp-1">
                            {sit.preview.join(" · ")}
                          </p>
                        </div>
                        <button
                          onClick={() => navigate(`/tutor-chat?track=gig_role_${role.key}&chapter=${sit.key}`)}
                          className="w-full py-2.5 px-3 bg-[#EBF7FF] hover:bg-[#38B6FF] text-[#0369A1] hover:text-white border border-[#BAE6FD] hover:border-[#38B6FF] rounded-full text-xs font-extrabold flex items-center justify-center gap-1.5 transition cursor-pointer"
                        >
                          <MessageCircle className="w-3.5 h-3.5" /> {t("workChats.practiseInChat")}{" "}
                          <ChevronRight className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </DashboardLayout>
  );
};

export default FluencyModules;
