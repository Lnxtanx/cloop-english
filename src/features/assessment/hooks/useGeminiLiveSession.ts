import { useState, useRef, useCallback, useEffect } from "react";

// ============================================================
// Types
// ============================================================

export interface GeminiLiveSessionState {
  isConnected: boolean;
  isAiSpeaking: boolean;
  isUserSpeaking: boolean;
  sessionTime: number;
  questionCount: number;
  error: string | null;
  connectionStatus: "disconnected" | "connecting" | "connected" | "error";
  assessmentCompleted: { sessionId: number; overallScore: number; cefrLevel: string } | null;
}

interface GeminiMessage {
  type: string;
  data?: string;
  mimeType?: string;
  message?: string;
  speaker?: string;
  questionCount?: number;
  code?: number;
  reason?: string;
  sessionId?: number;
  overallScore?: number;
  cefrLevel?: string;
}

// ============================================================
// Google Gemini Live AudioStreamer (Official Spec Implementation)
// ============================================================

class AudioStreamer {
  public context: AudioContext;
  private sampleRate: number = 24000;
  private scheduledTime: number = 0;
  private gainNode: GainNode;
  private isPlaying: boolean = false;
  public onPlayChange?: (isPlaying: boolean) => void;
  private activeSources: AudioBufferSourceNode[] = [];

  constructor(context: AudioContext) {
    this.context = context;
    this.gainNode = this.context.createGain();
    this.gainNode.connect(this.context.destination);
  }

  addPCM16(chunk: Uint8Array) {
    if (this.context.state === "suspended") {
      this.context.resume().catch(() => {});
    }

    const float32 = new Float32Array(chunk.length / 2);
    const dataView = new DataView(chunk.buffer, chunk.byteOffset, chunk.byteLength);

    for (let i = 0; i < chunk.length / 2; i++) {
      try {
        const int16 = dataView.getInt16(i * 2, true); // Little-endian
        float32[i] = int16 < 0 ? int16 / 32768 : int16 / 32767;
      } catch {
        // ignore bounds
      }
    }

    const audioBuffer = this.context.createBuffer(1, float32.length, this.sampleRate);
    audioBuffer.getChannelData(0).set(float32);

    const source = this.context.createBufferSource();
    source.buffer = audioBuffer;
    source.connect(this.gainNode);

    const currentTime = this.context.currentTime;
    if (this.scheduledTime < currentTime) {
      this.scheduledTime = currentTime + 0.05; // 50ms buffer leeway
    }

    source.start(this.scheduledTime);
    this.scheduledTime += audioBuffer.duration;
    this.activeSources.push(source);

    if (!this.isPlaying) {
      this.isPlaying = true;
      this.onPlayChange?.(true);
    }

    source.onended = () => {
      this.activeSources = this.activeSources.filter((s) => s !== source);
      if (this.context.currentTime >= this.scheduledTime - 0.1) {
        this.isPlaying = false;
        this.onPlayChange?.(false);
      }
    };
  }

  stop() {
    this.scheduledTime = 0;
    this.activeSources.forEach((s) => {
      try {
        s.stop();
      } catch {
        // already stopped
      }
    });
    this.activeSources = [];
    this.isPlaying = false;
    this.onPlayChange?.(false);
  }
}

// ============================================================
// Helper Utilities
// ============================================================

