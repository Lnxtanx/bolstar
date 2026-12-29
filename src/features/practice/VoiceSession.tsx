import React, { useState, useEffect, useCallback, useRef } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { DashboardLayout } from '@/layouts/DashboardLayout'
import {
  Mic,
  PhoneOff,
  Volume2,
  Loader2,
  ArrowLeft,
  MessageSquare,
  Briefcase,
} from 'lucide-react'
import { createVoiceSession, getSavedResume, type VoiceSession, type SavedResumeProfile } from '@/lib/api/voice-sessions'
import { loginUser } from '@/lib/api/auth'
import { getTrack, getChapter } from '@/lib/course-catalog'
import { useVoiceSession } from './hooks/useVoiceSession'
import { useTranslation } from 'react-i18next'

// ============================================================
// Zero-Render Hardware-Accelerated Waveform Visualizer
// ============================================================

interface WaveformVisualizerProps {
  isAiSpeaking: boolean
  isUserSpeaking: boolean
  getFrequencyData: () => number[]
}

const WaveformVisualizer: React.FC<WaveformVisualizerProps> = ({
  isAiSpeaking,
  isUserSpeaking,
  getFrequencyData,
}) => {
  const barsRef = useRef<(HTMLDivElement | null)[]>([])
  const animFrameRef = useRef<number | null>(null)

  useEffect(() => {
    let isActive = true

    const update = () => {
      if (!isActive) return
      const freqs = getFrequencyData()
      const isVoiceActive = isAiSpeaking || isUserSpeaking

      for (let i = 0; i < 16; i++) {
        const bar = barsRef.current[i]
        if (bar) {
          const val = freqs[i] || 0
          const height = isVoiceActive ? Math.max(8, Math.min(95, Math.round(val * 100))) : 5
          bar.style.height = `${height}px`
          bar.style.opacity = isVoiceActive ? '0.9' : '0.25'
        }
      }

      animFrameRef.current = requestAnimationFrame(update)
    }

    animFrameRef.current = requestAnimationFrame(update)

    return () => {
      isActive = false
      if (animFrameRef.current) {
        cancelAnimationFrame(animFrameRef.current)
      }
    }
  }, [isAiSpeaking, isUserSpeaking, getFrequencyData])

  return (
    <div className="absolute inset-0 flex items-center justify-center gap-1 sm:gap-1.5 pointer-events-none">
      {Array.from({ length: 16 }).map((_, i) => (
        <div
          key={i}
          ref={(el) => {
            barsRef.current[i] = el
          }}
          className={`w-1 rounded-full transition-all duration-75 ${
            isAiSpeaking
              ? 'bg-gradient-to-t from-[#38B6FF] to-sky-300 shadow-xs shadow-[#38B6FF]/50'
              : isUserSpeaking
              ? 'bg-gradient-to-t from-[#0B0F19] to-slate-500 shadow-xs'
              : 'bg-slate-300'
          }`}
          style={{
            height: '5px',
            opacity: 0.25,
          }}
        />
      ))}
    </div>
  )
}

// ============================================================
// Main VoiceSessionView Component
// ============================================================

