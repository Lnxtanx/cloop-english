import React, { useState, useEffect, useCallback } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { DashboardLayout } from '@/layouts/DashboardLayout'
import {
  Mic,
  MicOff,
  PhoneOff,
  Volume2,
  Loader2,
  ArrowLeft,
  MessageSquare,
} from 'lucide-react'
import { createVoiceSession, type VoiceSession } from '@/lib/api/voice-sessions'
import { loginUser } from '@/lib/api/auth'
import { getTrack, getChapter } from '@/lib/course-catalog'
import { useVoiceSession } from './hooks/useVoiceSession'

export const VoiceSessionView: React.FC = () => {
  const { trackKey, chapterKey } = useParams<{ trackKey: string; chapterKey: string }>()
  const navigate = useNavigate()

  const track = getTrack(trackKey || '')
  const chapter = getChapter(trackKey || '', chapterKey || '')

  const [session, setSession] = useState<VoiceSession | null>(null)
  const [isInitializing, setIsInitializing] = useState(true)
  const [showSubtitles, setShowSubtitles] = useState(true)
  const [isMicMuted, setIsMicMuted] = useState(false)

  const voice = useVoiceSession(
    session?.id ?? null,
    trackKey || 'interview_prep',
    chapterKey || 'getting_ready',
    'practice'
  )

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
          'practice'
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
  }, [session?.id, voice.isConnected, voice.connectionStatus, voice.connect])

  // 3. Auto-navigate when AI concludes session — WAIT for full audio drain so speech is never cut off!
  useEffect(() => {
    if (voice.sessionCompleted && session?.id) {
      console.log('🎯 Tutor concluded the session. Waiting for audio playback to finish...')
      let isCancelled = false

      const drainAndNavigate = async () => {
        // Wait for all remaining queued AI speech chunks to play out through the speakers
        await voice.waitForAudioDrain(15000)
        if (isCancelled) return

        // 1.2s graceful pause after the tutor stops speaking before screen transitions
        setTimeout(() => {
          if (isCancelled) return
          voice.disconnect()
          navigate(`/assessment/${trackKey}/${chapterKey}/result/${session.id}`)
        }, 1200)
      }

      drainAndNavigate()

      return () => {
        isCancelled = true
      }
    }
  }, [voice.sessionCompleted, session?.id, trackKey, chapterKey, navigate, voice])

  // Manual end call
  const handleEndCall = useCallback(() => {
    if (!session) return
    voice.endSession()
    // Give tutor a moment to acknowledge or disconnect cleanly
    setTimeout(() => {
      voice.disconnect()
      navigate(`/assessment/${trackKey}/${chapterKey}/result/${session.id}`)
    }, 1500)
  }, [session, voice, trackKey, chapterKey, navigate])

  return (
    <DashboardLayout 
      title={track?.name || 'Voice Practice'} 
      hideBottomNav={true}
      mainClassName="flex-1 p-3.5 sm:p-6 md:p-8 flex flex-col justify-between overflow-hidden bg-[#0e1612]"
    >
      <div className="flex-1 flex flex-col justify-between max-w-2xl mx-auto w-full relative z-10 py-1 sm:py-2">
        
        {/* Glow backdrop behind visualizer */}
        <div
          className={`absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[350px] sm:w-[550px] h-[350px] sm:h-[550px] rounded-full blur-3xl pointer-events-none transition-all duration-700 ${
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
            <h2 className="text-xs sm:text-base font-bold text-white tracking-tight truncate">
              {chapter?.title || track?.name || 'Live Voice Practice'}
            </h2>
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

        {/* Center: Dynamic Animated Waveform Visualizer */}
        <div className="flex-1 flex flex-col items-center justify-center space-y-5 sm:space-y-8 z-10 py-3 sm:py-6 min-h-0">
          
          {/* Main Visualizer Stage */}
          <div className="relative flex items-center justify-center w-48 h-48 sm:w-64 sm:h-64">
            
            {/* Ambient pulsating rings */}
            <div
              className={`absolute rounded-full transition-all duration-500 pointer-events-none ${
                voice.isAiSpeaking
                  ? 'w-44 h-44 sm:w-60 sm:h-60 bg-emerald-500/20 animate-ping'
                  : voice.isUserSpeaking
                  ? 'w-44 h-44 sm:w-60 sm:h-60 bg-[#34d399]/25 animate-ping'
                  : 'w-36 h-36 sm:w-48 sm:h-48 bg-white/5'
              }`}
            />

            {/* Glowing Core Sphere */}
            <div
              className={`w-28 h-28 sm:w-36 sm:h-36 rounded-full flex flex-col items-center justify-center shadow-2xl transition-all duration-300 z-10 ${
                voice.isAiSpeaking
                  ? 'bg-gradient-to-tr from-emerald-600 via-teal-500 to-emerald-400 shadow-emerald-500/50 scale-105'
                  : voice.isUserSpeaking
                  ? 'bg-gradient-to-tr from-[#34d399] via-emerald-400 to-teal-300 shadow-[#34d399]/50 scale-105'
                  : 'bg-[#14201a] border border-[#233d2f] shadow-black/80'
              }`}
            >
              {isInitializing || voice.connectionStatus === 'connecting' ? (
                <Loader2 className="w-7 h-7 sm:w-9 sm:h-9 text-white animate-spin" />
              ) : voice.isAiSpeaking ? (
                <Volume2 className="w-7 h-7 sm:w-9 sm:h-9 text-white animate-pulse" />
              ) : (
                <Mic className={`w-7 h-7 sm:w-9 sm:h-9 ${voice.isUserSpeaking ? 'text-[#063321]' : 'text-zinc-400'}`} />
              )}
            </div>

            {/* 16 Animated Waveform Bars Dancing in Orbit/Wave */}
            <div className="absolute inset-0 flex items-center justify-center gap-1 sm:gap-1.5 pointer-events-none">
              {voice.frequencyData.slice(0, 16).map((val, i) => {
                const active = voice.isAiSpeaking || voice.isUserSpeaking
                const height = active ? Math.max(10, val * 100) : 5
                return (
                  <div
                    key={i}
                    className={`w-1 rounded-full transition-all duration-75 ${
                      voice.isAiSpeaking
                        ? 'bg-gradient-to-t from-emerald-500 to-teal-200 shadow-xs shadow-emerald-400'
                        : voice.isUserSpeaking
                        ? 'bg-gradient-to-t from-[#34d399] to-emerald-300 shadow-xs shadow-[#34d399]'
                        : 'bg-[#1e2f25]'
                    }`}
                    style={{
                      height: `${height}px`,
                      opacity: active ? 0.9 : 0.25,
                    }}
                  />
                )
              })}
            </div>
          </div>

          {/* Clean Status Pill */}
          <div className="text-center">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#14201a] border border-[#1e2f25] text-xs font-bold tracking-wide">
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

          {/* Clean Subtitle Pill */}
          {showSubtitles && (
            <div className="w-full max-w-lg min-h-[50px] bg-[#14201a]/90 border border-[#1e2f25] rounded-2xl px-5 py-3 text-center flex items-center justify-center shadow-md">
              <p className="text-xs sm:text-sm font-medium text-slate-200 leading-relaxed">
                {voice.isAiSpeaking
                  ? voice.aiTranscript || '...'
                  : voice.userTranscript
                  ? `"${voice.userTranscript}"`
                  : 'Speak into your microphone to practice...'}
              </p>
            </div>
          )}

        </div>

        {/* Bottom Control Bar */}
        <div className="max-w-md mx-auto w-full flex items-center justify-center gap-4 z-10 shrink-0 pb-2">
          {/* End Call / Finish */}
          <button
            onClick={handleEndCall}
            className="px-8 h-12 bg-red-600 hover:bg-red-700 active:scale-95 text-white font-extrabold text-xs rounded-full flex items-center justify-center gap-2 shadow-xl shadow-red-950/40 transition-all cursor-pointer"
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
