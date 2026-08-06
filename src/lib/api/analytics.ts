import { fetchWithAuth } from "./interceptors";

export interface FluencyStats {
  fluencyScore: number; // 0 - 100
  dailyStreak: number;
  totalPracticeMinutes: number;
  wordsMastered: number;
  grammarAccuracy: number; // percentage
  weeklyProgress: { day: string; minutes: number; accuracy: number }[];
  categoryBreakdown: { category: string; score: number }[];
}

export const MOCK_FLUENCY_STATS: FluencyStats = {
  fluencyScore: 78,
  dailyStreak: 5,
  totalPracticeMinutes: 142,
  wordsMastered: 86,
  grammarAccuracy: 92,
  weeklyProgress: [
    { day: "Mon", minutes: 20, accuracy: 88 },
    { day: "Tue", minutes: 25, accuracy: 90 },
    { day: "Wed", minutes: 15, accuracy: 85 },
    { day: "Thu", minutes: 30, accuracy: 94 },
    { day: "Fri", minutes: 22, accuracy: 91 },
    { day: "Sat", minutes: 18, accuracy: 89 },
    { day: "Sun", minutes: 12, accuracy: 93 },
  ],
  categoryBreakdown: [
    { category: "Vocabulary Range", score: 82 },
    { category: "Grammatical Accuracy", score: 91 },
    { category: "Conversational Speed", score: 74 },
    { category: "Idioms & Phrasal Verbs", score: 68 },
    { category: "Business Tone", score: 85 },
  ]
};

export async function fetchFluencyAnalytics(): Promise<FluencyStats> {
  try {
    const response = await fetchWithAuth("/profile/learning-analytics");
    if (!response.ok) return MOCK_FLUENCY_STATS;
    const data = await response.json();
    return {
      fluencyScore: data.fluencyScore || MOCK_FLUENCY_STATS.fluencyScore,
      dailyStreak: data.dailyStreak || MOCK_FLUENCY_STATS.dailyStreak,
      totalPracticeMinutes: data.totalPracticeMinutes || MOCK_FLUENCY_STATS.totalPracticeMinutes,
      wordsMastered: data.wordsMastered || MOCK_FLUENCY_STATS.wordsMastered,
      grammarAccuracy: data.grammarAccuracy || MOCK_FLUENCY_STATS.grammarAccuracy,
      weeklyProgress: data.weeklyProgress || MOCK_FLUENCY_STATS.weeklyProgress,
      categoryBreakdown: data.categoryBreakdown || MOCK_FLUENCY_STATS.categoryBreakdown
    };
  } catch {
    return MOCK_FLUENCY_STATS;
  }
}
