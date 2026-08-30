import React, { useState, useEffect, useCallback, useRef } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { DashboardLayout } from '@/layouts/DashboardLayout'
import {
  Mic,
  MicOff,
  PhoneOff,
  Pause,
  Play,
  Volume2,
  VolumeX,
  Loader2,
  CheckCircle2,
  Sparkles,
  ArrowLeft,
  MessageSquare,
} from 'lucide-react'
import { createVoiceSession, type VoiceSession } from '@/lib/api/voice-sessions'
import { getTrack, getChapter } from '@/lib/course-catalog'
import { useVoiceSession } from './hooks/useVoiceSession'

export const VoiceSessionView: React.FC = () => {
  const { trackKey, chapterKey } = useParams<{ trackKey: string; chapterKey: string }>()
  const navigate = useNavigate()

  const track = getTrack(trackKey || '')
  const chapter = getChapter(trackKey || '', chapterKey || '')

  const [session, setSession] = useState<VoiceSession | null>(null)
  const [micPermission, setMicPermission] = useState<'unknown' | 'granted' | 'denied'>('unknown')
  const [isInitializing, setIsInitializing] = useState(true)
  const [showSubtitles, setShowSubtitles] = useState(true)
  const [isMuted, setIsMuted] = useState(false)
  const [isPaused, setIsPaused] = useState(false)

  const voice = useVoiceSession(
    session?.id ?? null,
    trackKey || 'interview_prep',
    chapterKey || 'getting_ready',
    'practice'
  )

  // 1. Check microphone permission & create session
  useEffect(() => {
    let isMounted = true

    async function initSession() {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
        stream.getTracks().forEach((t) => t.stop())
        if (isMounted) setMicPermission('granted')

        // Create new session in backend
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
        console.error('[VoiceSession] Initialization failed:', err)
        if (isMounted) {
          setMicPermission('denied')
          setIsInitializing(false)
        }
      }
    }

    initSession()

    return () => {
      isMounted = false
    }
  }, [trackKey, chapterKey])

  // 2. Connect WebSocket once session is created
  useEffect(() => {
    if (session?.id && !voice.isConnected && voice.connectionStatus === 'disconnected') {
      voice.connect()
    }
  }, [session?.id, voice.isConnected, voice.connectionStatus, voice.connect])

  // 3. Auto-navigate when AI completes the session
  useEffect(() => {
    if (voice.sessionCompleted && session?.id) {
      console.log('🎯 Tutor concluded the session. Navigating to summary...')
      setTimeout(() => {
        voice.disconnect()
        navigate(`/assessment/${trackKey}/${chapterKey}/result/${session.id}`)
      }, 1000)
    }
  }, [voice.sessionCompleted, session?.id, trackKey, chapterKey, navigate, voice])

  // Manual end call
  const handleEndCall = useCallback(() => {
    if (!session) return
    voice.endSession()
    setTimeout(() => {
      voice.disconnect()
      navigate(`/assessment/${trackKey}/${chapterKey}/result/${session.id}`)
    }, 1200)
  }, [session, voice, trackKey, chapterKey, navigate])

  return (
    <DashboardLayout title={chapter?.title || 'Speaking Practice'} mainClassName="flex-1 p-0 overflow-hidden">
      <div className="h-full w-full bg-[#12131A] text-white flex flex-col justify-between p-6 sm:p-10 select-none font-['Inter',sans-serif] relative overflow-hidden">
        
        {/* Subtle background glow effect */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-indigo-600/10 rounded-full blur-3xl pointer-events-none" />

        {/* Top Bar: Chapter Title + Subtitle Toggle */}
        <div className="max-w-3xl mx-auto w-full flex items-center justify-between z-10">
          <button
            onClick={() => navigate(`/assessment/${trackKey}`)}
            className="inline-flex items-center gap-2 text-xs font-bold text-gray-400 hover:text-white transition px-3 py-1.5 rounded-full bg-white/5 border border-white/10 cursor-pointer backdrop-blur-md"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Leave Session</span>
          </button>

          <div className="text-center">
            <span className="text-xs font-bold text-indigo-400 uppercase tracking-widest">
              {track?.name}
            </span>
            <h2 className="text-sm sm:text-base font-extrabold text-white truncate max-w-[200px] sm:max-w-xs">
              {chapter?.title}
            </h2>
          </div>

          <button
            onClick={() => setShowSubtitles((prev) => !prev)}
            className={`inline-flex items-center gap-1.5 text-xs font-bold px-3 py-1.5 rounded-full border transition cursor-pointer backdrop-blur-md ${
              showSubtitles
                ? 'bg-white/15 border-white/30 text-white'
                : 'bg-white/5 border-white/10 text-gray-400'
            }`}
          >
            <MessageSquare className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Subtitles</span>
          </button>
        </div>

        {/* Center: Dynamic Audio Visualizer & State Orb */}
        <div className="max-w-md mx-auto w-full flex flex-col items-center justify-center space-y-8 z-10 py-10">
          
          {/* Main Visualizer Orb */}
          <div className="relative flex items-center justify-center">
            {/* Pulsing ring 1 */}
            <div
              className={`absolute rounded-full transition-all duration-300 pointer-events-none ${
                voice.isAiSpeaking
                  ? 'w-64 h-64 bg-indigo-500/20 animate-ping'
                  : voice.isUserSpeaking
                  ? 'w-64 h-64 bg-emerald-500/20 animate-ping'
                  : 'w-48 h-48 bg-white/5'
              }`}
            />

            {/* Pulsing ring 2 */}
            <div
              className={`absolute rounded-full transition-all duration-500 pointer-events-none ${
                voice.isAiSpeaking
                  ? 'w-52 h-52 bg-indigo-500/30'
                  : voice.isUserSpeaking
                  ? 'w-52 h-52 bg-emerald-500/30'
                  : 'w-40 h-40 bg-white/5'
              }`}
            />

            {/* Core Orb */}
            <div
              className={`w-36 h-36 rounded-full flex flex-col items-center justify-center shadow-2xl transition-all duration-300 z-10 ${
                voice.isAiSpeaking
                  ? 'bg-gradient-to-tr from-indigo-600 via-indigo-500 to-purple-500 shadow-indigo-500/50 scale-105'
                  : voice.isUserSpeaking
                  ? 'bg-gradient-to-tr from-emerald-600 via-emerald-500 to-teal-400 shadow-emerald-500/50 scale-105'
                  : 'bg-gradient-to-tr from-gray-800 to-gray-900 border border-white/10 shadow-black/60'
              }`}
            >
              {isInitializing || voice.connectionStatus === 'connecting' ? (
                <Loader2 className="w-10 h-10 text-white animate-spin" />
              ) : voice.isAiSpeaking ? (
                <Volume2 className="w-10 h-10 text-white animate-pulse" />
              ) : voice.isUserSpeaking ? (
                <Mic className="w-10 h-10 text-white animate-bounce" />
              ) : (
                <Mic className="w-10 h-10 text-gray-400" />
              )}
            </div>
          </div>

          {/* Status Label (Clean & Simple) */}
          <div className="text-center space-y-1">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/5 border border-white/10 text-xs font-bold tracking-wide backdrop-blur-md">
              <span
                className={`w-2 h-2 rounded-full ${
                  voice.isAiSpeaking
                    ? 'bg-indigo-400 animate-pulse'
                    : voice.isUserSpeaking
                    ? 'bg-emerald-400 animate-pulse'
                    : 'bg-gray-400'
                }`}
              />
              <span>
                {isInitializing || voice.connectionStatus === 'connecting'
                  ? 'Connecting to Ravi...'
                  : voice.isAiSpeaking
                  ? 'Ravi is speaking'
                  : voice.isUserSpeaking
                  ? 'You are speaking'
                  : 'Ravi is listening'}
              </span>
            </div>

            <p className="text-xs text-gray-400 pt-1">
              Speak naturally into your microphone.
            </p>
          </div>

          {/* Optional Live Subtitle Box */}
          {showSubtitles && (
            <div className="w-full min-h-[70px] bg-black/40 border border-white/10 rounded-2xl p-4 text-center backdrop-blur-md transition-all flex items-center justify-center">
              <p className="text-sm font-medium text-gray-200 leading-relaxed max-w-sm">
                {voice.isAiSpeaking
                  ? voice.aiTranscript || '...'
                  : voice.userTranscript
                  ? `"${voice.userTranscript}"`
                  : 'Waiting for speech...'}
              </p>
            </div>
          )}

        </div>

        {/* Bottom Control Bar: Mute, Finish */}
        <div className="max-w-md mx-auto w-full flex items-center justify-center gap-6 z-10 pb-4">
          {/* Finish / Hang up button */}
          <button
            onClick={handleEndCall}
            className="px-8 h-14 bg-red-600 hover:bg-red-700 text-white font-extrabold text-sm rounded-full flex items-center justify-center gap-2.5 shadow-xl shadow-red-600/30 transition-all transform hover:scale-105 active:scale-95 cursor-pointer"
          >
            <PhoneOff className="w-5 h-5" />
            <span>Finish Practice</span>
          </button>
        </div>

      </div>
    </DashboardLayout>
  )
}

export default VoiceSessionView
