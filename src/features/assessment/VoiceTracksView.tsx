import React, { useEffect, useState } from "react";
import { DashboardLayout } from "@/layouts/DashboardLayout";
import { useNavigate } from "react-router-dom";
import {
  Mic,
  Radio,
  ArrowRight,
  Loader2,
  Volume2,
  Globe,
  Play,
} from "lucide-react";
import {
  getEnglishCatalog,
  updateCourseSettings,
  type EnglishCatalogResponse,
} from "@/lib/api/voice-sessions";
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
      toast.error("Could not load BolStar lessons");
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
      <DashboardLayout title="Speak & Practise">
        <div className="flex flex-col items-center justify-center min-h-[60vh] space-y-3">
          <Loader2 className="w-8 h-8 animate-spin text-[#38B6FF]" />
          <p className="text-sm font-semibold text-slate-500">Loading your BolStar work lessons...</p>
        </div>
      </DashboardLayout>
    );
  }

  const supportLang =
    catalog.secondLanguage && !/^none|english$/i.test(catalog.secondLanguage)
      ? catalog.secondLanguage
      : null;
  const gigData = catalog.gig;

  return (
    <DashboardLayout title="Speak & Practise">
      <div className="max-w-4xl mx-auto space-y-6 pb-20 text-[#0B0F19] font-['Plus_Jakarta_Sans','Inter',system-ui,sans-serif]">
        {/* Header */}
        <div className="pt-1 flex flex-wrap items-center justify-between gap-3">
          <div>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#EBF7FF] text-[#0369A1] border border-[#BAE6FD] text-[10px] font-extrabold tracking-wider uppercase mb-2">
              <Radio className="w-3 h-3 animate-pulse text-[#38B6FF]" /> BOLSTAR LIVE VOICE COACH
            </span>
            <h1 className="text-2xl sm:text-4xl font-black text-[#0B0F19] tracking-tight">
              Speak English at Work
            </h1>
            <p className="text-xs sm:text-sm text-slate-600 font-medium mt-1">
              {gigData.stats.jobs} job roles, {gigData.stats.coreWords} core words &amp;{" "}
              {gigData.stats.jobSentences} daily work sentences — explained in{" "}
              {supportLang || "simple English"} (6-min lessons).
            </p>
          </div>

          {supportLang && (
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white border border-slate-200 text-xs font-extrabold text-[#0284C7] shadow-xs">
              <Globe className="w-3.5 h-3.5 text-[#38B6FF]" />
              <span>Support: {supportLang}</span>
            </div>
          )}
        </div>

        {/* Next Lesson Hero */}
        <div className="bg-white border border-slate-200 rounded-3xl p-5 sm:p-7 space-y-5 shadow-md shadow-[#38B6FF]/10">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-[11px] font-extrabold uppercase tracking-wider px-3 py-1 rounded-full bg-[#EBF7FF] text-[#0369A1] border border-[#BAE6FD]">
                  {GIG_BADGE_MAP[gigData.nextPlan.role] || "💼"} {gigData.nextPlan.roleName}
                </span>
                <span className="text-xs font-semibold text-slate-500">
                  {gigData.progress.mastered.length} items mastered · ~6 min
                </span>
              </div>
              <h2 className="text-xl sm:text-2xl font-black text-[#0B0F19]">
                Next Lesson: {gigData.nextPlan.situation?.title || "Everyday Work Sentences"}
              </h2>
              <p className="text-xs sm:text-sm text-slate-600">
                Practise in {supportLang || "simple English"}:{" "}
                <span className="font-semibold text-[#0B0F19]">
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
              <Mic className="w-4 h-4" /> Start 6-Min Lesson <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          {(gigData.progress.sentenceForToday || gigData.progress.soundsToPractise.length > 0) && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-4 border-t border-slate-100">
              {gigData.progress.sentenceForToday && (
                <div className="p-4 rounded-2xl bg-[#EBF7FF] border border-[#BAE6FD] space-y-1">
                  <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#0284C7] flex items-center gap-1.5">
                    <Volume2 className="w-3.5 h-3.5" /> Sentence for Today
                  </span>
                  <p className="text-sm font-extrabold text-[#0B0F19]">
                    "{gigData.progress.sentenceForToday}"
                  </p>
                </div>
              )}

              {gigData.progress.soundsToPractise.length > 0 && (
                <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 space-y-1.5">
                  <span className="text-[10px] font-extrabold uppercase tracking-wider text-amber-800">
                    Sounds to Practise
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {gigData.progress.soundsToPractise.map((s) => (
                      <span
                        key={s}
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
            Choose Your Job Role ({gigData.roles.length} Work Tracks)
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
            {gigData.roles.map((role) => {
              const isCurrent = gigData.progress.role === role.key;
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
                        {isCurrent ? "Selected" : `${role.situations.length} Moments`}
                      </span>
                    </div>
                    <div>
                      <h4 className="text-base font-black text-[#0B0F19] group-hover:text-[#0284C7] transition-colors">
                        {role.name}
                      </h4>
                      <p className="text-xs text-slate-500 mt-1 line-clamp-2">
                        Words: {role.wordsSample.slice(0, 4).join(", ")}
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
                      <Play className="w-3 h-3 fill-current" /> Open Work Moments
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
