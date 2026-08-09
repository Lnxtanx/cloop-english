import { fetchWithAuth } from "./interceptors";

export interface FluencyStats {
  fluencyScore: number;
  dailyStreak: number;
  totalPracticeMinutes: number;
  wordsMastered: number;
  grammarAccuracy: number;
  completedTopics: number;
  totalTurns: number;
  weeklyProgress: { day: string; minutes: number; accuracy: number; turns: number }[];
  categoryBreakdown: { category: string; score: number; total: number }[];
}

export async function fetchFluencyAnalytics(): Promise<FluencyStats> {
  const response = await fetchWithAuth("/english/analytics");
  if (!response.ok) {
    throw new Error("Failed to fetch analytics");
  }
  return await response.json();
}