function arrayBufferToBase64(buffer: ArrayBuffer): string {
  let binary = "";
  const bytes = new Uint8Array(buffer);
  const len = bytes.byteLength;
  for (let i = 0; i < len; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

function base64ToUint8Array(base64: string): Uint8Array {
  const binaryString = atob(base64);
  const bytes = new Uint8Array(binaryString.length);
  for (let i = 0; i < binaryString.length; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  return bytes;
}

function getWsUrl(): string {
  if (import.meta.env.VITE_API_BASE_URL) {
    const raw = (import.meta.env.VITE_API_BASE_URL as string).trim().replace(/\/$/, "");
    return raw.replace(/^https:\/\//i, "wss://").replace(/^http:\/\//i, "ws://").replace(/\/api$/i, "");
  }
  if (typeof window !== "undefined" && window.location.hostname.includes("cloopapp.com")) {
    return "wss://api.cloopapp.com";
  }
  return "ws://localhost:4000";
}

// ============================================================
// Main Hook: useGeminiLiveSession
// ============================================================

export function useGeminiLiveSession(sessionId: number | null) {
  const [state, setState] = useState<GeminiLiveSessionState>({
    isConnected: false,
    isAiSpeaking: false,
    isUserSpeaking: false,
    sessionTime: 0,
    questionCount: 0,
    error: null,
    connectionStatus: "disconnected",
    assessmentCompleted: null,
  });

  const wsRef = useRef<WebSocket | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const streamerRef = useRef<AudioStreamer | null>(null);
  const micStreamRef = useRef<MediaStream | null>(null);
  const workletNodeRef = useRef<AudioWorkletNode | null>(null);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const startTimeRef = useRef<number>(0);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const speakingCheckRef = useRef<ReturnType<typeof setInterval> | null>(null);

  /**
   * Connect to the Gemini Live proxy and start microphone capture
   */
  const connect = useCallback(async () => {
    if (!sessionId) return;

    setState((s) => ({ ...s, connectionStatus: "connecting", error: null }));

    try {
      // 1. Initialize AudioContext at 16kHz for mic, 24kHz for playback
      const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)({
        sampleRate: 16000,
      });

      if (audioCtx.state === "suspended") {
        await audioCtx.resume();
      }
      audioContextRef.current = audioCtx;

      // 2. Initialize official AudioStreamer
      const streamer = new AudioStreamer(audioCtx);
      streamer.onPlayChange = (isSpeaking) => {
        setState((s) => ({ ...s, isAiSpeaking: isSpeaking }));
      };
      streamerRef.current = streamer;

      // 3. Request user microphone with standard acoustic settings
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          sampleRate: 16000,
          channelCount: 1,
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true,
        },
      });
      micStreamRef.current = stream;

      // 4. Setup analyser for visualizer only (not for hard interruptions)
      const analyser = audioCtx.createAnalyser();
      analyser.fftSize = 256;
      analyserRef.current = analyser;

      const micSource = audioCtx.createMediaStreamSource(stream);
      micSource.connect(analyser);

      // 5. Setup AudioWorklet for capturing 16kHz PCM16 audio
      try {
        await audioCtx.audioWorklet.addModule("/audioWorklet.js");
        const workletNode = new AudioWorkletNode(audioCtx, "audio-capture-processor");
        micSource.connect(workletNode);
        workletNodeRef.current = workletNode;

        workletNode.port.onmessage = (event) => {
          if (event.data.type === "audio_data" && wsRef.current?.readyState === WebSocket.OPEN) {
            const pcm16Buffer = event.data.pcm16;
            const base64 = arrayBufferToBase64(pcm16Buffer);
            wsRef.current.send(
              JSON.stringify({
                type: "audio_chunk",
                data: base64,
                mimeType: "audio/pcm;rate=16000",
              })
            );
          }
        };
      } catch (workletErr) {
        console.warn("[GeminiLive] AudioWorklet not available, using ScriptProcessor fallback:", workletErr);
        const scriptNode = audioCtx.createScriptProcessor(2048, 1, 1);
        micSource.connect(scriptNode);

        scriptNode.onaudioprocess = (e) => {
          if (wsRef.current?.readyState !== WebSocket.OPEN) return;
          const input = e.inputBuffer.getChannelData(0);
          const pcm16 = new Int16Array(input.length);
          for (let i = 0; i < input.length; i++) {
            const s = Math.max(-1, Math.min(1, input[i]));
            pcm16[i] = s < 0 ? s * 0x8000 : s * 0x7FFF;
          }
          const base64 = arrayBufferToBase64(pcm16.buffer);
          wsRef.current!.send(
            JSON.stringify({
              type: "audio_chunk",
              data: base64,
              mimeType: "audio/pcm;rate=16000",
            })
          );
        };
      }

      // 6. Monitor visualizer amplitude
      speakingCheckRef.current = setInterval(() => {
        if (!analyserRef.current) return;
        const dataArray = new Uint8Array(analyserRef.current.frequencyBinCount);
        analyserRef.current.getByteFrequencyData(dataArray);
        const avg = dataArray.reduce((a, b) => a + b, 0) / dataArray.length;
        const isSpeaking = avg > 20;

        setState((s) => {
          if (s.isUserSpeaking !== isSpeaking) {
            return { ...s, isUserSpeaking: isSpeaking };
          }
          return s;
        });
      }, 100);

      // 7. Connect WebSocket to backend proxy
      const token = localStorage.getItem("cloop_token");
      const wsUrl = `${getWsUrl()}/ws/assessment?sessionId=${sessionId}&token=${token}`;
      const ws = new WebSocket(wsUrl);
      wsRef.current = ws;

      ws.onopen = () => {
        console.log("[GeminiLive] WebSocket connected to backend proxy");
      };

      ws.onmessage = (event) => {
        try {
          const msg: GeminiMessage = JSON.parse(event.data);

          switch (msg.type) {
            case "setup_complete":
              setState((s) => ({
                ...s,
                isConnected: true,
                connectionStatus: "connected",
              }));
              startTimeRef.current = Date.now();
              timerRef.current = setInterval(() => {
                const elapsed = Math.floor((Date.now() - startTimeRef.current) / 1000);
                setState((s) => ({ ...s, sessionTime: elapsed }));
              }, 1000);
              break;

            case "audio":
              if (msg.data && streamerRef.current) {
                const pcmBytes = base64ToUint8Array(msg.data);
                streamerRef.current.addPCM16(pcmBytes);
              }
              break;

            case "turn_complete":
              setState((s) => ({
                ...s,
                questionCount: msg.questionCount || s.questionCount,
              }));
              break;

            case "assessment_completed":
              console.log("[GeminiLive] Assessment completed natively by Eva:", msg);
              setState((s) => ({
                ...s,
                assessmentCompleted: {
                  sessionId: msg.sessionId || sessionId || 0,
                  overallScore: msg.overallScore || 0,
                  cefrLevel: msg.cefrLevel || "B2",
                },
              }));
              break;

            case "interrupted":
              if (streamerRef.current) {
                streamerRef.current.stop();
              }
              break;

            case "error":
              console.error("[GeminiLive] Server error:", msg.message);
              setState((s) => ({ ...s, error: msg.message || "Connection error" }));
              break;

            case "gemini_disconnected":
              console.log("[GeminiLive] Gemini disconnected:", msg.code, msg.reason);
              break;
          }
        } catch (err) {
          console.error("[GeminiLive] Message handling error:", err);
        }
      };

      ws.onerror = (err) => {
        console.error("[GeminiLive] WebSocket error:", err);
        setState((s) => ({ ...s, connectionStatus: "error", error: "WebSocket connection failed" }));
      };

      ws.onclose = (event) => {
        console.log("[GeminiLive] WebSocket closed:", event.code, event.reason);
        setState((s) => ({
          ...s,
          isConnected: false,
          connectionStatus: "disconnected",
        }));
      };
    } catch (err: any) {
      console.error("[GeminiLive] Failed to start live session:", err);
      setState((s) => ({
        ...s,
        connectionStatus: "error",
        error: err.message || "Microphone access failed",
      }));
    }
  }, [sessionId]);

  /**
   * Manually trigger Eva to finalize and submit evaluation immediately
   */
  const triggerEvaluation = useCallback(() => {
    if (wsRef.current?.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify({ type: "trigger_evaluation" }));
    }
  }, []);

  /**
   * Disconnect and cleanup all resources
   */
  const disconnect = useCallback(() => {
    if (timerRef.current) clearInterval(timerRef.current);
    if (speakingCheckRef.current) clearInterval(speakingCheckRef.current);

    if (streamerRef.current) {
      streamerRef.current.stop();
      streamerRef.current = null;
    }

    if (workletNodeRef.current) {
      workletNodeRef.current.disconnect();
      workletNodeRef.current = null;
    }

    if (micStreamRef.current) {
      micStreamRef.current.getTracks().forEach((t) => t.stop());
      micStreamRef.current = null;
    }

    if (audioContextRef.current) {
      audioContextRef.current.close().catch(() => {});
      audioContextRef.current = null;
    }

    if (wsRef.current) {
      if (wsRef.current.readyState === WebSocket.OPEN) {
        wsRef.current.send(JSON.stringify({ type: "end_session" }));
        wsRef.current.close();
      }
      wsRef.current = null;
    }

    setState({
      isConnected: false,
      isAiSpeaking: false,
      isUserSpeaking: false,
      sessionTime: 0,
      questionCount: 0,
      error: null,
      connectionStatus: "disconnected",
      assessmentCompleted: null,
    });
  }, []);

  useEffect(() => {
    return () => {
      disconnect();
    };
  }, [disconnect]);

  return {
    ...state,
    connect,
    disconnect,
    triggerEvaluation,
  };
}
