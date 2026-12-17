/**
 * API client for Voice Practice Sessions (v2 Architecture)
 */

import { fetchWithAuth } from './interceptors'

export interface VoiceSession {
  id: number
  user_id: number
  track_key: string
  chapter_key: string | null
  session_mode: string
  status: string
  duration_seconds: number
  words_spoken: number
  questions_asked: number
  tutor_name: string
  audio_url: string | null
  summary_text: string | null
  learner_did_well: string | null
  one_thing_to_fix: string | null
  started_at: string | null
  completed_at: string | null
  created_at: string
}

export interface SessionError {
  id: number
  session_id: number
  error_type: string
  said: string | null
  correct: string | null
  target_word: string | null
  detail: string | null
  severity: string
  confidence: string
  corrected_aloud: boolean
  learner_repeated_correctly: boolean | null
  tier: string | null
  count?: number
}

export interface PostSessionMetrics {
  wpm: number
  paceRating: string
  fluencyScore: number
  cefrEstimate: string
  durationMinutes: number
  goalCompleted: boolean
}

export interface CourseEvaluation {
  course: 'gig' | 'graduate'
  role?: string
  track?: string | null
  level?: 'basic' | 'intermediate' | 'advanced'
  lessonScore?: number | null
  scores?: { content: number; structure: number; fluency: number; accuracy: number } | null
  readiness?: Record<string, number | null>
  levelUp?: { ready: boolean; next: string | null; missing: string[] }
  languageStage?: number
  mastered?: string[]
  toReview?: string[]
  soundsToPractise?: string[]
  sentenceForToday?: string
  totalMasteredCount?: number
  speechMetrics?: {
    words: number
    wordsPerMinute: number | null
    fillers: Record<string, number>
    fillersPerMinute: number | null
  }
}

export interface PostSessionResult {
  sessionId: number
  durationSeconds: number
  questionsAsked: number
  wordsSpoken: number
  summary: string
  learnerDidWell: string
  oneThingToFix: string
  courseEvaluation?: CourseEvaluation | null
  metrics?: PostSessionMetrics
  tiers: {
    fixFirst: SessionError[]
    soundsOff: SessionError[]
    smallThings: SessionError[]
    totalCount: number
  }
}

export interface LearnerProfile {
  id: number
  user_id: number
  native_language: string
  english_level: string
  total_sessions: number
  total_minutes: number
  open_errors: string[] | null
  track_preferences: string[] | null
}

/**
 * Create a new voice practice session
 */
export async function createVoiceSession(
  trackKey: string,
  chapterKey?: string,
  mode: string = 'practice'
): Promise<VoiceSession> {
  const res = await fetchWithAuth('/voice-sessions', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ trackKey, chapterKey, mode }),
  })
  if (!res.ok) {
    const data = await res.json().catch(() => ({}))
    throw new Error(data.error || 'Failed to create voice session')
  }
  const data = await res.json()
  return data.session
}

/**
 * Get details of a single voice session
 */
export async function getVoiceSession(sessionId: number): Promise<VoiceSession> {
  const res = await fetchWithAuth(`/voice-sessions/${sessionId}`)
  if (!res.ok) {
    throw new Error('Failed to fetch voice session')
  }
  const data = await res.json()
  return data.session
}

/**
 * Get post-session result with 3-tier ranked errors and spoken summary
 */
export async function getVoiceSessionResult(sessionId: number): Promise<{
  result: PostSessionResult
  session: VoiceSession
}> {
  const res = await fetchWithAuth(`/voice-sessions/${sessionId}/result`)
  if (!res.ok) {
    throw new Error('Failed to fetch session result')
  }
  return await res.json()
}

/**
 * Get recent session history
 */
export async function getVoiceSessionHistory(limit: number = 10): Promise<VoiceSession[]> {
  const res = await fetchWithAuth(`/voice-sessions/history/all?limit=${limit}`)
  if (!res.ok) return []
  const data = await res.json()
  return data.sessions || []
}

/**
 * Get cumulative mistakes for "My Mistakes" view (enhanced)
 */
export interface CumulativeMistake {
  error_type: string
  said: string
  correct: string
  detail: string | null
  severity: string
  totalCount: number
  countThisWeek: number
  trend: number[]
  confidenceDots: number // 0-5
  isFixed: boolean
  category: 'SOUNDS' | 'SENTENCES' | 'SPEAKING'
}

export async function getCumulativeMistakes(): Promise<CumulativeMistake[]> {
  const res = await fetchWithAuth('/voice-sessions/errors/cumulative')
  if (!res.ok) return []
  const data = await res.json()
  return data.mistakes || []
}

