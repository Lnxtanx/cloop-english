import { useState, useRef, useCallback, useEffect } from 'react'

// ============================================================
// Types
// ============================================================

export interface VoiceSessionHookState {
  isConnected: boolean
  isAiSpeaking: boolean
  isUserSpeaking: boolean
  sessionTime: number
  questionCount: number
  error: string | null
  connectionStatus: 'disconnected' | 'connecting' | 'connected' | 'error'
  userTranscript: string
  aiTranscript: string
  sessionCompleted: {
    sessionId: number
    summary: string
    learnerDidWell: string
    oneThingToFix: string
    durationSeconds: number
  } | null
  micVolume: number
  aiVolume: number
}

interface VoiceMessage {
  type: string
  data?: string
  mimeType?: string
  message?: string
  speaker?: string
  questionCount?: number
  text?: string
  code?: number
  reason?: string
  sessionId?: number
  summary?: string
  learnerDidWell?: string
  oneThingToFix?: string
  durationSeconds?: number
}

// ============================================================
// Google Gemini Live AudioStreamer (Scheduled PCM16 Web Audio)
// ============================================================

class AudioStreamer {
  public context: AudioContext
  private sampleRate: number = 24000
  private scheduledTime: number = 0
  private gainNode: GainNode
  private isPlaying: boolean = false
  public onPlayChange?: (isPlaying: boolean) => void
  public onVolumeChange?: (volume: number) => void
  private activeSources: AudioBufferSourceNode[] = []

  constructor(context: AudioContext) {
    this.context = context
    this.gainNode = this.context.createGain()
    this.gainNode.connect(this.context.destination)
  }

  addPCM16(chunk: Uint8Array) {
    if (this.context.state === 'suspended') {
      this.context.resume().catch(() => {})
    }

    const float32 = new Float32Array(chunk.length / 2)
    const dataView = new DataView(chunk.buffer, chunk.byteOffset, chunk.byteLength)

    let sumSquares = 0
    for (let i = 0; i < chunk.length / 2; i++) {
      try {
        const int16 = dataView.getInt16(i * 2, true) // Little-endian
        const normalized = int16 < 0 ? int16 / 32768 : int16 / 32767
        float32[i] = normalized
        sumSquares += normalized * normalized
      } catch {
        // ignore bounds
      }
    }

    const rms = Math.sqrt(sumSquares / float32.length)
    this.onVolumeChange?.(Math.min(1, rms * 4))

    const audioBuffer = this.context.createBuffer(1, float32.length, this.sampleRate)
    audioBuffer.getChannelData(0).set(float32)

    const source = this.context.createBufferSource()
    source.buffer = audioBuffer
    source.connect(this.gainNode)

    const currentTime = this.context.currentTime
    if (this.scheduledTime < currentTime) {
      this.scheduledTime = currentTime + 0.04 // 40ms leeway
    }

    source.start(this.scheduledTime)
    this.scheduledTime += audioBuffer.duration
    this.activeSources.push(source)

    if (!this.isPlaying) {
      this.isPlaying = true
      this.onPlayChange?.(true)
    }

    source.onended = () => {
      this.activeSources = this.activeSources.filter((s) => s !== source)
      if (this.context.currentTime >= this.scheduledTime - 0.08) {
        this.isPlaying = false
        this.onPlayChange?.(false)
        this.onVolumeChange?.(0)
      }
    }
  }

  stop() {
    this.scheduledTime = 0
    this.activeSources.forEach((s) => {
      try {
        s.stop()
      } catch {}
    })
    this.activeSources = []
    this.isPlaying = false
    this.onPlayChange?.(false)
    this.onVolumeChange?.(0)
  }
}

// ============================================================
// Base64 helper
// ============================================================

function base64ToUint8Array(base64: string): Uint8Array {
  const binaryString = atob(base64)
  const bytes = new Uint8Array(binaryString.length)
  for (let i = 0; i < binaryString.length; i++) {
    bytes[i] = binaryString.charCodeAt(i)
  }
  return bytes
}

// ============================================================
// Hook: useVoiceSession
// ============================================================

