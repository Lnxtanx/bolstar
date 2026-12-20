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

export const PostSession: React.FC = () => {
  const { trackKey, chapterKey, sessionId } = useParams<{
    trackKey: string
    chapterKey: string
    sessionId: string
  }>()
  const navigate = useNavigate()

  const track = getTrack(trackKey || '')
  const isGig = (trackKey || '').startsWith('gig')
  const isGrad = (trackKey || '').startsWith('grad')
  const backPath = isGig || isGrad ? `/assessment/${trackKey}` : `/assessment/${trackKey}`
  const backLabel = isGig
    ? 'Work Moments'
    : isGrad
      ? trackKey?.replace('grad_', '').replace(/_/g, ' ') || 'Graduate Track'
      : track?.name || 'Chapters'

  const [data, setData] = useState<{ result: PostSessionResult; session: VoiceSession } | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [promoting, setPromoting] = useState(false)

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

    const sid = parseInt(sessionId, 10)
    getVoiceSessionResult(sid)
      .then((res) => {
        setData(res)
        setLoading(false)
      })
      .catch((err) => {
        console.error('[PostSession] Error fetching result:', err)
        setError(err.message || 'Failed to load session report')
        setLoading(false)
      })
  }, [sessionId])

  if (loading) {
    return (
      <DashboardLayout title="Compiling Report" mainClassName="flex-1 p-6 sm:p-10 overflow-y-auto bg-[#FFFEFA]">
        <div className="flex flex-col items-center justify-center min-h-[60vh] space-y-4 font-['Plus_Jakarta_Sans','Inter',system-ui,sans-serif]">
          <Loader2 className="w-10 h-10 text-[#38B6FF] animate-spin" />
          <p className="text-base font-bold text-[#0B0F19]">BolStar is preparing your practice summary...</p>
        </div>
      </DashboardLayout>
    )
  }

  if (error || !data) {
    return (
      <DashboardLayout title="Report Error" mainClassName="flex-1 p-6 sm:p-10 overflow-y-auto bg-[#FFFEFA]">
        <div className="text-center py-20 space-y-4 font-['Plus_Jakarta_Sans','Inter',system-ui,sans-serif]">
          <p className="text-rose-600 font-semibold">{error || 'Session report not available'}</p>
          <button
            onClick={() => navigate('/dashboard')}
            className="px-6 py-2.5 bg-[#38B6FF] hover:bg-[#1CA7FA] text-white font-extrabold rounded-xl text-sm transition cursor-pointer"
          >
            Back to Home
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
    <DashboardLayout title="Session Summary" mainClassName="flex-1 p-6 sm:p-10 overflow-y-auto bg-[#FFFEFA]">
      <div className="max-w-3xl mx-auto space-y-8 pb-16 font-['Plus_Jakarta_Sans','Inter',system-ui,sans-serif]">
        <button
          onClick={() => navigate(backPath)}
          className="inline-flex items-center gap-2 text-xs font-bold text-slate-600 hover:text-[#0284C7] transition cursor-pointer capitalize"
        >
          <ArrowLeft className="w-4 h-4" /> Back to {backLabel}
        </button>

        {/* 1. Spoken Summary Box */}
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-sm space-y-6">
          <div className="flex items-center justify-between">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-extrabold">
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>Practice Completed</span>
            </div>

            <div className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-600">
              <Clock className="w-3.5 h-3.5 text-[#38B6FF]" />
              <span>{minutes} mins spoken</span>
            </div>
          </div>

          <div className="space-y-3">
            <h1 className="text-2xl sm:text-3xl font-black text-[#0B0F19] tracking-tight">
              You spoke for {minutes} {minutes === 1 ? 'minute' : 'minutes'} today.
            </h1>
            <p className="text-base text-slate-600 font-medium leading-relaxed">
              {result.summary || 'Great job completing your speaking practice today!'}
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
            {result.learnerDidWell && (
              <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 space-y-1">
                <span className="text-[10px] font-extrabold uppercase tracking-wider text-emerald-700">
                  What you did well
                </span>
                <p className="text-xs sm:text-sm font-semibold text-emerald-950">
                  {result.learnerDidWell}
                </p>
              </div>
            )}

            {result.oneThingToFix && (
              <div className="p-4 rounded-2xl bg-[#EBF7FF] border border-[#BAE6FD] space-y-1">
                <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#0284C7]">
                  One thing to practise
                </span>
                <p className="text-xs sm:text-sm font-semibold text-[#0B0F19]">
                  {result.oneThingToFix}
                </p>
              </div>
            )}
          </div>

          {session?.audio_url && (
            <div className="pt-3 border-t border-slate-100 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-extrabold text-[#0B0F19] flex items-center gap-2">
                  <Volume2 className="w-4 h-4 text-[#38B6FF]" /> Full Conversation Recording
                </span>
                <span className="text-[11px] text-slate-500">Audio Replay</span>
              </div>
              <audio
                controls
                src={session.audio_url}
                className="w-full h-10 rounded-xl outline-none"
              >
                Your browser does not support audio playback.
              </audio>
            </div>
          )}
        </div>

        {/* 1.5 Gig Work Progress */}
        {evalData?.course === 'gig' && (
          <div className="bg-white rounded-3xl p-6 sm:p-7 border border-slate-200 space-y-5 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-[11px] font-extrabold uppercase tracking-wider px-3 py-1 rounded-full bg-[#EBF7FF] text-[#0369A1] border border-[#BAE6FD]">
                💼 BolStar Work English Progress
              </span>
              {typeof evalData.totalMasteredCount === 'number' && (
                <span className="text-xs font-bold text-slate-600">
                  {evalData.totalMasteredCount} words &amp; sentences mastered overall
                </span>
              )}
            </div>

            {evalData.sentenceForToday && (
              <div className="p-4 rounded-2xl bg-[#EBF7FF] border border-[#BAE6FD] space-y-1">
                <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#0284C7]">
                  Sentence To Use At Work Today
                </span>
                <p className="text-base font-black text-[#0B0F19]">"{evalData.sentenceForToday}"</p>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 space-y-2">
                <span className="text-[10px] font-extrabold uppercase tracking-wider text-emerald-700">
                  Said Clearly Today ({(evalData.mastered || []).length})
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {(evalData.mastered || []).length > 0 ? (
                    (evalData.mastered || []).map((w) => (
                      <span key={w} className="text-xs font-bold px-2.5 py-1 rounded-lg bg-white text-emerald-900 border border-emerald-200">
                        {w}
                      </span>
                    ))
                  ) : (
                    <span className="text-xs text-slate-600">Completed warm-up practice.</span>
                  )}
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 space-y-2">
                <span className="text-[10px] font-extrabold uppercase tracking-wider text-amber-800">
                  Practise Again Next Time ({(evalData.toReview || []).length})
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {(evalData.toReview || []).length > 0 ? (
                    (evalData.toReview || []).map((w) => (
                      <span key={w} className="text-xs font-bold px-2.5 py-1 rounded-lg bg-white text-amber-900 border border-amber-200">
                        {w}
                      </span>
                    ))
                  ) : (
                    <span className="text-xs text-slate-600">Zero carryover items needed!</span>
                  )}
                </div>
              </div>
            </div>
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

        {/* 2. Three-Tier Ranked Error List */}
        <div className="space-y-4">
          <div className="flex items-center justify-between px-1">
            <h2 className="text-sm font-extrabold uppercase tracking-wider text-slate-600">
              What BolStar Heard Today ({totalErrors} {totalErrors === 1 ? 'item' : 'items'})
            </h2>
          </div>

          <div className="space-y-3">
            <div className="flex items-center justify-between px-1">
              <span className="text-xs font-black text-[#0B0F19] uppercase tracking-wider">
                Fix These First ({fixFirst.length})
              </span>
              <span className="text-[11px] text-slate-500 font-medium">Important for clarity</span>
            </div>

            {fixFirst.length === 0 ? (
              <div className="p-5 rounded-2xl bg-white border border-slate-200 text-center text-sm font-medium text-slate-600">
                🎉 No major errors detected! Your speech was very clear.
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
                        <span className="text-sm font-bold text-rose-600 line-through">
                          "{err.said}"
                        </span>
                        <span className="text-xs font-bold text-slate-400">→</span>
                        <span className="text-sm font-extrabold text-[#0369A1] bg-[#EBF7FF] border border-[#BAE6FD] px-2.5 py-0.5 rounded-md inline-flex items-center gap-1.5">
                          "{err.correct}"
                          <button
                            onClick={() => err.correct && speakText(err.correct)}
                            className="text-[#0284C7] hover:text-[#0B0F19] p-0.5 transition cursor-pointer"
                            title="Hear correct pronunciation"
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
                        {err.count}× today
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
                    These Sound a Bit Off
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
                        <span className="line-through text-rose-600">"{err.said}"</span>
                        <span className="text-slate-400">→</span>
                        <span className="font-bold text-[#0B0F19] flex items-center gap-1.5">
                          "{err.correct}"
                          <button
                            onClick={() => err.correct && speakText(err.correct)}
                            className="text-[#0284C7] hover:text-[#0B0F19] p-0.5 transition cursor-pointer"
                            title="Hear correct pronunciation"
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
                    Small Things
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
                        <span className="text-slate-600">"{err.said}"</span>
                        <span className="text-slate-400">→</span>
                        <span className="font-bold text-[#0B0F19] flex items-center gap-1.5">
                          "{err.correct}"
                          <button
                            onClick={() => err.correct && speakText(err.correct)}
                            className="text-[#0284C7] hover:text-[#0B0F19] p-0.5 transition cursor-pointer"
                            title="Hear correct pronunciation"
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

        {/* 3. Three "What Next?" Cards */}
        <div className="space-y-4 pt-4">
          <h2 className="text-sm font-extrabold uppercase tracking-wider text-slate-600 px-1">
            What Next?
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
                  Do This Again
                </h3>
                <p className="text-xs text-slate-600 mt-1">
                  Practise the same session to build muscle memory.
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
                  {isGig || isGrad ? 'Back to Job Roles' : 'Next Chapter'}
                </h3>
                <p className="text-xs text-slate-600 mt-1">
                  {isGig || isGrad ? 'Start your next recommended session.' : `Explore other chapters in ${track?.name || 'this track'}.`}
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
                  Free Practice
                </h3>
                <p className="text-xs text-slate-600 mt-1">
                  Tell BolStar anything you want to practise.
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
