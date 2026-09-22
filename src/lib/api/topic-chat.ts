import { fetchWithAuth } from "./interceptors";

export interface TopicGoal {
  id: number;
  title: string;
  description?: string;
  is_completed?: boolean;
  chat_goal_progress?: {
    is_completed?: boolean;
    num_questions?: number;
    num_correct?: number;
    score_percent?: number;
  }[];
}

export interface TopicChatMessage {
  id: number | string;
  sender: "user" | "ai";
  message: string;
  message_type?: "text" | "user_correction" | "session_summary";
  diff_html?: string;
  emoji?: string;
  feedback?: {
    is_correct?: boolean;
    score_percent?: number;
    error_type?: string;
    explanation?: string;
  };
  options?: { text: string; value: string }[];
  created_at?: string;
}

export interface TopicChatResponse {
  topic: {
    id: number | string;
    title: string;
    description?: string;
    is_completed?: boolean;
    time_spent_seconds?: number;
  };
  goals: TopicGoal[];
  messages: TopicChatMessage[];
  aiMessages?: TopicChatMessage[];
  turnNumber?: number;
  totalTurns?: number;
  session_ended?: boolean;
}

export interface SendMessageResponse {
  userMessage?: TopicChatMessage;
  userCorrection?: {
    diff_html?: string;
    complete_answer?: string;
    emoji?: string;
    feedback?: {
      is_correct?: boolean;
      score_percent?: number;
      error_type?: string;
      explanation?: string;
    };
  };
  goals?: TopicGoal[];
  all_goals_completed?: boolean;
  session_ended?: boolean;
  turnNumber?: number;
  totalTurns?: number;
  messages?: TopicChatMessage[];
  aiMessages?: TopicChatMessage[];
}

export async function fetchEnglishChatMessages(
  topicId: number | string,
  params?: { trackKey?: string | null; chapterKey?: string | null }
): Promise<TopicChatResponse> {
  const query = new URLSearchParams();
  if (topicId) query.set("topicId", String(topicId));
  if (params?.trackKey) query.set("trackKey", params.trackKey);
  if (params?.chapterKey) query.set("chapterKey", params.chapterKey);

  const response = await fetchWithAuth(`/english/chat/messages?${query.toString()}`);
  if (!response.ok) {
    throw new Error("Failed to load topic chat messages.");
  }
  return await response.json();
}

export async function sendEnglishChatMessage(
  topicId: number | string,
  payload: {
    message: string;
    trackKey?: string | null;
    chapterKey?: string | null;
    session_time_seconds?: number;
    voice_enabled?: boolean;
  }
): Promise<SendMessageResponse> {
  const response = await fetchWithAuth("/english/chat/message", {
    method: "POST",
    body: JSON.stringify({ topicId, ...payload }),
  });
  if (!response.ok) {
    throw new Error("Failed to send message.");
  }
  return await response.json();
}

export async function translateTopicMessage(
  text: string,
  targetLanguage: string = "Hindi"
): Promise<{ translatedText: string; targetLanguage: string }> {
  const response = await fetchWithAuth("/english/chat/translate", {
    method: "POST",
    body: JSON.stringify({ text, targetLanguage }),
  });
  if (!response.ok) {
    throw new Error("Translation failed.");
  }
  return await response.json();
}

