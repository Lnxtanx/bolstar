import React, { useEffect, useState } from "react";
import { useParams, useSearchParams, useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { DashboardLayout } from "@/layouts/DashboardLayout";
import { fetchSubjectChapters } from "@/lib/api/modules";
import { BookOpen, Clock, ChevronRight, Loader2, Play, ArrowLeft } from "lucide-react";

interface ScenarioGoal {
  id: number;
  title: string;
  description: string;
}

interface Scenario {
  id: string;
  title: string;
  description: string;
  category: string;
  difficulty: string;
  estimatedMinutes: number;
  keyVocabulary: string[];
  systemPromptGoal?: string;
  goals?: ScenarioGoal[];
  is_completed?: boolean;
  completion_percent?: number;
}

interface Chapter {
  id: number;
  title: string;
  description: string;
  badgeLevel: string;
  scenarios: Scenario[];
}

interface SubjectData {
  id: number;
  code: string;
  title: string;
  description: string;
  category: string;
}

export const SubjectChapters: React.FC = () => {
  const { t } = useTranslation();
  const { subjectId: routeSubjectId } = useParams<{ subjectId: string }>();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const targetSubjectId = routeSubjectId || searchParams.get("subjectId") || "mod-business";

  const [loading, setLoading] = useState(true);
  const [subject, setSubject] = useState<SubjectData | null>(null);
  const [chapters, setChapters] = useState<Chapter[]>([]);

  useEffect(() => {
    let isMounted = true;
    setLoading(true);

    fetchSubjectChapters(targetSubjectId).then((res) => {
      if (!isMounted) return;
      if (res && res.subject) {
        setSubject(res.subject);
        setChapters(res.chapters || []);
      }
      setLoading(false);
    });

    return () => {
      isMounted = false;
    };
  }, [targetSubjectId]);

  if (loading) {
    return (
      <DashboardLayout title={t("common.loading")}>
        <div className="flex flex-col items-center justify-center min-h-[60vh] space-y-3">
          <Loader2 className="w-8 h-8 animate-spin text-[#38B6FF]" />
          <p className="text-sm font-semibold text-slate-500">{t("workChats.loading")}</p>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout title={subject?.title || t("workChats.heading")}>
      <div className="max-w-3xl mx-auto space-y-6 pb-24 text-[#0B0F19] font-['Plus_Jakarta_Sans','Inter',system-ui,sans-serif]">
        <div>
          <button
            onClick={() => navigate("/modules")}
            className="inline-flex items-center gap-2 text-xs font-bold text-slate-600 hover:text-[#0284C7] transition cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" /> {t("workChats.allChats")}
          </button>
        </div>

        <div className="bg-white border border-slate-200 rounded-3xl p-6 sm:p-7 shadow-xs space-y-3">
          <div className="flex items-center gap-3">
            <span className="text-[10px] font-extrabold uppercase tracking-widest text-[#0369A1] bg-[#EBF7FF] border border-[#BAE6FD] px-3 py-1 rounded-full">
              {subject?.category || "BOLSTAR WORK ENGLISH"}
            </span>
            <span className="text-xs text-slate-500 font-semibold">
              {chapters.length} Chapters • {chapters.reduce((acc, c) => acc + (c.scenarios?.length || 0), 0)} Scenarios
            </span>
          </div>

          <h2 className="text-2xl sm:text-3xl font-black text-[#0B0F19] tracking-tight leading-tight">
            {subject?.title || "English Learning Track"}
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 font-normal max-w-2xl leading-relaxed">
            {subject?.description || t("workChats.subtitle")}
          </p>
        </div>

        <div className="space-y-4">
          <div className="flex items-center gap-2 text-xs font-black uppercase tracking-wider text-slate-500 px-1">
            <span className="text-sm">📖</span>
            <span>{t("workChats.heading")}</span>
          </div>

          {chapters.length === 0 ? (
            <div className="bg-white border border-slate-200 rounded-2xl p-8 text-center">
              <p className="text-slate-600 font-medium">No chapters found for this track.</p>
            </div>
          ) : (
            <div className="space-y-5">
              {chapters.map((chap, idx) => (
                <div key={chap.id} className="bg-white border border-slate-200 rounded-3xl p-6 shadow-xs space-y-5">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-4">
                    <div>
                      <div className="flex items-center gap-2.5 mb-1">
                        <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                          Chapter {idx + 1}
                        </span>
                        <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-extrabold uppercase bg-[#EBF7FF] text-[#0369A1] border border-[#BAE6FD]">
                          {chap.badgeLevel || "Intermediate"}
                        </span>
                      </div>
                      <h4 className="text-lg font-extrabold text-[#0B0F19]">{chap.title}</h4>
                      {chap.description && (
                        <p className="text-xs text-slate-600 mt-1 max-w-2xl">{chap.description}</p>
                      )}
                    </div>
                    <span className="text-xs font-semibold text-slate-500 shrink-0">
                      {chap.scenarios.length} Scenarios
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {chap.scenarios.map((sc) => (
                      <div
                        key={sc.id}
                        onClick={() => navigate(`/tutor-chat?scenario=${sc.id}`)}
                        className="p-5 rounded-2xl bg-[#FFFEFA] border border-slate-200 hover:border-[#38B6FF] transition-all cursor-pointer flex flex-col justify-between group shadow-2xs"
                      >
                        <div className="space-y-3">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                              <span className="text-[10px] font-extrabold uppercase tracking-widest text-[#0369A1] bg-[#EBF7FF] px-2 py-0.5 rounded border border-[#BAE6FD]">
                                {sc.difficulty || "Intermediate"}
                              </span>
                              {sc.is_completed && (
                                <span className="text-[10px] font-extrabold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                                  Completed ✓
                                </span>
                              )}
                            </div>
                            <span className="text-[11px] text-slate-500 font-semibold flex items-center gap-1">
                              <Clock className="w-3 h-3" /> {sc.estimatedMinutes || 10} mins
                            </span>
                          </div>

                          <h5 className="text-base font-extrabold text-[#0B0F19] group-hover:text-[#0284C7] transition-colors">
                            {sc.title}
                          </h5>

                          <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">
                            {sc.description}
                          </p>

                          {sc.keyVocabulary && sc.keyVocabulary.length > 0 && (
                            <div className="flex flex-wrap gap-1.5 pt-1">
                              {sc.keyVocabulary.map((word) => (
                                <span
                                  key={word}
                                  className="text-[10px] bg-white text-slate-600 px-2 py-0.5 rounded border border-slate-200 font-semibold"
                                >
                                  {word}
                                </span>
                              ))}
                            </div>
                          )}
                        </div>

                        <div className="pt-4">
                          <button className="w-full py-2.5 px-4 rounded-full text-xs font-extrabold flex items-center justify-center gap-2 shadow-xs transition-all bg-[#EBF7FF] group-hover:bg-[#38B6FF] text-[#0369A1] group-hover:text-white border border-[#BAE6FD] group-hover:border-[#38B6FF] cursor-pointer">
                            <Play className="w-3.5 h-3.5 fill-current" /> {sc.is_completed ? t("workChats.practiceAgain") : t("workChats.practiseInChat")}
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
};

export default SubjectChapters;
