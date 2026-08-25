import { fetchWithAuth } from "./interceptors";

// ============================================================
// Types
// ============================================================

export interface AssessmentSession {
  id: number;
  status: "NOT_STARTED" | "IN_PROGRESS" | "COMPLETED";
  assessment_status: "PENDING" | "PROCESSING" | "READY" | "FAILED";
  started_at: string | null;
  completed_at: string | null;
  duration_seconds: number;
  question_count: number;
  overall_score: number | null;
  created_at: string;
  updated_at?: string;
}

export interface AssessmentDimensionScore {
  id: number;
  session_id: number;
  dimension: string;
  score: number | null;
  confidence: number | null;
  evidence: string[];
}

export interface AssessmentError {
  id: number;
  session_id: number;
  turn_sequence: number | null;
  category: string;
  severity: string;
  detected_text: string | null;
  correction: string | null;
  explanation: string | null;
}

export interface AssessmentResult {
  id: number;
  session_id: number;
  overall_score: number | null;
  pronunciation_score: number | null;
  fluency_score: number | null;
  grammar_score: number | null;
  vocabulary_score: number | null;
  sentence_construction_score: number | null;
  comprehension_score: number | null;
  coherence_score: number | null;
  conversational_score: number | null;
  strengths: string[];
  weaknesses: string[];
  recommendations: string[];
  completed_at: string | null;
}

export interface AssessmentResultResponse {
  session: AssessmentSession;
  result: AssessmentResult | null;
  metrics: AssessmentDimensionScore[];
  errors: AssessmentError[];
  message?: string;
}

export interface AssessmentTurn {
  id: number;
  sequence: number;
  speaker: "ai" | "user";
  content: string;
  start_time: string | null;
  end_time: string | null;
  duration_ms: number;
  created_at: string;
}

// ============================================================
// API Functions
// ============================================================

/**
 * Create a new assessment session
 */
export async function createAssessmentSession(): Promise<AssessmentSession> {
  const response = await fetchWithAuth("/assessment/sessions", {
    method: "POST",
  });

  if (!response.ok) {
    const err = await response.json().catch(() => ({}));
    throw new Error(err.error || "Failed to create assessment session");
  }

  const data = await response.json();
  return data.session;
}

/**
 * List user's assessment sessions
 */
export async function getAssessmentSessions(limit = 20): Promise<AssessmentSession[]> {
  const response = await fetchWithAuth(`/assessment/sessions?limit=${limit}`);

  if (!response.ok) {
    const err = await response.json().catch(() => ({}));
    throw new Error(err.error || "Failed to fetch sessions");
  }

  const data = await response.json();
  return data.sessions;
}

/**
 * Get a specific assessment session
 */
export async function getAssessmentSession(id: number): Promise<AssessmentSession> {
  const response = await fetchWithAuth(`/assessment/sessions/${id}`);

  if (!response.ok) {
    const err = await response.json().catch(() => ({}));
    throw new Error(err.error || "Failed to fetch session");
  }

  const data = await response.json();
  return data.session;
}

/**
 * Complete a session and trigger assessment processing
 */
export async function completeAssessmentSession(
  id: number,
  questionCount?: number,
  durationSeconds?: number
): Promise<AssessmentSession> {
  const response = await fetchWithAuth(`/assessment/sessions/${id}/complete`, {
    method: "POST",
    body: JSON.stringify({ questionCount, durationSeconds }),
  });

  if (!response.ok) {
    const err = await response.json().catch(() => ({}));
    throw new Error(err.error || "Failed to complete session");
  }

  const data = await response.json();
  return data.session;
}

/**
 * Get the completed assessment result
 */
export async function getAssessmentResult(sessionId: number): Promise<AssessmentResultResponse> {
  const response = await fetchWithAuth(`/assessment/sessions/${sessionId}/result`);

  if (!response.ok) {
    const err = await response.json().catch(() => ({}));
    throw new Error(err.error || "Failed to fetch result");
  }

  return await response.json();
}

/**
 * Get session turns/transcript
 */
export async function getAssessmentTurns(sessionId: number): Promise<AssessmentTurn[]> {
  const response = await fetchWithAuth(`/assessment/sessions/${sessionId}/turns`);

  if (!response.ok) {
    const err = await response.json().catch(() => ({}));
    throw new Error(err.error || "Failed to fetch turns");
  }

  const data = await response.json();
  return data.turns;
}
