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
              ? 'bg-gradient-to-t from-emerald-500 to-teal-200 shadow-xs shadow-emerald-400'
              : isUserSpeaking
              ? 'bg-gradient-to-t from-[#34d399] to-emerald-300 shadow-xs shadow-[#34d399]'
              : 'bg-[#1e2f25]'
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

  const trackKeyClean = trackKey || ''
  const isGigSession = trackKeyClean === 'gig' || trackKeyClean.startsWith('gig_')
  const isGradSession = trackKeyClean === 'grad' || trackKeyClean.startsWith('grad_')
  const sessionMode = isGigSession ? 'gig' : isGradSession ? 'graduate' : 'practice'

  const track = getTrack(trackKeyClean)
  const chapter = getChapter(trackKeyClean, chapterKey || '')

  const sessionTitle = isGigSession
    ? `Work English · ${trackKeyClean.replace('gig_role_', '').replace(/_/g, ' ')}`
    : isGradSession
      ? `Graduate Coaching · ${trackKeyClean.replace('grad_', '').replace(/_/g, ' ')}`
      : chapter?.title || track?.name || 'Live Voice Practice'

  const [session, setSession] = useState<VoiceSession | null>(null)
  const [isInitializing, setIsInitializing] = useState(true)
  const [showSubtitles, setShowSubtitles] = useState(true)
  const [resumeInfo, setResumeInfo] = useState<SavedResumeProfile | null>(null)

  const hasNavigatedRef = useRef(false)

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

  // Manual end call
  const handleEndCall = useCallback(() => {
    if (!session || hasNavigatedRef.current) return
    hasNavigatedRef.current = true
    voice.endSession()
    setTimeout(() => {
      voice.disconnect()
      navigate(`/assessment/${trackKey}/${chapterKey}/result/${session.id}`, { replace: true })
    }, 1000)
  }, [session, voice, trackKey, chapterKey, navigate])

  return (
    <DashboardLayout 
      title={track?.name || 'Voice Practice'} 
      hideBottomNav={true}
      mainClassName="flex-1 p-2 sm:p-4 md:p-6 flex flex-col justify-between overflow-x-hidden overflow-y-auto bg-[#0e1612]"
    >
      <div className="flex-1 flex flex-col justify-between max-w-2xl mx-auto w-full relative z-10 min-h-[calc(100dvh-4.5rem)] sm:min-h-[calc(100dvh-5rem)]">
        
        {/* Glow backdrop behind visualizer */}
        <div
          className={`absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[320px] sm:w-[500px] h-[320px] sm:h-[500px] rounded-full blur-3xl pointer-events-none transition-all duration-700 ${
            voice.isAiSpeaking
              ? 'bg-emerald-500/15 scale-125'
              : voice.isUserSpeaking
              ? 'bg-[#34d399]/20 scale-125'
              : 'bg-emerald-950/20 scale-100'
          }`}
        />

        {/* Top Minimal Bar */}
        <div className="max-w-3xl mx-auto w-full flex items-center justify-between z-10 shrink-0">
          <button
            onClick={() => navigate(`/assessment/${trackKey || ''}`)}
            className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-[#14201a] hover:bg-[#18261f] border border-[#1e2f25] flex items-center justify-center text-[#8ea096] hover:text-white transition cursor-pointer"
            title="Leave Session"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>

          <div className="text-center px-2 min-w-0">
            <h2 className="text-xs sm:text-base font-bold text-white tracking-tight truncate capitalize">
              {sessionTitle}
            </h2>
            {(trackKey === 'interview_prep' || isGradSession) && resumeInfo && (
              <p className="text-[10px] text-[#34d399] font-bold truncate flex items-center justify-center gap-1 mt-0.5">
                <Briefcase className="w-3 h-3 inline-block" />
                <span>Tailored to: {resumeInfo.targetRole || resumeInfo.data?.primary_role || 'Your CV'}</span>
              </p>
            )}
          </div>

          <button
            onClick={() => setShowSubtitles((prev) => !prev)}
            className={`w-9 h-9 sm:w-10 sm:h-10 rounded-full border flex items-center justify-center transition cursor-pointer ${
              showSubtitles
                ? 'bg-[#16271e] border-[#34d399] text-[#34d399] shadow-xs'
                : 'bg-[#14201a] border-[#1e2f25] text-[#8ea096] hover:text-white'
            }`}
            title="Toggle Subtitles"
          >
            <MessageSquare className="w-4 h-4" />
          </button>
        </div>

        {/* Center: Dynamic Animated Waveform Visualizer & Status */}
        <div className="flex-1 flex flex-col items-center justify-center space-y-3 sm:space-y-5 z-10 py-2 sm:py-4 min-h-0">
          {voice.lowBalanceWarning && !voice.quotaExhausted && (
            <div className="w-full max-w-md bg-amber-950/50 border border-amber-500/30 rounded-2xl px-4 py-2.5 text-center">
              <p className="text-xs font-bold text-amber-200">
                Low balance (~₹{voice.lowBalanceWarning.remainingInr.toFixed(2)} left). This session may pause soon.
              </p>
            </div>
          )}
          {(voice.quotaExhausted || (voice.error && /balance|top up|insufficient/i.test(voice.error))) && (
            <div className="w-full max-w-md bg-amber-950/60 border border-amber-500/40 rounded-2xl p-4 text-center space-y-2.5 shadow-lg">
              <p className="text-xs sm:text-sm font-bold text-amber-200">
                {voice.quotaExhausted
                  ? 'Wallet balance exhausted. Session paused — top up to continue practicing.'
                  : 'Low wallet balance. Top up to start your voice practice session.'}
              </p>
              <button
                type="button"
                onClick={() => navigate('/billing')}
                className="px-5 py-2 rounded-full bg-emerald-500 hover:bg-emerald-400 text-[#052e1d] text-xs font-extrabold cursor-pointer transition"
              >
                Top Up Wallet →
              </button>
            </div>
          )}
          
          {/* Main Visualizer Stage */}
          <div className="relative flex items-center justify-center w-40 h-40 sm:w-52 sm:h-52 shrink-0">
            
            {/* Ambient pulsating rings */}
            <div
              className={`absolute rounded-full transition-all duration-500 pointer-events-none ${
                voice.isAiSpeaking
                  ? 'w-36 h-36 sm:w-48 sm:h-48 bg-emerald-500/20 animate-ping'
                  : voice.isUserSpeaking
                  ? 'w-36 h-36 sm:w-48 sm:h-48 bg-[#34d399]/25 animate-ping'
                  : 'w-32 h-32 sm:w-40 sm:h-40 bg-white/5'
              }`}
            />

            {/* Glowing Core Sphere */}
            <div
              className={`w-24 h-24 sm:w-32 sm:h-32 rounded-full flex flex-col items-center justify-center shadow-2xl transition-all duration-300 z-10 ${
                voice.isAiSpeaking
                  ? 'bg-gradient-to-tr from-emerald-600 via-teal-500 to-emerald-400 shadow-emerald-500/50 scale-105'
                  : voice.isUserSpeaking
                  ? 'bg-gradient-to-tr from-[#34d399] via-emerald-400 to-teal-300 shadow-[#34d399]/50 scale-105'
                  : 'bg-[#14201a] border border-[#233d2f] shadow-black/80'
              }`}
            >
              {isInitializing || voice.connectionStatus === 'connecting' ? (
                <Loader2 className="w-6 h-6 sm:w-8 sm:h-8 text-white animate-spin" />
              ) : voice.isAiSpeaking ? (
                <Volume2 className="w-6 h-6 sm:w-8 sm:h-8 text-white animate-pulse" />
              ) : (
                <Mic className={`w-6 h-6 sm:w-8 sm:h-8 ${voice.isUserSpeaking ? 'text-[#063321]' : 'text-zinc-400'}`} />
              )}
            </div>

            {/* 16 Animated Waveform Bars (Zero-render DOM animation) */}
            <WaveformVisualizer
              isAiSpeaking={voice.isAiSpeaking}
              isUserSpeaking={voice.isUserSpeaking}
              getFrequencyData={voice.getFrequencyData}
            />
          </div>

          {/* Clean Status Pill */}
          <div className="text-center shrink-0">
            <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#14201a] border border-[#1e2f25] text-xs font-bold tracking-wide">
              <span
                className={`w-2 h-2 rounded-full ${
                  voice.isAiSpeaking
                    ? 'bg-emerald-400 animate-pulse'
                    : voice.isUserSpeaking
                    ? 'bg-[#34d399] animate-pulse'
                    : 'bg-[#62776d]'
                }`}
              />
              <span className="text-slate-200">
                {isInitializing || voice.connectionStatus === 'connecting'
                  ? 'Connecting to Cloop...'
                  : voice.sessionCompleted || voice.isDrainingAudio
                  ? 'Cloop is wrapping up practice...'
                  : voice.isAiSpeaking
                  ? 'Cloop is speaking...'
                  : voice.isUserSpeaking
                  ? 'Listening to you...'
                  : 'Cloop is listening'}
              </span>
            </div>
          </div>

          {/* Two-Box Live Transcript: AI (left) + User (right) */}
          {showSubtitles && (
            <div className="w-full max-w-2xl grid grid-cols-2 gap-2.5 shrink-0">
              {/* AI Transcript Box (Left) */}
              <div className="min-h-[64px] max-h-32 sm:max-h-36 overflow-y-auto bg-[#14201a]/95 border border-[#1e2f25] rounded-2xl px-4 py-3 shadow-md">
                <div className="flex items-center gap-1.5 mb-1.5">
                  <span className={`w-2 h-2 rounded-full shrink-0 ${voice.isAiSpeaking ? 'bg-emerald-400 animate-pulse' : 'bg-[#3a5546]'}`} />
                  <span className="text-[10px] font-extrabold uppercase tracking-wider text-emerald-500">Cloop</span>
                </div>
                <p className="text-xs sm:text-sm font-semibold text-emerald-300 leading-snug break-words">
                  {voice.aiTranscript || 'Preparing your practice...'}
                </p>
              </div>

              {/* User Transcript Box (Right) */}
              <div className="min-h-[64px] max-h-32 sm:max-h-36 overflow-y-auto bg-[#181f1b]/95 border border-[#252f2a] rounded-2xl px-4 py-3 shadow-md">
                <div className="flex items-center gap-1.5 mb-1.5">
                  <span className={`w-2 h-2 rounded-full shrink-0 ${voice.isUserSpeaking ? 'bg-blue-400 animate-pulse' : 'bg-[#3a4550]'}`} />
                  <span className="text-[10px] font-extrabold uppercase tracking-wider text-blue-400">You</span>
                </div>
                <p className="text-xs sm:text-sm font-semibold text-slate-300 leading-snug break-words">
                  {voice.userTranscript || 'Start speaking...'}
                </p>
              </div>
            </div>
          )}

        </div>

        {/* Bottom Control Bar - ALWAYS PINNED & FULLY VISIBLE */}
        <div className="max-w-md mx-auto w-full flex items-center justify-center gap-4 z-30 shrink-0 sticky bottom-0 pt-2 pb-3 bg-gradient-to-t from-[#0e1612] via-[#0e1612]/95 to-transparent">
          {/* End Call / Finish */}
          <button
            type="button"
            onClick={handleEndCall}
            className="px-8 h-12 bg-red-600 hover:bg-red-700 active:scale-95 text-white font-extrabold text-xs rounded-full flex items-center justify-center gap-2 shadow-xl shadow-red-950/40 transition-all cursor-pointer select-none"
          >
            <PhoneOff className="w-4 h-4" />
            <span>Finish Practice</span>
          </button>
        </div>

      </div>
    </DashboardLayout>
  )
}

export default VoiceSessionView
