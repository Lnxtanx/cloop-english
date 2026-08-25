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
}

interface GeminiMessage {
  type: string;
  data?: string;
  mimeType?: string;
  message?: string;
  speaker?: string;
  questionCount?: number;
  code?: number;
}

// ============================================================
// Hook
// ============================================================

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

export function useGeminiLiveSession(sessionId: number | null) {
  const [state, setState] = useState<GeminiLiveSessionState>({
    isConnected: false,
    isAiSpeaking: false,
    isUserSpeaking: false,
    sessionTime: 0,
    questionCount: 0,
    error: null,
    connectionStatus: "disconnected",
  });

  const wsRef = useRef<WebSocket | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const micStreamRef = useRef<MediaStream | null>(null);
  const workletNodeRef = useRef<AudioWorkletNode | null>(null);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const startTimeRef = useRef<number>(0);
  const playbackQueueRef = useRef<AudioBuffer[]>([]);
  const isPlayingRef = useRef(false);
  const sourceNodeRef = useRef<AudioBufferSourceNode | null>(null);
  // Track user speaking via audio amplitude
  const analyserRef = useRef<AnalyserNode | null>(null);
  const speakingCheckRef = useRef<ReturnType<typeof setInterval> | null>(null);

  /**
   * Play queued audio buffers sequentially
   */
  const playNextBuffer = useCallback(() => {
    if (!audioContextRef.current || playbackQueueRef.current.length === 0) {
      isPlayingRef.current = false;
      setState(s => ({ ...s, isAiSpeaking: false }));
      return;
    }

    isPlayingRef.current = true;
    setState(s => ({ ...s, isAiSpeaking: true }));

    const buffer = playbackQueueRef.current.shift()!;
    const source = audioContextRef.current.createBufferSource();
    source.buffer = buffer;
    source.connect(audioContextRef.current.destination);
    sourceNodeRef.current = source;

    source.onended = () => {
      sourceNodeRef.current = null;
      playNextBuffer();
    };

    source.start();
  }, []);

  /**
   * Handle incoming audio from Gemini — decode and queue for playback
   */
  const handleAudioData = useCallback((base64Data: string, mimeType: string) => {
    if (!audioContextRef.current) return;

    try {
      const binaryString = atob(base64Data);
      const bytes = new Uint8Array(binaryString.length);
      for (let i = 0; i < binaryString.length; i++) {
        bytes[i] = binaryString.charCodeAt(i);
      }

      // Determine format from mimeType
      const isPcm = mimeType.includes("pcm") || mimeType.includes("raw");
      const sampleRate = mimeType.includes("24000") ? 24000 : 16000;

      if (audioContextRef.current.state === "suspended") {
        audioContextRef.current.resume().catch(() => {});
      }

      if (isPcm) {
        // PCM16 data — convert to AudioBuffer safely
        const buffer = bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength);
        const pcm16 = new Int16Array(buffer);
        const float32 = new Float32Array(pcm16.length);
        for (let i = 0; i < pcm16.length; i++) {
          float32[i] = pcm16[i] / 32768;
        }

        const audioBuffer = audioContextRef.current.createBuffer(1, float32.length, sampleRate);
        audioBuffer.getChannelData(0).set(float32);

        playbackQueueRef.current.push(audioBuffer);
        if (!isPlayingRef.current) {
          playNextBuffer();
        }
      } else {
        // Encoded audio (e.g., audio/mp3, audio/opus) — decode via AudioContext
        audioContextRef.current.decodeAudioData(
          bytes.buffer.slice(0),
          (decoded) => {
            playbackQueueRef.current.push(decoded);
            if (!isPlayingRef.current) {
              playNextBuffer();
            }
          },
          (err) => {
            console.warn("[GeminiLive] Audio decode error:", err);
          }
        );
      }
    } catch (err) {
      console.error("[GeminiLive] Error handling audio data:", err);
    }
  }, [playNextBuffer]);

  /**
   * Stop AI playback (for barge-in / interruption)
   */
  const interruptPlayback = useCallback(() => {
    playbackQueueRef.current = [];
    if (sourceNodeRef.current) {
      try { sourceNodeRef.current.stop(); } catch { /* already stopped */ }
      sourceNodeRef.current = null;
    }
    isPlayingRef.current = false;
    setState(s => ({ ...s, isAiSpeaking: false }));
  }, []);

  /**
   * Connect to the Gemini Live proxy and start microphone capture
   */
  const connect = useCallback(async () => {
    if (!sessionId) return;

    setState(s => ({ ...s, connectionStatus: "connecting", error: null }));

    try {
      // 1. Init AudioContext
      const audioCtx = new AudioContext({ sampleRate: 16000 });
      if (audioCtx.state === "suspended") {
        await audioCtx.resume();
      }
      audioContextRef.current = audioCtx;

      // 2. Request microphone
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

      // 3. Setup analyser for speaking detection
      const analyser = audioCtx.createAnalyser();
      analyser.fftSize = 512;
      analyserRef.current = analyser;

      const micSource = audioCtx.createMediaStreamSource(stream);
      micSource.connect(analyser);

      // 4. Setup AudioWorklet for capture
      try {
        await audioCtx.audioWorklet.addModule("/audioWorklet.js");
        const workletNode = new AudioWorkletNode(audioCtx, "audio-capture-processor");
        micSource.connect(workletNode);
        workletNodeRef.current = workletNode;

        // Handle PCM16 data from worklet
        workletNode.port.onmessage = (event) => {
          if (event.data.type === "audio_data" && wsRef.current?.readyState === WebSocket.OPEN) {
            const pcm16Buffer = event.data.pcm16;
            const base64 = arrayBufferToBase64(pcm16Buffer);
            wsRef.current.send(JSON.stringify({
              type: "audio_chunk",
              data: base64,
              mimeType: "audio/pcm;rate=16000",
            }));
          }
        };
      } catch (workletErr) {
        console.warn("[GeminiLive] AudioWorklet failed, using ScriptProcessor fallback:", workletErr);
        // Fallback: ScriptProcessorNode
        const scriptNode = audioCtx.createScriptProcessor(2048, 1, 1);
        micSource.connect(scriptNode);
        scriptNode.connect(audioCtx.destination);

        scriptNode.onaudioprocess = (e) => {
          if (wsRef.current?.readyState !== WebSocket.OPEN) return;
          const input = e.inputBuffer.getChannelData(0);
          const pcm16 = new Int16Array(input.length);
          for (let i = 0; i < input.length; i++) {
            const s = Math.max(-1, Math.min(1, input[i]));
            pcm16[i] = s < 0 ? s * 0x8000 : s * 0x7FFF;
          }
          const base64 = arrayBufferToBase64(pcm16.buffer);
          wsRef.current!.send(JSON.stringify({
            type: "audio_chunk",
            data: base64,
            mimeType: "audio/pcm;rate=16000",
          }));
        };
      }

      // 5. Monitor user speaking via analyser
      speakingCheckRef.current = setInterval(() => {
        if (!analyserRef.current) return;
        const dataArray = new Uint8Array(analyserRef.current.frequencyBinCount);
        analyserRef.current.getByteFrequencyData(dataArray);
        const avg = dataArray.reduce((a, b) => a + b, 0) / dataArray.length;
        const isSpeaking = avg > 15; // threshold

        setState(s => {
          if (s.isUserSpeaking !== isSpeaking) {
            // If user starts speaking while AI is playing, interrupt
            if (isSpeaking && s.isAiSpeaking) {
              interruptPlayback();
            }
            return { ...s, isUserSpeaking: isSpeaking };
          }
          return s;
        });
      }, 100);

      // 6. Connect WebSocket to backend proxy
      const token = localStorage.getItem("cloop_token");
      const wsUrl = `${getWsUrl()}/ws/assessment?sessionId=${sessionId}&token=${token}`;
      const ws = new WebSocket(wsUrl);
      wsRef.current = ws;

      ws.onopen = () => {
        console.log("[GeminiLive] WebSocket connected");
      };

      ws.onmessage = (event) => {
        try {
          const msg: GeminiMessage = JSON.parse(event.data);

          switch (msg.type) {
            case "setup_complete":
              setState(s => ({
                ...s,
                isConnected: true,
                connectionStatus: "connected",
              }));
              startTimeRef.current = Date.now();
              // Start session timer
              timerRef.current = setInterval(() => {
                const elapsed = Math.floor((Date.now() - startTimeRef.current) / 1000);
                setState(s => ({ ...s, sessionTime: elapsed }));
              }, 1000);
              break;

            case "audio":
              handleAudioData(msg.data!, msg.mimeType || "audio/pcm;rate=24000");
              break;

            case "turn_complete":
              setState(s => ({
                ...s,
                questionCount: msg.questionCount || s.questionCount,
              }));
              break;

            case "interrupted":
              interruptPlayback();
              break;

            case "error":
              console.error("[GeminiLive] Server error:", msg.message);
              setState(s => ({ ...s, error: msg.message || "Connection error" }));
              break;

            case "gemini_disconnected":
              console.log("[GeminiLive] Gemini disconnected:", msg.code);
              break;
          }
        } catch (err) {
          console.error("[GeminiLive] Error parsing message:", err);
        }
      };

      ws.onerror = (err) => {
        console.error("[GeminiLive] WebSocket error:", err);
        setState(s => ({ ...s, connectionStatus: "error", error: "WebSocket connection failed" }));
      };

      ws.onclose = () => {
        console.log("[GeminiLive] WebSocket closed");
        setState(s => ({
          ...s,
          isConnected: false,
          connectionStatus: "disconnected",
        }));
      };
    } catch (err: any) {
      console.error("[GeminiLive] Connection failed:", err);
      setState(s => ({
        ...s,
        connectionStatus: "error",
        error: err.message || "Failed to connect",
      }));
    }
  }, [sessionId, handleAudioData, interruptPlayback]);

  /**
   * Disconnect and clean up
   */
  const disconnect = useCallback(() => {
    // Send end signal
    if (wsRef.current?.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify({ type: "end_session" }));
      wsRef.current.close(1000, "Session ended");
    }
    wsRef.current = null;

    // Stop timer
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }

    // Stop speaking detection
    if (speakingCheckRef.current) {
      clearInterval(speakingCheckRef.current);
      speakingCheckRef.current = null;
    }

    // Stop microphone
    if (micStreamRef.current) {
      micStreamRef.current.getTracks().forEach(t => t.stop());
      micStreamRef.current = null;
    }

    // Disconnect worklet
    if (workletNodeRef.current) {
      workletNodeRef.current.disconnect();
      workletNodeRef.current = null;
    }

    // Stop playback
    interruptPlayback();

    // Close AudioContext
    if (audioContextRef.current) {
      audioContextRef.current.close().catch(() => {});
      audioContextRef.current = null;
    }

    analyserRef.current = null;

    setState({
      isConnected: false,
      isAiSpeaking: false,
      isUserSpeaking: false,
      sessionTime: 0,
      questionCount: 0,
      error: null,
      connectionStatus: "disconnected",
    });
  }, [interruptPlayback]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      disconnect();
    };
  }, [disconnect]);

  return {
    ...state,
    connect,
    disconnect,
  };
}

// ============================================================
// Helpers
// ============================================================

function arrayBufferToBase64(buffer: ArrayBuffer): string {
  const bytes = new Uint8Array(buffer);
  let binary = "";
  for (let i = 0; i < bytes.byteLength; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}
