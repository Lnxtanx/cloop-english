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
  isDrainingAudio: boolean
  lowBalanceWarning: { remainingInr: number; message: string } | null
  quotaExhausted: boolean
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
  remaining_inr?: number
  balance_inr?: number
}

// ============================================================
// Helper Utilities (High-performance, Zero-GC-churn)
// ============================================================

function arrayBufferToBase64(buffer: ArrayBuffer): string {
  const bytes = new Uint8Array(buffer)
  let binary = ''
  const chunkSize = 0x8000 // 32KB chunks
  for (let i = 0; i < bytes.length; i += chunkSize) {
    binary += String.fromCharCode.apply(null, bytes.subarray(i, i + chunkSize) as any)
  }
  return btoa(binary)
}

function base64ToUint8Array(base64: string): Uint8Array {
  const binaryString = atob(base64)
  const len = binaryString.length
  const bytes = new Uint8Array(len)
  for (let i = 0; i < len; i++) {
    bytes[i] = binaryString.charCodeAt(i)
  }
  return bytes
}

function getWsUrl(): string {
  if (import.meta.env.VITE_API_BASE_URL) {
    const raw = (import.meta.env.VITE_API_BASE_URL as string).trim().replace(/\/$/, '')
    return raw.replace(/^https:\/\//i, 'wss://').replace(/^http:\/\//i, 'ws://').replace(/\/api$/i, '')
  }
  if (typeof window !== 'undefined' && window.location.hostname.includes('cloopapp.com')) {
    return 'wss://api.cloopapp.com'
  }
  return 'ws://localhost:4000'
}

// ============================================================
// Google Gemini Live AudioStreamer (Scheduled PCM16 Web Audio)
// ============================================================

class AudioStreamer {
  public context: AudioContext
  private sampleRate: number = 24000
  private scheduledTime: number = 0
  private gainNode: GainNode
  public analyserNode: AnalyserNode
  private isPlaying: boolean = false
  public onPlayChange?: (isPlaying: boolean) => void
  private activeSources: Set<AudioBufferSourceNode> = new Set()
  private stopTimeout: ReturnType<typeof setTimeout> | null = null
  private drainInterval: ReturnType<typeof setInterval> | null = null

  constructor(context: AudioContext) {
    this.context = context
    this.gainNode = this.context.createGain()
    this.analyserNode = this.context.createAnalyser()
    this.analyserNode.fftSize = 64

    this.gainNode.connect(this.analyserNode)
    this.analyserNode.connect(this.context.destination)
  }

  public getIsPlaying(): boolean {
    return this.isPlaying
  }

  addPCM16(chunk: Uint8Array) {
    if (this.context.state === 'suspended') {
      this.context.resume().catch(() => {})
    }

    const float32 = new Float32Array(chunk.length / 2)
    const dataView = new DataView(chunk.buffer, chunk.byteOffset, chunk.byteLength)

    for (let i = 0; i < chunk.length / 2; i++) {
      try {
        const int16 = dataView.getInt16(i * 2, true) // Little-endian
        float32[i] = int16 < 0 ? int16 / 32768 : int16 / 32767
      } catch {
        // ignore bounds
      }
    }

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
    this.activeSources.add(source)

    if (this.stopTimeout) {
      clearTimeout(this.stopTimeout)
      this.stopTimeout = null
    }

    if (!this.isPlaying) {
      this.isPlaying = true
      this.onPlayChange?.(true)
    }

    source.onended = () => {
      this.activeSources.delete(source)
      if (this.activeSources.size === 0 || this.context.currentTime >= this.scheduledTime - 0.08) {
        if (this.stopTimeout) clearTimeout(this.stopTimeout)
        // 250ms debounce grace window so consecutive chunks don't cause jitter
        this.stopTimeout = setTimeout(() => {
          if (this.activeSources.size === 0 || this.context.currentTime >= this.scheduledTime - 0.05) {
            this.isPlaying = false
            this.onPlayChange?.(false)
          }
        }, 250)
      }
    }
  }

  waitForDrain(timeoutMs: number = 8000): Promise<void> {
    return new Promise((resolve) => {
      if (this.drainInterval) {
        clearInterval(this.drainInterval)
        this.drainInterval = null
      }

      if (!this.isPlaying && this.activeSources.size === 0) {
        return resolve()
      }

      const startTime = Date.now()
      this.drainInterval = setInterval(() => {
        const hasFinishedPlayback =
          !this.isPlaying ||
          this.activeSources.size === 0 ||
          this.context.currentTime >= this.scheduledTime - 0.05
        const isTimedOut = Date.now() - startTime > timeoutMs

        if (hasFinishedPlayback || isTimedOut) {
          if (this.drainInterval) {
            clearInterval(this.drainInterval)
            this.drainInterval = null
          }
          this.isPlaying = false
          this.onPlayChange?.(false)
          resolve()
        }
      }, 100)
    })
  }

  stop() {
    if (this.stopTimeout) {
      clearTimeout(this.stopTimeout)
      this.stopTimeout = null
    }
    if (this.drainInterval) {
      clearInterval(this.drainInterval)
      this.drainInterval = null
    }
    this.scheduledTime = 0
    this.activeSources.forEach((s) => {
      try {
        s.stop()
      } catch {}
    })
    this.activeSources.clear()
    this.isPlaying = false
    this.onPlayChange?.(false)
  }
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
    isDrainingAudio: false,
    lowBalanceWarning: null,
    quotaExhausted: false,
  })

  const wsRef = useRef<WebSocket | null>(null)
  const audioContextRef = useRef<AudioContext | null>(null)
  const audioStreamerRef = useRef<AudioStreamer | null>(null)
  const micStreamRef = useRef<MediaStream | null>(null)
  const micAnalyserRef = useRef<AnalyserNode | null>(null)
  const scriptNodeRef = useRef<ScriptProcessorNode | null>(null)
  const workletNodeRef = useRef<AudioWorkletNode | null>(null)
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null)
  const vadIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null)
  const userSpeakingHangoverRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const isUserSpeakingRef = useRef(false)
  const isConnectingRef = useRef(false)
  const sessionCompletedRef = useRef(false)

  // Timer: increment session time once connected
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

  // Clean up all resources on unmount
  useEffect(() => {
    return () => {
      disconnect()
    }
  }, [])

  // Disconnect cleanly
  const disconnect = useCallback(() => {
    if (timerRef.current) clearInterval(timerRef.current)
    if (vadIntervalRef.current) clearInterval(vadIntervalRef.current)
    if (userSpeakingHangoverRef.current) clearTimeout(userSpeakingHangoverRef.current)

    if (workletNodeRef.current) {
      try {
        workletNodeRef.current.port.onmessage = null
        workletNodeRef.current.disconnect()
      } catch {}
      workletNodeRef.current = null
    }

    if (scriptNodeRef.current) {
      try {
        scriptNodeRef.current.onaudioprocess = null
        scriptNodeRef.current.disconnect()
      } catch {}
      scriptNodeRef.current = null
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
        wsRef.current.onopen = null
        wsRef.current.onmessage = null
        wsRef.current.onerror = null
        wsRef.current.onclose = null
        wsRef.current.close(1000, 'User left')
      } catch {}
      wsRef.current = null
    }

    isUserSpeakingRef.current = false
    isConnectingRef.current = false
    sessionCompletedRef.current = false

    setState((prev) => ({
      ...prev,
      isConnected: false,
      isAiSpeaking: false,
      isUserSpeaking: false,
      connectionStatus: 'disconnected',
    }))
  }, [])

  // Voice Activity Detection (VAD): checked at a low 10Hz frequency to save CPU
  // Only updates React state when speaking state actually transitions
  useEffect(() => {
    if (!state.isConnected) {
      if (vadIntervalRef.current) clearInterval(vadIntervalRef.current)
      return
    }

    vadIntervalRef.current = setInterval(() => {
      if (!micAnalyserRef.current) return

      // If AI is actively speaking through speakers, suppress user speaking detection to avoid echo
      if (audioStreamerRef.current?.getIsPlaying()) {
        if (isUserSpeakingRef.current) {
          isUserSpeakingRef.current = false
          setState((prev) => ({ ...prev, isUserSpeaking: false }))
        }
        return
      }

      const analyser = micAnalyserRef.current
      const data = new Uint8Array(analyser.frequencyBinCount)
      analyser.getByteFrequencyData(data)
      let sum = 0
      for (let i = 0; i < data.length; i++) {
        sum += data[i]
      }
      const avg = sum / (data.length * 255)

      if (avg > 0.06) {
        if (userSpeakingHangoverRef.current) {
          clearTimeout(userSpeakingHangoverRef.current)
          userSpeakingHangoverRef.current = null
        }
        if (!isUserSpeakingRef.current) {
          isUserSpeakingRef.current = true
          setState((prev) => ({ ...prev, isUserSpeaking: true }))
        }
      } else if (isUserSpeakingRef.current && !userSpeakingHangoverRef.current) {
        // 350ms hangover before declaring user finished speaking
        userSpeakingHangoverRef.current = setTimeout(() => {
          isUserSpeakingRef.current = false
          userSpeakingHangoverRef.current = null
          setState((prev) => ({ ...prev, isUserSpeaking: false }))
        }, 350)
      }
    }, 100)

    return () => {
      if (vadIntervalRef.current) clearInterval(vadIntervalRef.current)
      if (userSpeakingHangoverRef.current) clearTimeout(userSpeakingHangoverRef.current)
    }
  }, [state.isConnected])

  // Frequency bands reader for visualizer (reads on-demand, zero React re-renders)
  const getFrequencyData = useCallback((): number[] => {
    const bands = new Array(16).fill(0)
    if (audioStreamerRef.current && audioStreamerRef.current.getIsPlaying()) {
      const analyser = audioStreamerRef.current.analyserNode
      const data = new Uint8Array(analyser.frequencyBinCount)
      analyser.getByteFrequencyData(data)
      for (let i = 0; i < 16; i++) {
        const idx = Math.floor((i / 16) * data.length)
        bands[i] = data[idx] / 255
      }
      return bands
    }
    if (micAnalyserRef.current && isUserSpeakingRef.current) {
      const analyser = micAnalyserRef.current
      const data = new Uint8Array(analyser.frequencyBinCount)
      analyser.getByteFrequencyData(data)
      for (let i = 0; i < 16; i++) {
        const idx = Math.floor((i / 16) * data.length)
        bands[i] = data[idx] / 255
      }
      return bands
    }
    return bands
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
      // 1. Initialise AudioContext
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext
      const audioCtx = new AudioCtx({ sampleRate: 16000 })
      if (audioCtx.state === 'suspended') {
        await audioCtx.resume()
      }
      audioContextRef.current = audioCtx

      // 2. Initialise AudioStreamer
      const streamer = new AudioStreamer(audioCtx)
      streamer.onPlayChange = (isPlaying) => {
        setState((prev) => (prev.isAiSpeaking === isPlaying ? prev : { ...prev, isAiSpeaking: isPlaying }))
      }
      audioStreamerRef.current = streamer

      // 3. Setup user microphone
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          sampleRate: 16000,
          channelCount: 1,
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true,
        },
      })
      micStreamRef.current = stream

      const micSource = audioCtx.createMediaStreamSource(stream)
      const micAnalyser = audioCtx.createAnalyser()
      micAnalyser.fftSize = 64
      micSource.connect(micAnalyser)
      micAnalyserRef.current = micAnalyser

      // 4. Setup AudioWorklet / ScriptProcessor for PCM16 capture
      try {
        await audioCtx.audioWorklet.addModule('/audioWorklet.js')
        const workletNode = new AudioWorkletNode(audioCtx, 'audio-capture-processor')
        micSource.connect(workletNode)
        workletNodeRef.current = workletNode

        workletNode.port.onmessage = (event) => {
          if (event.data.type === 'audio_data' && wsRef.current?.readyState === WebSocket.OPEN) {
            const pcm16Buffer = event.data.pcm16
            const base64 = arrayBufferToBase64(pcm16Buffer)
            wsRef.current.send(
              JSON.stringify({
                type: 'audio_chunk',
                data: base64,
                mimeType: 'audio/pcm;rate=16000',
              })
            )
          }
        }
      } catch {
        // Fallback to ScriptProcessorNode
        const scriptNode = audioCtx.createScriptProcessor(2048, 1, 1)
        micSource.connect(scriptNode)
        scriptNode.connect(audioCtx.destination)
        scriptNodeRef.current = scriptNode

        scriptNode.onaudioprocess = (e) => {
          if (wsRef.current?.readyState !== WebSocket.OPEN) return
          const input = e.inputBuffer.getChannelData(0)
          const pcm16 = new Int16Array(input.length)
          for (let i = 0; i < input.length; i++) {
            const s = Math.max(-1, Math.min(1, input[i]))
            pcm16[i] = s < 0 ? s * 0x8000 : s * 0x7fff
          }
          const base64 = arrayBufferToBase64(pcm16.buffer)
          wsRef.current.send(
            JSON.stringify({
              type: 'audio_chunk',
              data: base64,
              mimeType: 'audio/pcm;rate=16000',
            })
          )
        }
      }

      // 5. Connect WebSocket to backend proxy
      const token = localStorage.getItem('cloop_token') || ''
      const baseUrl = getWsUrl()
      const wsUrl = `${baseUrl}/ws/assessment?sessionId=${sessionId}&token=${token}&trackKey=${encodeURIComponent(trackKey)}&chapterKey=${encodeURIComponent(chapterKey)}&mode=${encodeURIComponent(mode)}`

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
            setState((prev) => (prev.aiTranscript === msg.text ? prev : { ...prev, aiTranscript: msg.text || '' }))
          }

          // Live user transcript
          if (msg.type === 'user_live_transcript' && msg.text) {
            setState((prev) => (prev.userTranscript === msg.text ? prev : { ...prev, userTranscript: msg.text || '' }))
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
          if (msg.type === 'session_complete' || msg.type === 'end_session' || msg.type === 'session_ended') {
            if (!sessionCompletedRef.current) {
              sessionCompletedRef.current = true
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
          }

          // Low balance warning mid-session
          if (msg.type === 'low_balance_warning') {
            setState((prev) => ({
              ...prev,
              lowBalanceWarning: {
                remainingInr: Number(msg.remaining_inr ?? 0),
                message: msg.message || 'Low wallet balance — this session may pause soon.',
              },
            }))
          }

          // Hard mid-session wallet exhaustion cutoff
          if (msg.type === 'session_quota_exhausted') {
            setState((prev) => ({
              ...prev,
              quotaExhausted: true,
              error: msg.message || 'Insufficient wallet balance. Please top up to continue.',
              isConnected: false,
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
  }, [sessionId, trackKey, chapterKey, mode])

  // Trigger early wrap up
  const endSession = useCallback(() => {
    if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
      console.log('🛑 [Voice Hook] Requesting session wrap up...')
      wsRef.current.send(JSON.stringify({ type: 'end_session' }))
    }
  }, [])

  // Wait for queued AI audio buffers to drain completely so AI speech is never cut off
  const waitForAudioDrain = useCallback(async (timeoutMs: number = 8000): Promise<void> => {
    if (audioStreamerRef.current) {
      setState((prev) => ({ ...prev, isDrainingAudio: true }))
      try {
        await audioStreamerRef.current.waitForDrain(timeoutMs)
      } finally {
        setState((prev) => ({ ...prev, isDrainingAudio: false }))
      }
    }
  }, [])

  return {
    ...state,
    connect,
    disconnect,
    endSession,
    waitForAudioDrain,
    getFrequencyData,
  }
}
