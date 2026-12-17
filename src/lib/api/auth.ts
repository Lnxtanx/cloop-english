import { fetchWithAuth } from "./interceptors";

/**
 * Offline/demo login is opt-in only. Previously a failed network request silently
 * stored a fake "demo-jwt-token-..." as the auth token, which looked logged in but
 * made every authenticated endpoint return 401.
 */
const DEMO_MODE_ENABLED = import.meta.env.VITE_DEMO_MODE === "true";

export interface User {
  id: string;
  user_id?: number;
  name: string;
  email: string;
  phone?: string | null;
  guest_id?: string | null;
  targetGoal?: string;
  fluencyLevel?: string;
  avatar?: string;
  preferred_language?: string;
  second_language?: string | null;
  course_track?: "gig" | "graduate" | string;
}

export interface AuthResponse {
  token: string;
  user: User;
  guestId?: string;
  emailSent?: boolean;
  emailError?: string | null;
}

export interface ResendCodeResponse {
  success: boolean;
  emailSent: boolean;
  email?: string;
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
    const user: User = data.user || {
      id: "u-1",
      name: emailOrPhone.split("@")[0],
      email: emailOrPhone,
      targetGoal: "English Fluency",
    };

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
  email: string;
  phone: string;
  guestId?: string;
  study_goal?: string;
  fluencyLevel?: string;
  preferred_language?: string;
  second_language?: string;
  course_track?: "gig" | "graduate";
  gig_role?: string;
  speech_speed?: string;
}): Promise<AuthResponse> {
  try {
    const payload = {
      name: userData.name,
      email: userData.email,
      phone: userData.phone,
      ...(userData.guestId ? { guestId: userData.guestId } : {}),
      study_goal: userData.study_goal || "English Fluency",
      fluencyLevel: userData.fluencyLevel || "Intermediate",
      preferred_language: userData.preferred_language || "English",
      second_language: userData.second_language || null,
      ...(userData.course_track ? { course_track: userData.course_track } : {}),
      ...(userData.gig_role ? { gig_role: userData.gig_role } : {}),
      ...(userData.speech_speed ? { speech_speed: userData.speech_speed } : {}),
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
    const guestId =
      data.guestId || data.user?.guest_id || `GUEST-${Math.floor(10000 + Math.random() * 90000)}`;
    const token = data.token;
    if (!token) {
      throw new Error("Signup response did not include a token.");
    }
    const user: User = data.user || {
      id: "u-new",
      name: userData.name,
      email: userData.email || guestId,
      phone: userData.phone || null,
      guest_id: guestId,
      preferred_language: userData.preferred_language || "English",
      second_language: userData.second_language || null,
      targetGoal: userData.study_goal,
    };

    localStorage.setItem("cloop_token", token);
    localStorage.setItem("cloop_user", JSON.stringify(user));

    return {
      token,
      user,
      guestId,
      emailSent: Boolean(data.emailSent),
      emailError: data.emailError || null,
    };
  } catch (err: any) {
    if (DEMO_MODE_ENABLED && (err.message.includes("Failed to fetch") || err.message.includes("NetworkError"))) {
      const guestId = `GUEST-${Math.floor(10000 + Math.random() * 90000)}`;
      const demoUser: User = {
        id: "demo-user-" + Date.now(),
        name: userData.name,
        email: userData.email || guestId,
        phone: userData.phone || null,
        guest_id: guestId,
        preferred_language: userData.preferred_language || "English",
        second_language: userData.second_language || null,
        targetGoal: userData.study_goal || "General English Fluency",
        fluencyLevel: userData.fluencyLevel || "Intermediate",
      };
      const demoToken = "demo-jwt-token-" + Date.now();
      localStorage.setItem("cloop_token", demoToken);
      localStorage.setItem("cloop_user", JSON.stringify(demoUser));
      return { token: demoToken, user: demoUser, guestId, emailSent: false, emailError: null };
    }
    throw err;
  }
}

export async function resendGuestIdCode(token?: string): Promise<ResendCodeResponse> {
  const response = await fetchWithAuth("/signup/resend-code", {
    method: "POST",
    headers: token ? { Authorization: `Bearer ${token}` } : undefined,
    body: JSON.stringify({ isEnglishApp: true }),
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.error || errorData.message || "Failed to resend Guest ID email.");
  }

  return response.json();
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
