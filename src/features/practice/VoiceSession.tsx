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

  // 3. Auto-navigate when AI concludes session
  useEffect(() => {
    if (voice.sessionCompleted && session?.id) {
      console.log('🎯 Tutor concluded the session. Navigating to summary...')
      setTimeout(() => {
        voice.disconnect()
        navigate(`/assessment/${trackKey}/${chapterKey}/result/${session.id}`)
      }, 800)
    }
  }, [voice.sessionCompleted, session?.id, trackKey, chapterKey, navigate, voice])

  // Manual end call
  const handleEndCall = useCallback(() => {
    if (!session) return
    voice.endSession()
    setTimeout(() => {
      voice.disconnect()
      navigate(`/assessment/${trackKey}/${chapterKey}/result/${session.id}`)
    }, 1000)
  }, [session, voice, trackKey, chapterKey, navigate])

  return (
    <DashboardLayout title={chapter?.title || 'Voice Practice'} mainClassName="flex-1 flex flex-col h-full min-h-0 p-0 overflow-hidden">
      <div className="flex-1 flex flex-col justify-between p-6 sm:p-8 bg-[#090A0F] text-white select-none font-['Inter',sans-serif] relative overflow-hidden">
        
        {/* Subtle dynamic backdrop glow */}
        <div
          className={`absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[550px] h-[550px] rounded-full blur-3xl pointer-events-none transition-all duration-700 ${
            voice.isAiSpeaking
              ? 'bg-purple-600/15 scale-125'
              : voice.isUserSpeaking
              ? 'bg-emerald-600/15 scale-125'
              : 'bg-indigo-600/5 scale-100'
          }`}
        />

        {/* Top Minimal Bar */}
        <div className="max-w-3xl mx-auto w-full flex items-center justify-between z-10 shrink-0">
          <button
            onClick={() => navigate(`/assessment/${trackKey || ''}`)}
            className="w-10 h-10 rounded-full bg-white/5 hover:bg-white/15 border border-white/10 flex items-center justify-center text-zinc-300 hover:text-white transition cursor-pointer backdrop-blur-md"
            title="Leave Session"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>

          <div className="text-center">
            <h2 className="text-sm sm:text-base font-bold text-white tracking-tight">
              {chapter?.title || track?.name || 'Live Voice Practice'}
            </h2>
          </div>

          <button
            onClick={() => setShowSubtitles((prev) => !prev)}
            className={`w-10 h-10 rounded-full border flex items-center justify-center transition cursor-pointer backdrop-blur-md ${
              showSubtitles
                ? 'bg-purple-600/40 border-purple-400 text-white'
                : 'bg-white/5 border-white/10 text-zinc-400 hover:text-white'
            }`}
            title="Toggle Subtitles"
          >
            <MessageSquare className="w-4 h-4" />
          </button>
        </div>

        {/* Center: Dynamic Animated Waveform Visualizer */}
        <div className="flex-1 flex flex-col items-center justify-center space-y-8 z-10 py-6 min-h-0">
          
          {/* Main Visualizer Stage */}
          <div className="relative flex items-center justify-center w-64 h-64">
            
            {/* Ambient pulsating rings */}
            <div
              className={`absolute rounded-full transition-all duration-500 pointer-events-none ${
                voice.isAiSpeaking
                  ? 'w-60 h-60 bg-purple-500/20 animate-ping'
                  : voice.isUserSpeaking
                  ? 'w-60 h-60 bg-emerald-500/20 animate-ping'
                  : 'w-48 h-48 bg-white/5'
              }`}
            />

            {/* Glowing Core Sphere */}
            <div
              className={`w-36 h-36 rounded-full flex flex-col items-center justify-center shadow-2xl transition-all duration-300 z-10 ${
                voice.isAiSpeaking
                  ? 'bg-gradient-to-tr from-purple-700 via-purple-600 to-indigo-500 shadow-purple-500/50 scale-105'
                  : voice.isUserSpeaking
                  ? 'bg-gradient-to-tr from-emerald-600 via-emerald-500 to-teal-400 shadow-emerald-500/50 scale-105'
                  : 'bg-gradient-to-tr from-zinc-800 to-zinc-900 border border-zinc-700/60 shadow-black/80'
              }`}
            >
              {isInitializing || voice.connectionStatus === 'connecting' ? (
                <Loader2 className="w-9 h-9 text-white animate-spin" />
              ) : voice.isAiSpeaking ? (
                <Volume2 className="w-9 h-9 text-white animate-pulse" />
              ) : (
                <Mic className={`w-9 h-9 ${voice.isUserSpeaking ? 'text-white' : 'text-zinc-400'}`} />
              )}
            </div>

            {/* 20 Animated Waveform Bars Dancing in Orbit/Wave */}
            <div className="absolute inset-0 flex items-center justify-center gap-1.5 pointer-events-none">
              {voice.frequencyData.slice(0, 16).map((val, i) => {
                const active = voice.isAiSpeaking || voice.isUserSpeaking
                const height = active ? Math.max(12, val * 120) : 6
                return (
                  <div
                    key={i}
                    className={`w-1 rounded-full transition-all duration-75 ${
                      voice.isAiSpeaking
                        ? 'bg-gradient-to-t from-purple-500 to-indigo-300 shadow-xs shadow-purple-400'
                        : voice.isUserSpeaking
                        ? 'bg-gradient-to-t from-emerald-500 to-teal-200 shadow-xs shadow-emerald-400'
                        : 'bg-zinc-700'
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
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/5 border border-white/10 text-xs font-bold tracking-wide backdrop-blur-md">
              <span
                className={`w-2 h-2 rounded-full ${
                  voice.isAiSpeaking
                    ? 'bg-purple-400 animate-pulse'
                    : voice.isUserSpeaking
                    ? 'bg-emerald-400 animate-pulse'
                    : 'bg-zinc-500'
                }`}
              />
              <span>
                {isInitializing || voice.connectionStatus === 'connecting'
                  ? 'Connecting to Ravi...'
                  : voice.isAiSpeaking
                  ? 'Ravi is speaking...'
                  : voice.isUserSpeaking
                  ? 'Listening to you...'
                  : 'Ravi is listening'}
              </span>
            </div>
          </div>

          {/* Clean Subtitle Pill */}
          {showSubtitles && (
            <div className="w-full max-w-lg min-h-[50px] bg-black/40 border border-white/10 rounded-2xl px-5 py-3 text-center backdrop-blur-md flex items-center justify-center">
              <p className="text-xs sm:text-sm font-medium text-zinc-200 leading-relaxed">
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
            className="px-8 h-12 bg-red-600 hover:bg-red-700 active:scale-95 text-white font-extrabold text-xs rounded-full flex items-center justify-center gap-2 shadow-xl shadow-red-600/30 transition-all cursor-pointer"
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
