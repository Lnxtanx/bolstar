import React, { useState, useEffect } from 'react'
import { DashboardLayout } from '@/layouts/DashboardLayout'
import { useParams, useNavigate } from 'react-router-dom'
import {
  ArrowLeft,
  Clock,
  Mic,
  Play,
  Briefcase,
  MessageCircle,
  PenLine,
  Volume2,
  Sparkles,
  FileText,
  UploadCloud,
  Loader2,
} from 'lucide-react'
import { getTrack, ChapterDef } from '@/lib/course-catalog'
import { InterviewResumeModal } from './InterviewResumeModal'
import {
  getSavedResume,
  getEnglishCatalog,
  type SavedResumeProfile,
  type EnglishCatalogResponse,
} from '@/lib/api/voice-sessions'
import { useTranslation } from 'react-i18next'
import { resolveUiLanguage } from '@/i18n/languages'

const ICON_MAP: Record<string, React.FC<{ className?: string }>> = {
  Briefcase,
  MessageCircle,
  PenLine,
  Volume2,
  Sparkles,
}

export const TrackChapters: React.FC = () => {
  const { trackKey = '' } = useParams<{ trackKey: string }>()
  const navigate = useNavigate()
  const { t, i18n } = useTranslation()

  const isGigRole = trackKey.startsWith('gig_role_')
  const isGradTrack = trackKey.startsWith('grad_')
  const legacyTrack = !isGigRole && !isGradTrack ? getTrack(trackKey) : null

  const [catalog, setCatalog] = useState<EnglishCatalogResponse | null>(null)
  const [loading, setLoading] = useState(isGigRole || isGradTrack)
  const [resumeModalOpen, setResumeModalOpen] = useState(false)
  const [selectedChapterKey, setSelectedChapterKey] = useState<string>('auto')
  const [selectedChapterTitle, setSelectedChapterTitle] = useState<string>('')
  const [savedResume, setSavedResume] = useState<SavedResumeProfile | null>(null)

  useEffect(() => {
    if (isGigRole || isGradTrack) {
      getEnglishCatalog()
        .then((res) => setCatalog(res))
        .catch(() => {})
        .finally(() => setLoading(false))
    } else if (trackKey === 'interview_prep') {
      getSavedResume()
        .then((res) => setSavedResume(res))
        .catch(() => {})
    }
  }, [trackKey, resumeModalOpen])

  if (loading) {
    return (
      <DashboardLayout title={t('trackChapters.loadingTitle')}>
        <div className="flex flex-col items-center justify-center min-h-[60vh] space-y-3">
          <Loader2 className="w-8 h-8 animate-spin text-[#38B6FF]" />
          <p className="text-sm font-semibold text-slate-500">{t('trackChapters.loading')}</p>
        </div>
      </DashboardLayout>
    )
  }

  // ============================================================
  // View A: BolStar Gig Worker Role Moments (gig_role_<roleKey>)
  // ============================================================
  if (isGigRole && catalog) {
    const roleKey = trackKey.slice('gig_role_'.length)
    const role = catalog.gig.roles.find((r) => r.key === roleKey) || catalog.gig.roles[0]
    const translatedRoleName = t(`curriculum.roles.${role.key}`, { defaultValue: role?.name || '' })
    const langLabel =
      catalog.secondLanguage && !/^none|english$/i.test(catalog.secondLanguage)
        ? resolveUiLanguage(catalog.secondLanguage).nativeLabel
        : resolveUiLanguage(i18n.language).nativeLabel
    const moments = [
      { key: 'auto', title: t('trackChapters.nextRecommended'), sentencesCount: 3, preview: catalog.gig.nextPlan.newSentences },
      { key: 'first_words', title: t('trackChapters.firstWords'), sentencesCount: 6, preview: ['OK, sir.', 'Sorry, sir.'] },
      { key: 'everyday_replies', title: t('trackChapters.everydayReplies'), sentencesCount: 12, preview: ['Please speak slowly.', 'I will call you back.'] },
      ...(role?.situations || []).map((s) => ({
        ...s,
        title: t(`curriculum.situations.${role.key}_${s.key}`, { defaultValue: s.title }),
      })),
    ]

    return (
      <DashboardLayout title={translatedRoleName || t('nav.speakAndPractise')}>
        <div className="max-w-3xl mx-auto space-y-6 pb-24 text-[#0B0F19] font-['Plus_Jakarta_Sans','Inter','Noto_Sans_Devanagari',system-ui,sans-serif]">
          <button
            onClick={() => navigate('/assessment')}
            className="inline-flex items-center gap-2 text-xs font-bold text-slate-600 hover:text-[#0284C7] transition cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" /> {t('trackChapters.backToRoles')}
          </button>

          <div className="bg-white border border-slate-200 p-6 sm:p-7 rounded-3xl flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-sm">
            <div className="space-y-1.5">
              <span className="text-[10px] font-extrabold uppercase tracking-wider px-3 py-1 rounded-full bg-[#EBF7FF] text-[#0369A1] border border-[#BAE6FD]">
                {t('trackChapters.badge')}
              </span>
              <h1 className="text-2xl sm:text-3xl font-black text-[#0B0F19]">{translatedRoleName}</h1>
              <p className="text-xs sm:text-sm text-slate-600">
                {t('trackChapters.keyWords')}{' '}
                <span lang="en" dir="ltr" className="font-semibold text-[#0B0F19]">
                  {(role?.wordsSample || []).join(', ')}
                </span>{' '}
                · {t('trackChapters.explainedIn', { lang: langLabel })}
              </p>
            </div>
            <button
              onClick={() => navigate(`/assessment/gig_role_${role.key}/auto`)}
              className="px-6 h-11 rounded-full bg-[#38B6FF] hover:bg-[#1CA7FA] text-white font-extrabold text-xs flex items-center justify-center gap-2 shrink-0 shadow-md shadow-[#38B6FF]/25 cursor-pointer"
            >
              <Mic className="w-4 h-4" /> {t('trackChapters.startNext')}
            </button>
          </div>

          <div className="space-y-3">
            <div className="text-xs font-extrabold uppercase tracking-wider text-slate-500 px-1">
              {t('trackChapters.chooseMoment')}
            </div>
            {moments.map((m, idx) => {
              const roleCompletedMap = catalog.gig.completedMoments?.[trackKey] || {}
              const completion = roleCompletedMap[m.key]
              return (
                <div
                  key={m.key}
                  onClick={() => navigate(`/assessment/gig_role_${role.key}/${m.key}`)}
                  className={`group bg-white border rounded-2xl p-5 shadow-xs transition-all cursor-pointer flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
                    completion ? 'border-emerald-200 hover:border-[#38B6FF]' : 'border-slate-200 hover:border-[#38B6FF]'
                  }`}
                >
                  <div className="flex items-start gap-4">
                    <div
                      className={`w-9 h-9 rounded-xl font-black text-xs flex items-center justify-center shrink-0 border ${
                        completion
                          ? 'bg-emerald-50 border-emerald-200 text-emerald-700'
                          : 'bg-[#EBF7FF] border-[#BAE6FD] text-[#0284C7]'
                      }`}
                    >
                      {completion ? '✓' : idx === 0 ? '★' : idx}
                    </div>
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="text-base font-extrabold text-[#0B0F19] group-hover:text-[#0284C7] transition-colors">
                          {m.title}
                        </h3>
                        {completion && (
                          <span className="text-[10px] font-extrabold uppercase tracking-wider px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                            Completed{completion.count > 1 ? ` · ${completion.count}x` : ''}
                          </span>
                        )}
                      </div>
                      <p lang="en" dir="ltr" className="text-xs text-slate-500 mt-1">
                        {m.preview?.slice(0, 2).map((p) => `"${p}"`).join(' · ')}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    {completion?.lastSessionId && (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation()
                          navigate(`/assessment/gig_role_${role.key}/${m.key}/result/${completion.lastSessionId}`)
                        }}
                        className="px-4 h-9 rounded-full bg-[#EBF7FF] hover:bg-[#dff2ff] border border-[#BAE6FD] text-[#0369A1] font-bold text-xs flex items-center justify-center shrink-0 transition cursor-pointer"
                      >
                        Last Report
                      </button>
                    )}
                    <button className="px-5 h-9 rounded-full bg-[#0B0F19] group-hover:bg-[#38B6FF] text-white font-bold text-xs flex items-center justify-center gap-1.5 shrink-0 transition cursor-pointer">
                      <Play className="w-3.5 h-3.5 fill-current" /> {completion ? 'Practice Again' : t('trackChapters.practiceBtn')}
                    </button>
                  </div>
                </div>
              )
            })}
          </div>

          {(catalog.gig.recentSessions || []).filter((s) => s.trackKey === trackKey).length > 0 && (
            <div className="space-y-3 pt-2">
              <div className="text-xs font-extrabold uppercase tracking-wider text-slate-500 px-1">
                Recent Completed Sessions & Recordings
              </div>
              <div className="space-y-2.5">
                {(catalog.gig.recentSessions || [])
                  .filter((s) => s.trackKey === trackKey)
                  .slice(0, 5)
                  .map((s) => (
                    <div
                      key={s.id}
                      onClick={() => navigate(`/assessment/${s.trackKey}/${s.chapterKey}/result/${s.id}`)}
                      className="bg-white border border-slate-200 hover:border-[#38B6FF] rounded-2xl p-4 shadow-xs transition cursor-pointer flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                    >
                      <div className="min-w-0 space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-xs font-extrabold text-[#0B0F19]">
                            Session #{s.id}
                          </span>
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                            Completed · {Math.max(1, Math.round((s.durationSeconds || 0) / 60))}m
                          </span>
                          {s.hasAudio && (
                            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#EBF7FF] text-[#0369A1] border border-[#BAE6FD]">
                              🎙 Audio
                            </span>
                          )}
                        </div>
                        {s.summaryText && (
                          <p className="text-xs text-slate-600 line-clamp-1">{s.summaryText}</p>
                        )}
                      </div>
                      <button
                        type="button"
                        className="px-4 h-8 rounded-full bg-[#EBF7FF] hover:bg-[#38B6FF] text-[#0369A1] hover:text-white border border-[#BAE6FD] font-bold text-xs shrink-0 transition cursor-pointer"
                      >
                        View Report →
                      </button>
                    </div>
                  ))}
              </div>
            </div>
          )}
        </div>
      </DashboardLayout>
    )
  }

  // ============================================================
  // View B: Graduate Track Units (grad_<trackKey>)
  // ============================================================
  if (isGradTrack && catalog) {
    const gradTrack = trackKey.slice('grad_'.length)
    const trackMeta =
      catalog.graduate.catalog.tracks.find((t) => t.key === gradTrack) ||
      catalog.graduate.catalog.tracks[0]
    const level = catalog.graduate.progress.level
    const cvTarget = catalog.graduate.cvProfile.target

    let units: Array<{ key: string; title: string; subtitle?: string }> = []
    if (gradTrack === 'interview') {
      units = catalog.graduate.catalog.unitsByTrack.interview
        .filter((q) => q.levels.includes(level))
        .map((q) => ({ key: q.key, title: q.title, subtitle: `${q.kind} question · ${level}` }))
    } else if (gradTrack === 'workplace' || gradTrack === 'meetings') {
      units = (catalog.graduate.catalog.unitsByTrack[gradTrack]?.[level] || []).map((u) => ({
        key: u.key,
        title: u.title,
        subtitle: `${level} · 8-min roleplay`,
      }))
    } else if (gradTrack === 'presentations') {
      const presLvl = level === 'basic' ? 'intermediate' : level
      units = (catalog.graduate.catalog.unitsByTrack.presentations?.[presLvl] || []).map((u) => ({
        key: u.key,
        title: u.title,
        subtitle: u.technique,
      }))
    } else if (gradTrack === 'roles') {
      const sectorObj = catalog.graduate.catalog.sectors.find((s) => s.key === cvTarget.sector)
      const roleObj = sectorObj?.roles.find((r) => r.key === cvTarget.role)
      units = (roleObj?.situations || []).map((s) => ({
        key: s.key,
        title: s.title,
        subtitle: `${roleObj?.name} (${s.level})`,
      }))
    }

    return (
      <DashboardLayout title={trackMeta.name}>
        <div className="max-w-3xl mx-auto space-y-6 pb-24 text-slate-100 font-['Plus_Jakarta_Sans','Inter',system-ui,sans-serif]">
          <button
            onClick={() => navigate('/assessment')}
            className="inline-flex items-center gap-2 text-xs font-bold text-[#8ea096] hover:text-[#34d399] transition cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" /> Back to Courses
          </button>

          <div className="bg-[#14201a] border border-[#234332] p-6 sm:p-7 rounded-3xl flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1.5">
              <span className="text-[10px] font-extrabold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-[#182c22] text-[#34d399] border border-[#234332]">
                Graduate · {level.toUpperCase()} · ~8 Min
              </span>
              <h1 className="text-2xl sm:text-3xl font-black text-white">{trackMeta.name}</h1>
              <p className="text-xs sm:text-sm text-[#8ea096]">{trackMeta.subtitle}</p>
            </div>

            <div className="flex flex-col sm:items-end gap-2">
              <button
                onClick={() => navigate(`/assessment/grad_${gradTrack}/auto`)}
                className="px-6 h-11 rounded-full bg-[#34d399] hover:bg-[#2ecc8f] text-[#063321] font-extrabold text-xs flex items-center justify-center gap-2 shrink-0 cursor-pointer"
              >
                <Mic className="w-4 h-4" /> Start Recommended Unit
              </button>
              <button
                onClick={() => {
                  setSelectedChapterKey('auto')
                  setSelectedChapterTitle(trackMeta.name)
                  setResumeModalOpen(true)
                }}
                className="text-xs font-bold text-[#34d399] hover:underline cursor-pointer"
              >
                Update CV / Resume
              </button>
            </div>
          </div>

          <div className="space-y-3">
            <div className="text-xs font-black uppercase tracking-wider text-[#7f978a] px-1">
              {units.length} Available Units at {level} Level
            </div>
            {units.map((u, idx) => (
              <div
                key={u.key}
                onClick={() => navigate(`/assessment/grad_${gradTrack}/${u.key}`)}
                className="group bg-[#14201a] border border-[#1e2f25] hover:border-[#34d399]/60 rounded-2xl p-5 shadow-sm transition-all cursor-pointer flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="flex items-start gap-4">
                  <div className="w-9 h-9 rounded-xl bg-[#182c22] border border-[#234332] text-[#34d399] font-black text-xs flex items-center justify-center shrink-0">
                    {idx + 1}
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-white group-hover:text-[#34d399] transition-colors">
                      {u.title}
                    </h3>
                    {u.subtitle && <p className="text-xs text-[#8ea096] mt-1">{u.subtitle}</p>}
                  </div>
                </div>
                <button className="px-5 h-9 rounded-full bg-white text-emerald-950 font-bold text-xs flex items-center justify-center gap-1.5 shrink-0 cursor-pointer">
                  <Play className="w-3.5 h-3.5 fill-current" /> Start (~8m)
                </button>
              </div>
            ))}
          </div>

          <InterviewResumeModal
            isOpen={resumeModalOpen}
            onClose={() => setResumeModalOpen(false)}
            onProceed={() => {
              setResumeModalOpen(false)
              navigate(`/assessment/grad_${gradTrack}/${selectedChapterKey || 'auto'}`)
            }}
            chapterTitle={selectedChapterTitle}
          />
        </div>
      </DashboardLayout>
    )
  }

  // ============================================================
  // View C: Legacy Fallback (preserves old bookmarked URLs)
  // ============================================================
  if (!legacyTrack) {
    return (
      <DashboardLayout title={t('trackChapters.notFoundTitle')}>
        <div className="text-center py-20 space-y-4">
          <p className="text-slate-600 font-semibold">{t('trackChapters.notFoundDesc')}</p>
          <button
            onClick={() => navigate('/assessment')}
            className="px-6 py-2.5 bg-[#38B6FF] text-white font-extrabold rounded-full text-sm cursor-pointer"
          >
            {t('trackChapters.goToRoles')}
          </button>
        </div>
      </DashboardLayout>
    )
  }

  const IconComponent = ICON_MAP[legacyTrack.icon] || Mic

  return (
    <DashboardLayout title={legacyTrack.name}>
      <div className="max-w-3xl mx-auto space-y-6 pb-24 text-slate-100 font-['Plus_Jakarta_Sans','Inter',system-ui,sans-serif]">
        <button
          onClick={() => navigate('/assessment')}
          className="inline-flex items-center gap-2 text-xs font-bold text-[#8ea096] hover:text-[#34d399] transition cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" /> Back to Courses
        </button>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-[#14201a] border border-[#1e2f25] p-6 sm:p-7 rounded-3xl shadow-sm">
          <div className="flex items-start gap-4">
            <div
              className="w-12 h-12 rounded-2xl flex items-center justify-center text-white shrink-0 shadow-sm"
              style={{ backgroundColor: legacyTrack.color }}
            >
              <IconComponent className="w-6 h-6" />
            </div>
            <div className="space-y-1">
              <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight">{legacyTrack.name}</h1>
              <p className="text-xs sm:text-sm text-[#8ea096] max-w-xl">{legacyTrack.subtitle}</p>
              {legacyTrack.key === 'interview_prep' && (
                <div className="pt-2">
                  <button
                    onClick={() => {
                      setSelectedChapterKey(legacyTrack.chapters[0].key)
                      setSelectedChapterTitle(legacyTrack.chapters[0].title)
                      setResumeModalOpen(true)
                    }}
                    className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#182c22] hover:bg-[#223d2f] text-xs font-bold text-[#34d399] border border-[#234332] transition cursor-pointer"
                  >
                    {savedResume ? (
                      <>
                        <FileText className="w-3.5 h-3.5" />
                        <span>CV Active: <strong className="text-white">{savedResume.targetRole || savedResume.fileName}</strong> • Manage</span>
                      </>
                    ) : (
                      <>
                        <UploadCloud className="w-3.5 h-3.5" />
                        <span>Upload CV / Resume</span>
                      </>
                    )}
                  </button>
                </div>
              )}
            </div>
          </div>
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#16241c] text-[#7d9387] border border-[#22362a] text-xs font-bold uppercase tracking-wider shrink-0">
            {legacyTrack.chapters.length} Sessions
          </span>
        </div>

        <div className="space-y-3">
          {legacyTrack.chapters.map((chapter: ChapterDef, index: number) => (
            <div
              key={chapter.key}
              onClick={() => {
                if (legacyTrack.key === 'interview_prep') {
                  setSelectedChapterKey(chapter.key)
                  setSelectedChapterTitle(chapter.title)
                  setResumeModalOpen(true)
                } else {
                  navigate(`/assessment/${legacyTrack.key}/${chapter.key}`)
                }
              }}
              className="group bg-[#14201a] border border-[#1e2f25] hover:border-[#2b4234] rounded-2xl p-5 shadow-sm transition-all cursor-pointer flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            >
              <div className="flex items-start gap-4">
                <div className="w-10 h-10 rounded-xl bg-[#182c22] border border-[#234332] text-[#34d399] font-black text-sm flex items-center justify-center shrink-0">
                  {index + 1}
                </div>
                <div className="space-y-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h3 className="text-base font-bold text-white group-hover:text-[#34d399] transition-colors">
                      {chapter.title}
                    </h3>
                    <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-md bg-[#16241c] text-[#7d9387] border border-[#22362a]">
                      {chapter.level}
                    </span>
                    <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#8ea096]">
                      <Clock className="w-3 h-3" /> ~{chapter.estimatedMinutes} mins
                    </span>
                  </div>
                </div>
              </div>
              <button className="px-5 h-10 rounded-full bg-white text-emerald-950 font-bold text-xs flex items-center justify-center gap-2 shrink-0 cursor-pointer">
                <Play className="w-3.5 h-3.5 fill-current" /> Start Practice
              </button>
            </div>
          ))}
        </div>

        <InterviewResumeModal
          isOpen={resumeModalOpen}
          onClose={() => setResumeModalOpen(false)}
          onProceed={() => {
            setResumeModalOpen(false)
            navigate(`/assessment/${legacyTrack.key}/${selectedChapterKey}`)
          }}
          chapterTitle={selectedChapterTitle}
        />
      </div>
    </DashboardLayout>
  )
}

export default TrackChapters