export function useVoiceSession(
  sessionId: number | null,
  trackKey: string = 'interview_prep',
  chapterKey: string = 'getting_ready',
  mode: string = 'practice'
) {
  const [state, setState] = useState<VoiceSessionHookState>({
    isConnected: false,
    isAiSpeaking: false,
    isUserSpeaking: false,
    sessionTime: 0,
    questionCount: 0,
    error: null,
    connectionStatus: 'disconnected',
    userTranscript: '',
    aiTranscript: '',
    sessionCompleted: null,
    micVolume: 0,
    aiVolume: 0,
  })

  const wsRef = useRef<WebSocket | null>(null)
  const audioContextRef = useRef<AudioContext | null>(null)
  const audioStreamerRef = useRef<AudioStreamer | null>(null)
  const micStreamRef = useRef<MediaStream | null>(null)
  const processorRef = useRef<ScriptProcessorNode | null>(null)
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null)
  const isConnectingRef = useRef(false)

  // Timer: increment session time every second when connected
  useEffect(() => {
    if (state.isConnected) {
      timerRef.current = setInterval(() => {
        setState((prev) => ({ ...prev, sessionTime: prev.sessionTime + 1 }))
      }, 1000)
    } else {
      if (timerRef.current) clearInterval(timerRef.current)
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current)
    }
  }, [state.isConnected])

  // Clean up resources on unmount
  useEffect(() => {
    return () => {
      disconnect()
    }
  }, [])

  // Disconnect cleanly
  const disconnect = useCallback(() => {
    if (timerRef.current) clearInterval(timerRef.current)

    if (processorRef.current) {
      try {
        processorRef.current.disconnect()
      } catch {}
      processorRef.current = null
    }

    if (micStreamRef.current) {
      try {
        micStreamRef.current.getTracks().forEach((t) => t.stop())
      } catch {}
      micStreamRef.current = null
    }

    if (audioStreamerRef.current) {
      audioStreamerRef.current.stop()
      audioStreamerRef.current = null
    }

    if (audioContextRef.current) {
      try {
        audioContextRef.current.close()
      } catch {}
      audioContextRef.current = null
    }

    if (wsRef.current) {
      try {
        wsRef.current.close(1000, 'User left')
      } catch {}
      wsRef.current = null
    }

    setState((prev) => ({
      ...prev,
      isConnected: false,
      isAiSpeaking: false,
      isUserSpeaking: false,
      connectionStatus: 'disconnected',
      micVolume: 0,
      aiVolume: 0,
    }))
    isConnectingRef.current = false
  }, [])

  // Start microphone streaming (16kHz PCM16 Little-Endian)
  const startMicrophone = useCallback(async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          channelCount: 1,
          sampleRate: 16000,
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true,
        },
      })
      micStreamRef.current = stream

      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext
      const inputCtx = new AudioCtx({ sampleRate: 16000 })
      const source = inputCtx.createMediaStreamSource(stream)

      // ScriptProcessorNode for raw PCM extraction
      const processor = inputCtx.createScriptProcessor(4096, 1, 1)
      processorRef.current = processor

      processor.onaudioprocess = (e) => {
        const inputData = e.inputBuffer.getChannelData(0)

        // Calculate mic RMS volume for visualizer
        let sumSquares = 0
        for (let i = 0; i < inputData.length; i++) {
          sumSquares += inputData[i] * inputData[i]
        }
        const rms = Math.sqrt(sumSquares / inputData.length)
        const micVol = Math.min(1, rms * 5)
        const isSpeaking = micVol > 0.08

        setState((prev) => ({
          ...prev,
          micVolume: micVol,
          isUserSpeaking: isSpeaking,
        }))

        // Convert Float32 to 16-bit PCM (Little-Endian)
        const pcm16 = new Int16Array(inputData.length)
        for (let i = 0; i < inputData.length; i++) {
          const s = Math.max(-1, Math.min(1, inputData[i]))
          pcm16[i] = s < 0 ? s * 0x8000 : s * 0x7fff
        }

        // Base64 encode and send over WebSocket
        const uint8 = new Uint8Array(pcm16.buffer)
        let binary = ''
        const chunkSize = 8192
        for (let i = 0; i < uint8.length; i += chunkSize) {
          binary += String.fromCharCode.apply(null, Array.from(uint8.subarray(i, i + chunkSize)))
        }
        const base64Audio = btoa(binary)

        if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
          wsRef.current.send(
            JSON.stringify({
              type: 'audio_chunk',
              data: base64Audio,
              mimeType: 'audio/pcm;rate=16000',
            })
          )
        }
      }

      source.connect(processor)
      processor.connect(inputCtx.destination)
    } catch (err: any) {
      console.error('[Voice Hook] Failed to start microphone:', err)
      setState((prev) => ({ ...prev, error: 'Microphone access denied: ' + err.message }))
    }
  }, [])

  // Connect to backend WebSocket proxy
  const connect = useCallback(async () => {
    if (!sessionId) {
      setState((prev) => ({ ...prev, error: 'No session ID provided' }))
      return
    }

    if (isConnectingRef.current || wsRef.current) return
    isConnectingRef.current = true

    setState((prev) => ({
      ...prev,
      connectionStatus: 'connecting',
      error: null,
      sessionTime: 0,
      userTranscript: '',
      aiTranscript: '',
      sessionCompleted: null,
    }))

    try {
      // 1. Initialise output AudioContext (24kHz for Gemini Aoede voice)
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext
      const outCtx = new AudioCtx({ sampleRate: 24000 })
      audioContextRef.current = outCtx

      const streamer = new AudioStreamer(outCtx)
      streamer.onPlayChange = (isPlaying) => {
        setState((prev) => ({ ...prev, isAiSpeaking: isPlaying }))
      }
      streamer.onVolumeChange = (vol) => {
        setState((prev) => ({ ...prev, aiVolume: vol }))
      }
      audioStreamerRef.current = streamer

      // 2. Build WebSocket URL
      const token = localStorage.getItem('cloop_token') || ''
      const isLocalhost = window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1'
      const wsHost = isLocalhost ? 'localhost:4000' : 'api.cloopapp.com'
      const wsProtocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:'
      const wsUrl = `${wsProtocol}//${wsHost}/ws/voice?sessionId=${sessionId}&token=${token}&trackKey=${encodeURIComponent(trackKey)}&chapterKey=${encodeURIComponent(chapterKey)}&mode=${encodeURIComponent(mode)}`

      console.log(`🔌 [Voice Hook] Connecting to ${wsUrl}...`)
      const ws = new WebSocket(wsUrl)
      wsRef.current = ws

      ws.onopen = () => {
        console.log(`✅ [Voice Hook] WebSocket connected for session ${sessionId}`)
        setState((prev) => ({
          ...prev,
          isConnected: true,
          connectionStatus: 'connected',
          error: null,
        }))
        isConnectingRef.current = false

        // Start microphone
        startMicrophone()
      }

      ws.onmessage = (event) => {
        try {
          const msg: VoiceMessage = JSON.parse(event.data)

          // Audio output chunk from tutor
          if (msg.type === 'audio' && msg.data) {
            const pcmBytes = base64ToUint8Array(msg.data)
            if (audioStreamerRef.current) {
              audioStreamerRef.current.addPCM16(pcmBytes)
            }
          }

          // Live tutor transcript
          if (msg.type === 'ai_transcript' && msg.text) {
            setState((prev) => ({ ...prev, aiTranscript: msg.text || '' }))
          }

          // Live user transcript
          if (msg.type === 'user_live_transcript' && msg.text) {
            setState((prev) => ({ ...prev, userTranscript: msg.text || '' }))
          }

          // Turn complete
          if (msg.type === 'turn_complete') {
            setState((prev) => ({
              ...prev,
              questionCount: msg.questionCount || prev.questionCount,
              aiTranscript: msg.text || prev.aiTranscript,
            }))
          }

          // Interruption
          if (msg.type === 'interrupted') {
            if (audioStreamerRef.current) {
              audioStreamerRef.current.stop()
            }
          }

          // Session complete (Tutor ended session or user finished)
          if (msg.type === 'session_complete') {
            console.log('🎉 [Voice Hook] Session complete received!', msg)
            setState((prev) => ({
              ...prev,
              sessionCompleted: {
                sessionId: msg.sessionId || sessionId,
                summary: msg.summary || '',
                learnerDidWell: msg.learnerDidWell || '',
                oneThingToFix: msg.oneThingToFix || '',
                durationSeconds: msg.durationSeconds || prev.sessionTime,
              },
            }))
          }

          // Legacy assessment completed
          if (msg.type === 'assessment_completed') {
            setState((prev) => ({
              ...prev,
              sessionCompleted: {
                sessionId: msg.sessionId || sessionId,
                summary: 'Your speaking assessment is complete.',
                learnerDidWell: 'Good speaking flow.',
                oneThingToFix: 'Check the result page for details.',
                durationSeconds: prev.sessionTime,
              },
            }))
          }

          // Error from backend
          if (msg.type === 'error') {
            console.error('[Voice Hook] Error from backend:', msg.message)
            setState((prev) => ({ ...prev, error: msg.message || 'Server error' }))
          }
        } catch (err) {
          console.error('[Voice Hook] Error parsing WS message:', err)
        }
      }

      ws.onerror = (event) => {
        console.error('[Voice Hook] WebSocket error:', event)
        setState((prev) => ({
          ...prev,
          error: 'Connection error. Please check your network.',
          connectionStatus: 'error',
        }))
        isConnectingRef.current = false
      }

      ws.onclose = (event) => {
        console.log(`🔌 [Voice Hook] WebSocket closed (code: ${event.code})`)
        setState((prev) => ({
          ...prev,
          isConnected: false,
          connectionStatus: prev.connectionStatus === 'connected' ? 'disconnected' : prev.connectionStatus,
        }))
        isConnectingRef.current = false
      }
    } catch (err: any) {
      console.error('[Voice Hook] Connection failed:', err)
      setState((prev) => ({
        ...prev,
        error: err.message || 'Failed to connect',
        connectionStatus: 'error',
      }))
      isConnectingRef.current = false
    }
  }, [sessionId, trackKey, chapterKey, mode, startMicrophone])

  // Trigger early wrap up
  const endSession = useCallback(() => {
    if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
      console.log('🛑 [Voice Hook] Requesting session wrap up...')
      wsRef.current.send(JSON.stringify({ type: 'end_session' }))
    }
  }, [])

  return {
    ...state,
    connect,
    disconnect,
    endSession,
  }
}