export const VoiceSessionView: React.FC = () => {
  const { trackKey, chapterKey } = useParams<{ trackKey: string; chapterKey: string }>()
  const navigate = useNavigate()
  const { t } = useTranslation()

  const trackKeyClean = trackKey || ''
  const isGigSession = trackKeyClean === 'gig' || trackKeyClean.startsWith('gig_')
  const isGradSession = trackKeyClean === 'grad' || trackKeyClean.startsWith('grad_')
  const sessionMode = isGigSession ? 'gig' : isGradSession ? 'graduate' : 'practice'

  const track = getTrack(trackKeyClean)
  const chapter = getChapter(trackKeyClean, chapterKey || '')

  const gigRoleKey = trackKeyClean.startsWith('gig_role_') ? trackKeyClean.slice('gig_role_'.length) : ''
  const sessionTitle = isGigSession
    ? (gigRoleKey ? t(`curriculum.roles.${gigRoleKey}`, { defaultValue: gigRoleKey.replace(/_/g, ' ') }) : t('voiceSession.fallbackTitle'))
    : chapter?.title || track?.name || t('voiceSession.fallbackTitle')

  const [session, setSession] = useState<VoiceSession | null>(null)
  const [isInitializing, setIsInitializing] = useState(true)
  const [isEnding, setIsEnding] = useState(false)
  const [showSubtitles, setShowSubtitles] = useState(true)
  const [resumeInfo, setResumeInfo] = useState<SavedResumeProfile | null>(null)

  const hasNavigatedRef = useRef(false)
  const endFallbackTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  const voice = useVoiceSession(
    session?.id ?? null,
    trackKey || 'interview_prep',
    chapterKey || 'getting_ready',
    sessionMode
  )

  // Fetch resume info if on interview_prep or graduate
  useEffect(() => {
    if (trackKey === 'interview_prep' || isGradSession) {
      getSavedResume()
        .then((res) => {
          if (res) setResumeInfo(res)
        })
        .catch(() => {})
    }
  }, [trackKey, isGradSession])

  // 1. Refresh auth token if demo/mock, then create session
  useEffect(() => {
    let isMounted = true

    async function initSession() {
      try {
        const token = localStorage.getItem('cloop_token')
        const userStr = localStorage.getItem('cloop_user')
        if ((!token || token.startsWith('demo-token-') || token.startsWith('mock-token-')) && userStr) {
          try {
            const u = JSON.parse(userStr)
            if (u.email || u.name) {
              await loginUser(u.email || u.name)
            }
          } catch {}
        }

        const newSession = await createVoiceSession(
          trackKey || 'interview_prep',
          chapterKey || 'getting_ready',
          sessionMode
        )
        if (isMounted) {
          setSession(newSession)
          setIsInitializing(false)
        }
      } catch (err: any) {
        console.error('[VoiceSession] Initialization error:', err)
        if (isMounted) setIsInitializing(false)
      }
    }

    initSession()

    return () => {
      isMounted = false
    }
  }, [trackKey, chapterKey])

  // 2. Connect WebSocket once session ID is ready
  useEffect(() => {
    if (session?.id && !voice.isConnected && voice.connectionStatus === 'disconnected') {
      voice.connect()
    }
  }, [session?.id, voice.isConnected, voice.connectionStatus])

  // 3. Auto-navigate when AI concludes session — WAIT for full audio drain so speech is never cut off!
  useEffect(() => {
    if (voice.sessionCompleted && session?.id && !hasNavigatedRef.current) {
      hasNavigatedRef.current = true
      if (endFallbackTimerRef.current) {
        clearTimeout(endFallbackTimerRef.current)
        endFallbackTimerRef.current = null
      }
      console.log('🎯 Tutor concluded the session. Waiting for audio playback to finish...')

      const drainAndNavigate = async () => {
        try {
          // Wait up to 8s for queued speech to finish playing cleanly
          await voice.waitForAudioDrain(8000)
        } catch (e) {
          console.warn('[VoiceSession] Audio drain notice:', e)
        }

        // Graceful pause before transitioning to report
        setTimeout(() => {
          voice.disconnect()
          navigate(`/assessment/${trackKey}/${chapterKey}/result/${session.id}`, { replace: true })
        }, 800)
      }

      drainAndNavigate()
    }
  }, [voice.sessionCompleted, session?.id, trackKey, chapterKey, navigate])

  useEffect(() => {
    return () => {
      if (endFallbackTimerRef.current) clearTimeout(endFallbackTimerRef.current)
    }
  }, [])

  // Manual end call: wait cleanly for end_session + S3 upload (up to 6s) before disconnecting
  const handleEndCall = useCallback(() => {
    if (!session || hasNavigatedRef.current || isEnding) return
    setIsEnding(true)
    voice.endSession()
    endFallbackTimerRef.current = setTimeout(() => {
      if (hasNavigatedRef.current) return
      hasNavigatedRef.current = true
      voice.disconnect()
      navigate(`/assessment/${trackKey}/${chapterKey}/result/${session.id}`, { replace: true })
    }, 6000)
  }, [session, voice, trackKey, chapterKey, navigate, isEnding])

  return (
    <DashboardLayout
      title={track?.name || t('voiceSession.fallbackTitle')}
      hideBottomNav={true}
      mainClassName="flex-1 p-2 sm:p-4 md:p-6 flex flex-col justify-between overflow-x-hidden overflow-y-auto bg-[#FFFEFA]"
    >
      <div className="flex-1 flex flex-col justify-between max-w-2xl mx-auto w-full relative z-10 min-h-[calc(100dvh-4.5rem)] sm:min-h-[calc(100dvh-5rem)]">
        <div
          className={`absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[320px] sm:w-[500px] h-[320px] sm:h-[500px] rounded-full blur-3xl pointer-events-none transition-all duration-700 ${
            voice.isAiSpeaking
              ? 'bg-[#38B6FF]/20 scale-125'
              : voice.isUserSpeaking
              ? 'bg-[#0284C7]/15 scale-125'
              : 'bg-[#38B6FF]/10 scale-100'
          }`}
        />

        <div className="max-w-3xl mx-auto w-full flex items-center justify-between z-10 shrink-0">
          <button
            onClick={() => navigate(`/assessment/${trackKey || ''}`)}
            className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-white hover:bg-slate-100 border border-slate-200 flex items-center justify-center text-slate-600 hover:text-[#0B0F19] transition cursor-pointer shadow-xs"
            title={t('voiceSession.leaveSession')}
          >
            <ArrowLeft className="w-4 h-4" />
          </button>

          <div className="text-center px-2 min-w-0">
            <h2 className="text-xs sm:text-base font-extrabold text-[#0B0F19] tracking-tight truncate capitalize">
              {sessionTitle}
            </h2>
          </div>

          <button
            onClick={() => setShowSubtitles((prev) => !prev)}
            className={`w-9 h-9 sm:w-10 sm:h-10 rounded-full border flex items-center justify-center transition cursor-pointer shadow-xs ${
              showSubtitles
                ? 'bg-[#EBF7FF] border-[#38B6FF] text-[#0284C7]'
                : 'bg-white border-slate-200 text-slate-500 hover:text-[#0B0F19]'
            }`}
            title={t('voiceSession.toggleSubtitles')}
          >
            <MessageSquare className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 flex flex-col items-center justify-center space-y-3 sm:space-y-5 z-10 py-2 sm:py-4 min-h-0">
          {voice.lowBalanceWarning && !voice.quotaExhausted && (
            <div className="w-full max-w-md bg-amber-50 border border-amber-200 rounded-2xl px-4 py-2.5 text-center shadow-xs">
              <p className="text-xs font-extrabold text-amber-900">
                {t('billing.midSessionLow', {
                  defaultValue: `Wallet balance kam hai (~₹${voice.lowBalanceWarning.remainingInr.toFixed(2)} baaki). Practice jald pause ho sakta hai.`,
                })}
              </p>
            </div>
          )}
          {(voice.quotaExhausted || (voice.error && /balance|top up|insufficient/i.test(voice.error))) && (
            <div className="w-full max-w-md bg-amber-50 border border-amber-200 rounded-2xl p-4 text-center space-y-2.5 shadow-sm">
              <p className="text-xs sm:text-sm font-extrabold text-amber-900">
                {voice.quotaExhausted
                  ? t('billing.quotaExhaustedTitle', { defaultValue: 'Wallet balance khatam ho gaya — practice pause kiya gaya hai' })
                  : t('billing.lowBalanceTitle', { defaultValue: 'Voice practice ke liye wallet balance kam hai' })}
              </p>
              <button
                type="button"
                onClick={() => navigate('/billing')}
                className="px-5 py-2 rounded-full bg-[#38B6FF] hover:bg-[#1CA7FA] text-white text-xs font-extrabold cursor-pointer transition"
              >
                {t('billing.topupCta', { defaultValue: 'Wallet Top-Up Karein →' })}
              </button>
            </div>
          )}
          <div className="relative flex items-center justify-center w-40 h-40 sm:w-52 sm:h-52 shrink-0">
            <div
              className={`absolute rounded-full transition-all duration-500 pointer-events-none ${
                voice.isAiSpeaking
                  ? 'w-36 h-36 sm:w-48 sm:h-48 bg-[#38B6FF]/20 animate-ping'
                  : voice.isUserSpeaking
                  ? 'w-36 h-36 sm:w-48 sm:h-48 bg-[#0B0F19]/10 animate-ping'
                  : 'w-32 h-32 sm:w-40 sm:h-40 bg-[#38B6FF]/10'
              }`}
            />

            <div
              className={`w-24 h-24 sm:w-32 sm:h-32 rounded-full flex flex-col items-center justify-center shadow-xl transition-all duration-300 z-10 ${
                voice.isAiSpeaking
                  ? 'bg-gradient-to-tr from-[#0284C7] via-[#38B6FF] to-sky-400 shadow-[#38B6FF]/40 scale-105'
                  : voice.isUserSpeaking
                  ? 'bg-[#0B0F19] shadow-slate-900/25 scale-105'
                  : 'bg-white border-2 border-slate-200 shadow-md'
              }`}
            >
              {isInitializing || voice.connectionStatus === 'connecting' ? (
                <Loader2 className="w-6 h-6 sm:w-8 sm:h-8 text-[#38B6FF] animate-spin" />
              ) : voice.isAiSpeaking ? (
                <Volume2 className="w-6 h-6 sm:w-8 sm:h-8 text-white animate-pulse" />
              ) : (
                <Mic className={`w-6 h-6 sm:w-8 sm:h-8 ${voice.isUserSpeaking ? 'text-[#38B6FF]' : 'text-slate-500'}`} />
              )}
            </div>

            <WaveformVisualizer
              isAiSpeaking={voice.isAiSpeaking}
              isUserSpeaking={voice.isUserSpeaking}
              getFrequencyData={voice.getFrequencyData}
            />
          </div>

          <div className="text-center shrink-0">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white border border-slate-200 text-xs font-extrabold tracking-wide shadow-xs">
              <span
                className={`w-2 h-2 rounded-full ${
                  voice.isAiSpeaking
                    ? 'bg-[#38B6FF] animate-pulse'
                    : voice.isUserSpeaking
                    ? 'bg-[#0B0F19] animate-pulse'
                    : 'bg-slate-400'
                }`}
              />
              <span className="text-[#0B0F19]">
                {isInitializing || voice.connectionStatus === 'connecting'
                  ? t('voiceSession.connecting')
                  : isEnding || voice.sessionCompleted || voice.isDrainingAudio
                  ? t('voiceSession.wrappingUp')
                  : voice.isAiSpeaking
                  ? t('voiceSession.aiSpeaking')
                  : voice.isUserSpeaking
                  ? t('voiceSession.userSpeaking')
                  : t('voiceSession.listening')}
              </span>
            </div>
          </div>

          {showSubtitles && (
            <div className="w-full max-w-2xl grid grid-cols-2 gap-2.5 shrink-0">
              <div className="min-h-[64px] max-h-32 sm:max-h-36 overflow-y-auto bg-white border border-[#BAE6FD] rounded-2xl px-4 py-3 shadow-xs">
                <div className="flex items-center gap-1.5 mb-1.5">
                  <span className={`w-2 h-2 rounded-full shrink-0 ${voice.isAiSpeaking ? 'bg-[#38B6FF] animate-pulse' : 'bg-slate-300'}`} />
                  <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#0284C7]">{t('voiceSession.aiName')}</span>
                </div>
                <p className="text-xs sm:text-sm font-semibold text-[#0B0F19] leading-snug break-words">
                  {voice.aiTranscript || t('voiceSession.preparing')}
                </p>
              </div>

              <div className="min-h-[64px] max-h-32 sm:max-h-36 overflow-y-auto bg-white border border-slate-200 rounded-2xl px-4 py-3 shadow-xs">
                <div className="flex items-center gap-1.5 mb-1.5">
                  <span className={`w-2 h-2 rounded-full shrink-0 ${voice.isUserSpeaking ? 'bg-[#0B0F19] animate-pulse' : 'bg-slate-300'}`} />
                  <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-600">{t('voiceSession.youName')}</span>
                </div>
                <p className="text-xs sm:text-sm font-semibold text-slate-700 leading-snug break-words">
                  {voice.userTranscript || t('voiceSession.startSpeaking')}
                </p>
              </div>
            </div>
          )}
        </div>

        <div className="max-w-md mx-auto w-full flex items-center justify-center gap-4 z-30 shrink-0 sticky bottom-0 pt-2 pb-3 bg-gradient-to-t from-[#FFFEFA] via-[#FFFEFA]/95 to-transparent">
          <button
            type="button"
            disabled={isEnding}
            onClick={handleEndCall}
            className="px-8 h-12 bg-rose-600 hover:bg-rose-700 disabled:opacity-70 active:scale-95 text-white font-extrabold text-xs rounded-full flex items-center justify-center gap-2 shadow-lg shadow-rose-600/20 transition-all cursor-pointer select-none"
          >
            {isEnding ? <Loader2 className="w-4 h-4 animate-spin" /> : <PhoneOff className="w-4 h-4" />}
            <span>{isEnding ? t('voiceSession.wrappingUp') : t('voiceSession.finishPractice')}</span>
          </button>
        </div>
      </div>
    </DashboardLayout>
  )
}

export default VoiceSessionView