export interface FluencyAreaStatus {
  title: string
  question: string
  level: 'Getting Started' | 'Coming Along' | 'Mostly Clear' | 'Clear'
  step: number // 1 to 4
  percent: number // 25, 50, 75, 100
}

/**
 * Dashboard summary data for Home page & Fluency Dashboard
 */
export interface DashboardData {
  continueSession: {
    trackKey: string
    chapterKey: string
    lastSessionAt: string
  } | null
  todayMinutes: number
  lastSessionMinutes: number
  recentSessionMinutes: number[]
  totalSessions: number
  totalMinutes: number
  summaryParagraph?: string
  learnerDidWell?: string | null
  oneThingToFix?: string | null
  fluencyAreas?: {
    speakingClearly: FluencyAreaStatus
    speakingSmoothly: FluencyAreaStatus
    speakingCorrectly: FluencyAreaStatus
    sayingEnough: FluencyAreaStatus
  }
  topMistakes: {
    error_type: string
    said: string
    correct: string
    severity: string
    detail?: string
    countThisWeek: number
  }[]
  topMistakeCount: number
  tiers?: {
    fixFirst: any[]
    soundsOff: any[]
    smallThings: any[]
    totalCount: number
  }
}

export async function getDashboardData(): Promise<DashboardData | null> {
  try {
    const res = await fetchWithAuth('/voice-sessions/dashboard/summary')
    if (!res.ok) return null
    return await res.json()
  } catch {
    return null
  }
}

/**
 * Full Fluency Dashboard Model for Voice Practice
 */
export interface FluencyDashboardModel {
  learnerName: string
  learnerBadge: string
  subtitle: string
  stats: {
    daysInARow: number
    sentencesFixed: number
    currentLevelCode: string
    levelName: string
    levelSubtitle: string
  }
  stages: {
    id: string
    label: string
    isCurrent: boolean
    isPassed: boolean
  }[]
  focusHero: {
    tag: string
    title: string
    description: string
    ctaText: string
    ctaUrl: string
  }
  hardRightNow: {
    id: string
    title: string
    subtitle: string
    statusBadge: string
    simpleFixLabel: string
    simpleFixText: string
  }[]
  alreadyGoodAt: {
    id: string
    icon: 'message' | 'lightbulb' | 'thumbsUp'
    title: string
    description: string
  }[]
  journey: {
    id: string
    stepNumber?: number
    title: string
    status: 'DONE' | 'YOU_ARE_HERE' | 'NEXT'
  }[]
}

export async function getFluencyDashboardData(): Promise<FluencyDashboardModel | null> {
  try {
    const res = await fetchWithAuth('/voice-sessions/dashboard/fluency')
    if (!res.ok) return null
    return await res.json()
  } catch {
    return null
  }
}

// ============================================================
// RESUME CONTEXT TYPES & API CALLS
// ============================================================

export interface StructuredResumeData {
  candidate_name?: string
  primary_role?: string
  target_role?: string
  target_company?: string
  years_of_experience?: string
  top_skills?: string[]
  key_projects_or_experience?: Array<{
    title: string
    company_or_context?: string
    highlights?: string
    tech_or_tools?: string
  }>
  education?: string
  suggested_interview_questions?: string[]
}

export interface SavedResumeProfile {
  fileName: string
  fileSize: number
  uploadedAt: string
  targetRole?: string
  targetCompany?: string
  data: StructuredResumeData
}

/**
 * Upload and parse resume in memory (strictly no S3/disk persistence of raw file)
 */
export async function uploadInterviewResume(
  file: File,
  targetRole?: string,
  targetCompany?: string
): Promise<{ success: boolean; message: string; resume: SavedResumeProfile }> {
  const formData = new FormData()
  formData.append('resume', file)
  if (targetRole) formData.append('targetRole', targetRole)
  if (targetCompany) formData.append('targetCompany', targetCompany)

  const res = await fetchWithAuth('/learner-profile/resume', {
    method: 'POST',
    body: formData,
  })

  if (!res.ok) {
    const err = await res.json().catch(() => ({}))
    throw new Error(err.error || 'Failed to upload and analyze resume')
  }

  return res.json()
}

/**
 * Fetch saved resume profile (if any)
 */
export async function getSavedResume(): Promise<SavedResumeProfile | null> {
  try {
    const res = await fetchWithAuth('/learner-profile/resume')
    if (!res.ok) return null
    const data = await res.json().catch(() => ({}))
    return data.resume || null
  } catch {
    return null
  }
}

/**
 * Clear saved resume profile
 */
export async function deleteSavedResume(): Promise<boolean> {
  try {
    const res = await fetchWithAuth('/learner-profile/resume', {
      method: 'DELETE',
    })
    return res.ok
  } catch {
    return false
  }
}

