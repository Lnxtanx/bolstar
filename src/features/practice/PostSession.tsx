import React, { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { DashboardLayout } from '@/layouts/DashboardLayout'
import {
  Loader2,
  CheckCircle2,
  ArrowLeft,
  ChevronDown,
  ChevronUp,
  Sparkles,
  RotateCcw,
  ArrowRight,
  Volume2,
  Clock,
} from 'lucide-react'
import {
  getVoiceSessionResult,
  updateCourseSettings,
  type PostSessionResult,
  type VoiceSession,
} from '@/lib/api/voice-sessions'
import { getTrack } from '@/lib/course-catalog'
import { toast } from 'sonner'
import { useTranslation } from 'react-i18next'

export const PostSession: React.FC = () => {
  const { trackKey, chapterKey, sessionId } = useParams<{
    trackKey: string
    chapterKey: string
    sessionId: string
  }>()
  const navigate = useNavigate()
  const { t } = useTranslation()

  const track = getTrack(trackKey || '')
  const isGig = (trackKey || '').startsWith('gig')
  const isGrad = (trackKey || '').startsWith('grad')
  const backPath = isGig || isGrad ? `/assessment/${trackKey}` : `/assessment/${trackKey}`
  const backLabel = isGig
    ? t('postSession.workMoments')
    : isGrad
      ? trackKey?.replace('grad_', '').replace(/_/g, ' ') || t('postSession.workMoments')
      : track?.name || t('postSession.workMoments')

  const [data, setData] = useState<{ result: PostSessionResult; session: VoiceSession } | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [promoting, setPromoting] = useState(false)
  const [pollingAudio, setPollingAudio] = useState(false)

  // Collapsible tiers
  const [openSoundsOff, setOpenSoundsOff] = useState(false)
  const [openSmallThings, setOpenSmallThings] = useState(false)

  // Audio pronunciation preview via SpeechSynthesis
  const speakText = (text: string) => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel()
      const utterance = new SpeechSynthesisUtterance(text)
      utterance.rate = 0.88
      utterance.lang = 'en-US'
      window.speechSynthesis.speak(utterance)
    }
  }

  useEffect(() => {
    if (!sessionId) return

    let cancelled = false
    let pollTimer: ReturnType<typeof setTimeout> | null = null
    const sid = parseInt(sessionId, 10)

    const loadResult = async (attempt: number) => {
      try {
        const res = await getVoiceSessionResult(sid)
        if (cancelled) return
        setData(res)
        setLoading(false)

        if (!res.session?.audio_url && attempt < 5) {
          setPollingAudio(true)
          pollTimer = setTimeout(() => loadResult(attempt + 1), 2000)
        } else {
          setPollingAudio(false)
        }
      } catch (err: any) {
        if (cancelled) return
        console.error('[PostSession] Error fetching result:', err)
        setError(err.message || 'Failed to load session report')
        setLoading(false)
        setPollingAudio(false)
      }
    }

    loadResult(0)
    return () => {
      cancelled = true
      if (pollTimer) clearTimeout(pollTimer)
    }
  }, [sessionId])

  if (loading) {
    return (
      <DashboardLayout title={t('postSession.compilingTitle')} mainClassName="flex-1 p-6 sm:p-10 overflow-y-auto bg-[#FFFEFA]">
        <div className="flex flex-col items-center justify-center min-h-[60vh] space-y-4 font-['Plus_Jakarta_Sans','Inter','Noto_Sans_Devanagari',system-ui,sans-serif]">
          <Loader2 className="w-10 h-10 text-[#38B6FF] animate-spin" />
          <p className="text-base font-bold text-[#0B0F19]">{t('postSession.compiling')}</p>
        </div>
      </DashboardLayout>
    )
  }

  if (error || !data) {
    return (
      <DashboardLayout title={t('postSession.errorTitle')} mainClassName="flex-1 p-6 sm:p-10 overflow-y-auto bg-[#FFFEFA]">
        <div className="text-center py-20 space-y-4 font-['Plus_Jakarta_Sans','Inter','Noto_Sans_Devanagari',system-ui,sans-serif]">
          <p className="text-rose-600 font-semibold">{error || t('postSession.notAvailable')}</p>
          <button
            onClick={() => navigate('/dashboard')}
            className="px-6 py-2.5 bg-[#38B6FF] hover:bg-[#1CA7FA] text-white font-extrabold rounded-xl text-sm transition cursor-pointer"
          >
            {t('common.backToHome')}
          </button>
        </div>
      </DashboardLayout>
    )
  }

  const { result, session } = data
  const minutes = Math.max(1, Math.round((result.durationSeconds || session.duration_seconds || 0) / 60))
  const evalData = result.courseEvaluation || null

  const fixFirst = result.tiers?.fixFirst || []
  const soundsOff = result.tiers?.soundsOff || []
  const smallThings = result.tiers?.smallThings || []
  const totalErrors = result.tiers?.totalCount || (fixFirst.length + soundsOff.length + smallThings.length)

  const handlePromote = async () => {
    try {
      setPromoting(true)
      await updateCourseSettings({ promote: true })
      toast.success('Level unlocked! Moved up to the next level.')
      navigate('/assessment')
    } catch {
      toast.error('Could not promote level right now')
    } finally {
      setPromoting(false)
    }
  }

  return (
    <DashboardLayout title={t('postSession.summaryTitle')} mainClassName="flex-1 p-6 sm:p-10 overflow-y-auto bg-[#FFFEFA]">
      <div className="max-w-3xl mx-auto space-y-8 pb-16 font-['Plus_Jakarta_Sans','Inter','Noto_Sans_Devanagari',system-ui,sans-serif]">
        <button
          onClick={() => navigate(backPath)}
          className="inline-flex items-center gap-2 text-xs font-bold text-slate-600 hover:text-[#0284C7] transition cursor-pointer capitalize"
        >
          <ArrowLeft className="w-4 h-4" /> {t('postSession.backTo', { label: backLabel })}
        </button>

        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-sm space-y-6">
          <div className="flex items-center justify-between">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-extrabold">
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>{t('postSession.completedBadge')}</span>
            </div>

            <div className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-600">
              <Clock className="w-3.5 h-3.5 text-[#38B6FF]" />
              <span>{t('postSession.minsSpoken', { count: minutes })}</span>
            </div>
          </div>

          <div className="space-y-3">
            <h1 className="text-2xl sm:text-3xl font-black text-[#0B0F19] tracking-tight">
              {minutes === 1 ? t('postSession.spokeTodayOne') : t('postSession.spokeTodayMany', { count: minutes })}
            </h1>
            <p className="text-base text-slate-600 font-medium leading-relaxed">
              {result.summary || t('postSession.defaultSummary')}
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
            {result.learnerDidWell && (
              <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 space-y-1">
                <span className="text-[10px] font-extrabold uppercase tracking-wider text-emerald-700">
                  {t('postSession.didWellLabel')}
                </span>
                <p className="text-xs sm:text-sm font-semibold text-emerald-950">
                  {result.learnerDidWell}
                </p>
              </div>
            )}

            {result.oneThingToFix && (
              <div className="p-4 rounded-2xl bg-[#EBF7FF] border border-[#BAE6FD] space-y-1">
                <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#0284C7]">
                  {t('postSession.oneThingFixLabel')}
                </span>
                <p className="text-xs sm:text-sm font-semibold text-[#0B0F19]">
                  {result.oneThingToFix}
                </p>
              </div>
            )}
          </div>

          <div className="pt-3 border-t border-slate-100 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-extrabold text-[#0B0F19] flex items-center gap-2">
                <Volume2 className="w-4 h-4 text-[#38B6FF]" /> {t('postSession.recordingTitle')}
              </span>
              <span className="text-[11px] text-slate-500">{t('postSession.audioReplay')}</span>
            </div>
            {session?.audio_url ? (
              <audio
                controls
                src={session.audio_url}
                className="w-full h-10 rounded-xl outline-none"
              >
                {t('postSession.unsupportedAudio')}
              </audio>
            ) : pollingAudio ? (
              <div className="flex items-center gap-2 rounded-xl bg-[#EBF7FF] border border-[#BAE6FD] px-3.5 py-2.5 text-xs font-semibold text-[#0369A1]">
                <Loader2 className="w-3.5 h-3.5 animate-spin shrink-0" />
                <span>Preparing your voice recording...</span>
              </div>
            ) : (
              <p className="text-xs text-slate-500 italic">Voice recording unavailable for this session.</p>
            )}
          </div>
        </div>

        {evalData?.course === 'gig' && (
          <div className="bg-white rounded-3xl p-6 sm:p-7 border border-slate-200 space-y-5 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-[11px] font-extrabold uppercase tracking-wider px-3 py-1 rounded-full bg-[#EBF7FF] text-[#0369A1] border border-[#BAE6FD]">
                {t('postSession.gigProgressBadge')}
              </span>
              {typeof evalData.totalMasteredCount === 'number' && (
                <span className="text-xs font-bold text-slate-600">
                  {t('postSession.totalMastered', { count: evalData.totalMasteredCount })}
                </span>
              )}
            </div>

            {evalData.sentenceForToday && (
              <div className="p-4 rounded-2xl bg-[#EBF7FF] border border-[#BAE6FD] space-y-1">
                <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#0284C7]">
                  {t('postSession.sentenceTodayLabel')}
                </span>
                <p lang="en" dir="ltr" className="text-base font-black text-[#0B0F19]">"{evalData.sentenceForToday}"</p>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 space-y-2">
                <span className="text-[10px] font-extrabold uppercase tracking-wider text-emerald-700">
                  {t('postSession.saidClearly', { count: (evalData.mastered || []).length })}
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {(evalData.mastered || []).length > 0 ? (
                    (evalData.mastered || []).map((w) => (
                      <span key={w} lang="en" dir="ltr" className="text-xs font-bold px-2.5 py-1 rounded-lg bg-white text-emerald-900 border border-emerald-200">
                        {w}
                      </span>
                    ))
                  ) : (
                    <span className="text-xs text-slate-600">{t('postSession.completedWarmup')}</span>
                  )}
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 space-y-2">
                <span className="text-[10px] font-extrabold uppercase tracking-wider text-amber-800">
                  {t('postSession.practiseNextTime', { count: (evalData.toReview || []).length })}
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {(evalData.toReview || []).length > 0 ? (
                    (evalData.toReview || []).map((w) => (
                      <span key={w} lang="en" dir="ltr" className="text-xs font-bold px-2.5 py-1 rounded-lg bg-white text-amber-900 border border-amber-200">
                        {w}
                      </span>
                    ))
                  ) : (
                    <span className="text-xs text-slate-600">{t('postSession.zeroCarryover')}</span>
                  )}
                </div>
              </div>
            </div>

            {(() => {
              const attempts = evalData.attemptLog || session?.attempt_log || []
              if (!attempts.length && !(evalData.soundsToPractise || []).length) return null
              const clearCount = attempts.filter((a) => a.result === 'clear').length
              const okCount = attempts.filter((a) => a.result === 'understandable').length
              const retryCount = attempts.filter((a) => a.result === 'needs_practice').length
              return (
                <div className="pt-3 border-t border-slate-100 space-y-4">
                  {attempts.length > 0 && (
                    <div className="space-y-3">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="text-[11px] font-extrabold uppercase tracking-wider text-slate-600">
                          Live Speaking Attempts ({attempts.length})
                        </span>
                        <div className="flex items-center gap-2 text-[11px] font-bold">
                          <span className="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                            Clear: {clearCount}
                          </span>
                          {okCount > 0 && (
                            <span className="px-2 py-0.5 rounded-full bg-sky-50 text-sky-700 border border-sky-200">
                              OK: {okCount}
                            </span>
                          )}
                          {retryCount > 0 && (
                            <span className="px-2 py-0.5 rounded-full bg-amber-50 text-amber-800 border border-amber-200">
                              Retry: {retryCount}
                            </span>
                          )}
                        </div>
                      </div>
                      <div className="space-y-2">
                        {attempts.map((a, idx) => (
                          <div
                            key={`${a.item}-${idx}`}
                            className="flex flex-wrap items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl bg-[#FFFEFA] border border-slate-200 text-xs"
                          >
                            <div className="min-w-0">
                              <span lang="en" dir="ltr" className="font-extrabold text-[#0B0F19]">
                                "{a.item}"
                              </span>
                              {a.learner_said && a.learner_said !== a.item && (
                                <span lang="en" dir="ltr" className="text-slate-500 ml-2">
                                  Heard: "{a.learner_said}"
                                </span>
                              )}
                              {a.sound_note && (
                                <span className="block text-[11px] text-amber-700 mt-0.5">{a.sound_note}</span>
                              )}
                            </div>
                            <div className="flex items-center gap-2 shrink-0">
                              <span className="text-[10px] font-bold uppercase text-slate-400">{a.step || 'work'}</span>
                              <span className="text-[10px] font-bold text-slate-500">{a.tries || 1}x</span>
                              <span
                                className={`text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full border ${
                                  a.result === 'clear'
                                    ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                                    : a.result === 'understandable'
                                    ? 'bg-sky-50 text-sky-700 border-sky-200'
                                    : 'bg-amber-50 text-amber-800 border-amber-200'
                                }`}
                              >
                                {a.result === 'clear'
                                  ? 'Clear'
                                  : a.result === 'understandable'
                                  ? 'OK'
                                  : 'Needs Practice'}
                              </span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {(evalData.soundsToPractise || []).length > 0 && (
                    <div className="space-y-2">
                      <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-500 block">
                        Sounds to Practise
                      </span>
                      <div className="flex flex-wrap gap-1.5">
                        {(evalData.soundsToPractise || []).map((s) => (
                          <span
                            key={s}
                            lang="en"
                            dir="ltr"
                            className="text-xs font-bold px-2.5 py-1 rounded-lg bg-[#EBF7FF] text-[#0369A1] border border-[#BAE6FD]"
                          >
                            {s}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )
            })()}
          </div>
        )}

        {evalData?.course === 'graduate' && (
          <div className="bg-[#14201a] rounded-3xl p-6 sm:p-7 border border-[#234332] space-y-5 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-[11px] font-extrabold uppercase tracking-wider px-3 py-1 rounded-full bg-[#182c22] text-[#34d399] border border-[#234332]">
                🎓 Graduate Evaluation · {(evalData.level || 'basic').toUpperCase()}
              </span>
              <div className="flex items-center gap-3 text-xs font-bold text-[#8ea096]">
                {evalData.lessonScore !== null && evalData.lessonScore !== undefined && (
                  <span className="text-white">Lesson Score: {evalData.lessonScore}/5</span>
                )}
                {evalData.languageStage && (
                  <span>Language Mix Stage {evalData.languageStage}/5</span>
                )}
              </div>
            </div>

            {evalData.scores && (
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {(['content', 'structure', 'fluency', 'accuracy'] as const).map((k) => (
                  <div key={k} className="p-3 rounded-2xl bg-[#101914] border border-[#22362a] space-y-1.5">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-[#8ea096]">{k}</span>
                      <span className="text-xs font-black text-white">{evalData.scores?.[k]}/5</span>
                    </div>
                    <div className="w-full h-1.5 rounded-full bg-[#1a2921] overflow-hidden">
                      <div
                        className="h-full bg-[#34d399] rounded-full"
                        style={{ width: `${((evalData.scores?.[k] || 1) / 5) * 100}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}

            {evalData.speechMetrics && (
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs">
                <div className="p-3 rounded-2xl bg-[#101914] border border-[#22362a]">
                  <span className="text-[10px] uppercase font-bold text-[#8ea096] block">Speaking Pace</span>
                  <span className="text-sm font-black text-white">
                    {evalData.speechMetrics.wordsPerMinute ? `${evalData.speechMetrics.wordsPerMinute} WPM` : '—'}
                  </span>
                </div>
                <div className="p-3 rounded-2xl bg-[#101914] border border-[#22362a]">
                  <span className="text-[10px] uppercase font-bold text-[#8ea096] block">Fillers / Min</span>
                  <span className="text-sm font-black text-white">
                    {evalData.speechMetrics.fillersPerMinute ?? 0}
                  </span>
                </div>
                <div className="p-3 rounded-2xl bg-[#101914] border border-[#22362a] col-span-2 sm:col-span-1">
                  <span className="text-[10px] uppercase font-bold text-[#8ea096] block">Overall Readiness</span>
                  <span className="text-sm font-black text-[#34d399]">
                    {evalData.readiness?.overall !== null && evalData.readiness?.overall !== undefined
                      ? `${evalData.readiness.overall}%`
                      : 'Keep building'}
                  </span>
                </div>
              </div>
            )}

            {evalData.levelUp?.ready && evalData.levelUp.next && (
              <div className="p-4 rounded-2xl bg-amber-950/30 border border-amber-700/40 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <span className="text-xs font-extrabold text-amber-300">
                    Next Level Unlocked: {evalData.levelUp.next.toUpperCase()}
                  </span>
                  <p className="text-xs text-amber-100/80">You have cleared every milestone at your current level.</p>
                </div>
                <button
                  type="button"
                  disabled={promoting}
                  onClick={handlePromote}
                  className="px-4 py-2 rounded-full bg-amber-400 hover:bg-amber-300 text-slate-950 font-extrabold text-xs shrink-0 cursor-pointer"
                >
                  Promote Now →
                </button>
              </div>
            )}
          </div>
        )}

        <div className="space-y-4">
          <div className="flex items-center justify-between px-1">
            <h2 className="text-sm font-extrabold uppercase tracking-wider text-slate-600">
              {t('postSession.heardToday', { count: totalErrors })}
            </h2>
          </div>

          <div className="space-y-3">
            <div className="flex items-center justify-between px-1">
              <span className="text-xs font-black text-[#0B0F19] uppercase tracking-wider">
                {t('postSession.fixTheseFirst', { count: fixFirst.length })}
              </span>
              <span className="text-[11px] text-slate-500 font-medium">{t('postSession.importantClarity')}</span>
            </div>

            {fixFirst.length === 0 ? (
              <div className="p-5 rounded-2xl bg-white border border-slate-200 text-center text-sm font-medium text-slate-600">
                {t('postSession.noMajorErrors')}
              </div>
            ) : (
              fixFirst.map((err, i) => (
                <div
                  key={err.id || i}
                  className="bg-white rounded-2xl p-5 border border-slate-200 shadow-xs space-y-3"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span lang="en" dir="ltr" className="text-sm font-bold text-rose-600 line-through">
                          "{err.said}"
                        </span>
                        <span className="text-xs font-bold text-slate-400">→</span>
                        <span lang="en" dir="ltr" className="text-sm font-extrabold text-[#0369A1] bg-[#EBF7FF] border border-[#BAE6FD] px-2.5 py-0.5 rounded-md inline-flex items-center gap-1.5">
                          "{err.correct}"
                          <button
                            onClick={() => err.correct && speakText(err.correct)}
                            className="text-[#0284C7] hover:text-[#0B0F19] p-0.5 transition cursor-pointer"
                            title={t('postSession.hearPronunciation')}
                          >
                            <Volume2 className="w-3.5 h-3.5" />
                          </button>
                        </span>
                      </div>
                      {err.detail && (
                        <p className="text-xs text-slate-600 font-medium">{err.detail}</p>
                      )}
                    </div>

                    {err.count && err.count > 1 && (
                      <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 border border-slate-200 shrink-0">
                        {t('postSession.timesToday', { count: err.count })}
                      </span>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>

          {soundsOff.length > 0 && (
            <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs">
              <button
                onClick={() => setOpenSoundsOff((prev) => !prev)}
                className="w-full p-5 flex items-center justify-between text-left hover:bg-[#FFFEFA] transition cursor-pointer"
              >
                <div className="flex items-center gap-2">
                  <span className="text-xs font-black text-[#0B0F19] uppercase tracking-wider">
                    {t('postSession.soundsOff')}
                  </span>
                  <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-[#EBF7FF] text-[#0369A1] border border-[#BAE6FD]">
                    {soundsOff.length}
                  </span>
                </div>
                {openSoundsOff ? <ChevronUp className="w-4 h-4 text-slate-500" /> : <ChevronDown className="w-4 h-4 text-slate-500" />}
              </button>

              {openSoundsOff && (
                <div className="p-5 pt-0 space-y-3 border-t border-slate-100">
                  {soundsOff.map((err, i) => (
                    <div key={err.id || i} className="p-3.5 rounded-xl bg-[#FFFEFA] border border-slate-200 space-y-1">
                      <div className="flex items-center gap-2 flex-wrap text-xs sm:text-sm">
                        <span lang="en" dir="ltr" className="line-through text-rose-600">"{err.said}"</span>
                        <span className="text-slate-400">→</span>
                        <span lang="en" dir="ltr" className="font-bold text-[#0B0F19] flex items-center gap-1.5">
                          "{err.correct}"
                          <button
                            onClick={() => err.correct && speakText(err.correct)}
                            className="text-[#0284C7] hover:text-[#0B0F19] p-0.5 transition cursor-pointer"
                            title={t('postSession.hearPronunciation')}
                          >
                            <Volume2 className="w-3 h-3" />
                          </button>
                        </span>
                      </div>
                      {err.detail && <p className="text-[11px] text-slate-600">{err.detail}</p>}
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {smallThings.length > 0 && (
            <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs">
              <button
                onClick={() => setOpenSmallThings((prev) => !prev)}
                className="w-full p-5 flex items-center justify-between text-left hover:bg-[#FFFEFA] transition cursor-pointer"
              >
                <div className="flex items-center gap-2">
                  <span className="text-xs font-black text-[#0B0F19] uppercase tracking-wider">
                    {t('postSession.smallThings')}
                  </span>
                  <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 border border-slate-200">
                    {smallThings.length}
                  </span>
                </div>
                {openSmallThings ? <ChevronUp className="w-4 h-4 text-slate-500" /> : <ChevronDown className="w-4 h-4 text-slate-500" />}
              </button>

              {openSmallThings && (
                <div className="p-5 pt-0 space-y-3 border-t border-slate-100">
                  {smallThings.map((err, i) => (
                    <div key={err.id || i} className="p-3.5 rounded-xl bg-[#FFFEFA] border border-slate-200 flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2 flex-wrap text-xs sm:text-sm">
                        <span lang="en" dir="ltr" className="text-slate-600">"{err.said}"</span>
                        <span className="text-slate-400">→</span>
                        <span lang="en" dir="ltr" className="font-bold text-[#0B0F19] flex items-center gap-1.5">
                          "{err.correct}"
                          <button
                            onClick={() => err.correct && speakText(err.correct)}
                            className="text-[#0284C7] hover:text-[#0B0F19] p-0.5 transition cursor-pointer"
                            title={t('postSession.hearPronunciation')}
                          >
                            <Volume2 className="w-3 h-3" />
                          </button>
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        <div className="space-y-4 pt-4">
          <h2 className="text-sm font-extrabold uppercase tracking-wider text-slate-600 px-1">
            {t('postSession.whatNext')}
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div
              onClick={() => navigate(`/assessment/${trackKey}/${chapterKey}`)}
              className="bg-white hover:bg-[#FFFEFA] p-5 rounded-2xl border border-slate-200 hover:border-[#38B6FF] transition-all cursor-pointer space-y-3 shadow-xs group"
            >
              <div className="w-9 h-9 rounded-xl bg-[#EBF7FF] border border-[#BAE6FD] group-hover:bg-[#38B6FF] group-hover:text-white flex items-center justify-center text-[#0284C7] transition-colors">
                <RotateCcw className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-sm font-extrabold text-[#0B0F19] group-hover:text-[#0284C7] transition-colors">
                  {t('postSession.doAgainTitle')}
                </h3>
                <p className="text-xs text-slate-600 mt-1">
                  {t('postSession.doAgainDesc')}
                </p>
              </div>
            </div>

            <div
              onClick={() => navigate(isGig || isGrad ? '/assessment' : `/assessment/${trackKey}`)}
              className="bg-white hover:bg-[#FFFEFA] p-5 rounded-2xl border border-slate-200 hover:border-[#38B6FF] transition-all cursor-pointer space-y-3 shadow-xs group"
            >
              <div className="w-9 h-9 rounded-xl bg-[#EBF7FF] border border-[#BAE6FD] group-hover:bg-[#38B6FF] group-hover:text-white text-[#0284C7] flex items-center justify-center transition-colors">
                <ArrowRight className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-sm font-extrabold text-[#0B0F19] group-hover:text-[#0284C7] transition-colors">
                  {t('postSession.backRolesTitle')}
                </h3>
                <p className="text-xs text-slate-600 mt-1">
                  {t('postSession.backRolesDesc')}
                </p>
              </div>
            </div>

            <div
              onClick={() => navigate('/assessment/free_practice/free_talk')}
              className="bg-white hover:bg-[#FFFEFA] p-5 rounded-2xl border border-slate-200 hover:border-[#38B6FF] transition-all cursor-pointer space-y-3 shadow-xs group"
            >
              <div className="w-9 h-9 rounded-xl bg-[#EBF7FF] border border-[#BAE6FD] group-hover:bg-[#38B6FF] group-hover:text-white text-[#0284C7] flex items-center justify-center transition-colors">
                <Sparkles className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-sm font-extrabold text-[#0B0F19] group-hover:text-[#0284C7] transition-colors">
                  {t('postSession.freePracticeTitle')}
                </h3>
                <p className="text-xs text-slate-600 mt-1">
                  {t('postSession.freePracticeDesc')}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  )
}

export default PostSession
