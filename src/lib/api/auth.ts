import { fetchWithAuth } from "./interceptors";

/**
 * Offline/demo login is opt-in only. Previously a failed network request silently
 * stored a fake "demo-jwt-token-..." as the auth token, which looked logged in but
 * made every authenticated endpoint return 401.
 */
const DEMO_MODE_ENABLED = import.meta.env.VITE_DEMO_MODE === "true";

export interface User {
  id: string;
  name: string;
  email: string;
  targetGoal?: string;
  fluencyLevel?: string;
  avatar?: string;
  preferred_language?: string;
}

export interface AuthResponse {
  token: string;
  user: User;
  guestId?: string;
}

export async function loginUser(emailOrPhone: string): Promise<AuthResponse> {
  try {
    const response = await fetchWithAuth("/login", {
      method: "POST",
      body: JSON.stringify({ emailOrPhone }),
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.error || errorData.message || "Invalid credentials. Please try again.");
    }

    const data = await response.json();
    const token = data.token;
    if (!token) {
      throw new Error("Login response did not include a token.");
    }
    const user = data.user || { id: "u-1", name: emailOrPhone.split("@")[0], email: emailOrPhone, targetGoal: "English Fluency" };

    localStorage.setItem("cloop_token", token);
    localStorage.setItem("cloop_user", JSON.stringify(user));

    return { token, user };
  } catch (err: any) {
    if (DEMO_MODE_ENABLED && (err.message.includes("Failed to fetch") || err.message.includes("NetworkError"))) {
      const demoUser: User = {
        id: "demo-user-1",
        name: emailOrPhone.split("@")[0] || "Learner",
        email: emailOrPhone,
        targetGoal: "Business & Everyday English",
        fluencyLevel: "Intermediate (B2)",
      };
      const demoToken = "demo-jwt-token-" + Date.now();
      localStorage.setItem("cloop_token", demoToken);
      localStorage.setItem("cloop_user", JSON.stringify(demoUser));
      return { token: demoToken, user: demoUser };
    }
    throw err;
  }
}

export async function signupUser(userData: {
  name: string;
  email?: string;
  study_goal?: string;
  fluencyLevel?: string;
  preferred_language?: string;
}): Promise<AuthResponse> {
  try {
    const payload = {
      name: userData.name,
      study_goal: userData.study_goal || "English Fluency",
      preferred_language: userData.preferred_language || "English",
      subjects: ["English"], // English as sole subject
      isEnglishApp: true,
      skipCurriculumGeneration: true, // Turn off curriculum generation for English app
    };

    const response = await fetchWithAuth("/signup", {
      method: "POST",
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.error || errorData.message || "Signup failed. Please try again.");
    }

    const data = await response.json();
    const guestId = data.guestId || `GUEST-${Math.floor(10000 + Math.random() * 90000)}`;
    const token = data.token;
    if (!token) {
      throw new Error("Signup response did not include a token.");
    }
    const user = data.user || { id: "u-new", name: userData.name, email: guestId, targetGoal: userData.study_goal };

    localStorage.setItem("cloop_token", token);
    localStorage.setItem("cloop_user", JSON.stringify(user));

    return { token, user, guestId };
  } catch (err: any) {
    if (DEMO_MODE_ENABLED && (err.message.includes("Failed to fetch") || err.message.includes("NetworkError"))) {
      const guestId = `GUEST-${Math.floor(10000 + Math.random() * 90000)}`;
      const demoUser: User = {
        id: "demo-user-" + Date.now(),
        name: userData.name,
        email: guestId,
        targetGoal: userData.study_goal || "General English Fluency",
        fluencyLevel: userData.fluencyLevel || "Intermediate",
      };
      const demoToken = "demo-jwt-token-" + Date.now();
      localStorage.setItem("cloop_token", demoToken);
      localStorage.setItem("cloop_user", JSON.stringify(demoUser));
      return { token: demoToken, user: demoUser, guestId };
    }
    throw err;
  }
}

export function getCurrentUser(): User | null {
  const userStr = localStorage.getItem("cloop_user");
  if (!userStr) return null;
  try {
    return JSON.parse(userStr);
  } catch {
    return null;
  }
}

export function logoutUser() {
  localStorage.removeItem("cloop_token");
  localStorage.removeItem("cloop_user");
  window.location.href = "/";
}