// ============================================================
// TWO-COURSE ENGLISH CATALOG, CV TEXT & COURSE SETTINGS
// ============================================================

export interface GigSituationSummary {
  key: string
  title: string
  sentencesCount: number
  preview: string[]
}

export interface GigRoleCatalog {
  key: string
  name: string
  learner: string
  wordsCount: number
  wordsSample: string[]
  situations: GigSituationSummary[]
}

export interface GigProgress {
  role: string
  lessonsDone: number
  mastered: string[]
  toReview: string[]
  soundsToPractise: string[]
  sentenceForToday: string
  lastSessionAt: string | null
}

export interface GraduateCvProfile {
  name?: string
  degree?: string
  college?: string
  graduationYear?: string
  projects?: Array<{ title: string; summary: string }>
  internships?: Array<{ org: string; role: string; summary: string }>
  skills?: string[]
  achievements?: string[]
  gap?: string
  target: { sector: string; role: string }
  targetSource?: string
  alternatives: Array<{ sector: string; role: string }>
  summary?: string
}

export interface GraduateProgress {
  level: 'basic' | 'intermediate' | 'advanced'
  lessonsDone: number
  mastered: string[]
  attempts: Record<string, number>
  toReview: string[]
  history: any[]
  languageStage: number
  languageStageStreak: number
}

export interface GraduateCatalogData {
  levels: Record<'basic' | 'intermediate' | 'advanced', { name: string; cefr: string; learner: string; speed: string }>
  rotation: Record<'basic' | 'intermediate' | 'advanced', string[]>
  tracks: Array<{ key: string; name: string; subtitle: string }>
  sectors: Array<{
    key: string
    name: string
    roles: Array<{
      key: string
      name: string
      situationsCount: number
      situations: Array<{ key: string; title: string; level: string }>
    }>
  }>
  unitsByTrack: {
    interview: Array<{ key: string; title: string; levels: string[]; kind: string }>
    workplace: Record<string, Array<{ key: string; title: string }>>
    meetings: Record<string, Array<{ key: string; title: string }>>
    presentations: Record<string, Array<{ key: string; title: string; technique: string }>>
  }
}

export interface EnglishCatalogResponse {
  activeCourse: 'gig' | 'graduate'
  secondLanguage: string | null
  speechSpeed: string
  gig: {
    stats: {
      coreUnits: number
      coreWords: number
      jobs: number
      workMoments: number
      jobSentences: number
      firstWords: number
      everydayReplies: number
    }
    roles: GigRoleCatalog[]
    progress: GigProgress
    nextPlan: {
      role: string
      roleName: string
      situation?: { key: string; title: string }
      newSentences: string[]
      review: string[]
    }
  }
  graduate: {
    stats: {
      sectors: number
      roles: number
      roleSituations: number
    }
    catalog: GraduateCatalogData
    progress: GraduateProgress
    cvProfile: GraduateCvProfile
    readiness: Record<string, number | null>
    levelUp: { ready: boolean; next: string | null; missing: string[] }
    nextPlan: {
      level: string
      levelName: string
      cefr: string
      track: string
      trackName: string
      lessonNumber: number
      target: { sector: string; role: string; sectorName: string; roleName: string }
      items: Array<{ id: string; title: string }>
    }
  }
}

export async function getEnglishCatalog(): Promise<EnglishCatalogResponse> {
  const res = await fetchWithAuth('/voice-sessions/catalog')
  if (!res.ok) {
    throw new Error('Failed to load English curriculum catalog')
  }
  return res.json()
}

export async function updateCourseSettings(payload: {
  activeCourse?: 'gig' | 'graduate'
  gigRole?: string
  graduateLevel?: 'basic' | 'intermediate' | 'advanced'
  graduateTarget?: { sector: string; role: string }
  speechSpeed?: 'basic' | 'intermediate' | 'advanced'
  promote?: boolean
}): Promise<any> {
  const res = await fetchWithAuth('/learner-profile/course', {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  })
  if (!res.ok) {
    const err = await res.json().catch(() => ({}))
    throw new Error(err.error || 'Failed to save course settings')
  }
  return res.json()
}

export async function submitGraduateCvText(
  cvText: string,
  target?: { sector: string; role: string }
): Promise<{ success: boolean; cvProfile: GraduateCvProfile }> {
  const res = await fetchWithAuth('/learner-profile/cv-text', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ cvText, ...(target ? { target } : {}) }),
  })
  if (!res.ok) {
    const err = await res.json().catch(() => ({}))
    throw new Error(err.error || 'Failed to parse CV text')
  }
  return res.json()
}




