import { fetchWithAuth } from "./interceptors";

export interface ScenarioGoal {
  id: number;
  title: string;
  description: string;
}

export interface Scenario {
  id: string;
  title: string;
  description: string;
  category: string;
  difficulty: "Beginner" | "Intermediate" | "Advanced";
  estimatedMinutes: number;
  keyVocabulary: string[];
  systemPromptGoal?: string;
  goals?: ScenarioGoal[];
  icon?: string;
  is_completed?: boolean;
  completion_percent?: number;
}

export interface FluencyModule {
  id: string;
  code?: string;
  title: string;
  description: string;
  category: string;
  scenariosCount: number;
  completedScenarios?: number;
  progressPercent?: number;
  badgeLevel: string;
  scenarios: Scenario[];
}

export const MOCK_FLUENCY_MODULES: FluencyModule[] = [
  {
    id: "mod-business",
    code: "mod-business",
    title: "Business & Professional English",
    description: "Master workplace communication, salary negotiations, project presentations, and executive email etiquette.",
    category: "ACADEMIC",
    scenariosCount: 6,
    badgeLevel: "Intermediate to Advanced",
    scenarios: [
      {
        id: "sc-salary-negotiation",
        title: "Asking for a Pay Rise & Benefits",
        description: "Learn polite yet persuasive language to discuss salary increases, bonuses, and remote work flexibility.",
        category: "Negotiation",
        difficulty: "Advanced",
        estimatedMinutes: 12,
        keyVocabulary: ["Market rate", "Value contribution", "Compensation package", "Benchmark"],
        systemPromptGoal: "Act as an HR director discussing compensation adjustments with an employee."
      },
      {
        id: "sc-client-pitch",
        title: "Pitching a New Product to Executives",
        description: "Deliver a compelling elevator pitch, handle objections smoothly, and answer spontaneous Q&A.",
        category: "Presentation",
        difficulty: "Advanced",
        estimatedMinutes: 20,
        keyVocabulary: ["ROI", "Value proposition", "Pain point", "Turnkey solution"],
        systemPromptGoal: "Act as a skeptical client asking tough questions during a product presentation."
      }
    ]
  },
  {
    id: "mod-interview",
    code: "mod-interview",
    title: "Job Interview Preparation",
    description: "Practice behavioral interview questions, STAR method responses, technical role pitches, and salary negotiations.",
    category: "ACADEMIC",
    scenariosCount: 7,
    badgeLevel: "Intermediate to Advanced",
    scenarios: [
      {
        id: "sc-job-interview",
        title: "Software Engineering Job Interview",
        description: "Practice answering behavioral questions, explaining past achievements, and pitching your skills to a hiring manager.",
        category: "Career",
        difficulty: "Intermediate",
        estimatedMinutes: 15,
        keyVocabulary: ["Leverage", "Cross-functional", "Architecture", "Scalability", "Bottleneck"],
        systemPromptGoal: "Act as a technical interviewer evaluating candidate communication and fluency."
      },
      {
        id: "sc-tell-me-about-yourself",
        title: "Tell Me About Yourself Pitch",
        description: "Deliver a crisp, professional 90-second elevator pitch summarizing your background and career goals.",
        category: "Career",
        difficulty: "Intermediate",
        estimatedMinutes: 10,
        keyVocabulary: ["Track record", "Specialization", "Value add", "Passion"],
        systemPromptGoal: "Act as a friendly hiring recruiter starting an initial screening call."
      }
    ]
  },
  {
    id: "mod-everyday",
    code: "mod-everyday",
    title: "Everyday Social & Small Talk",
    description: "Build confidence ordering at restaurants, making friends at social events, and chatting with neighbors.",
    category: "ACADEMIC",
    scenariosCount: 5,
    badgeLevel: "Beginner to Intermediate",
    scenarios: [
      {
        id: "sc-coffee-shop",
        title: "Custom Coffee Order & Small Talk",
        description: "Order coffee with specific milk choices, ask for recommendations, and exchange friendly banter with the barista.",
        category: "Dining",
        difficulty: "Beginner",
        estimatedMinutes: 8,
        keyVocabulary: ["Oat milk", "Decaf espresso", "On the side", "To go"],
        systemPromptGoal: "Act as a friendly barista taking an order at a busy cafe in London."
      },
      {
        id: "sc-networking-event",
        title: "Making New Friends at a Tech Meetup",
        description: "Break the ice, introduce yourself naturally, express enthusiasm, and ask engaging follow-up questions.",
        category: "Socializing",
        difficulty: "Intermediate",
        estimatedMinutes: 15,
        keyVocabulary: ["What brings you here?", "Mutual acquaintance", "Keep in touch", "Connect on LinkedIn"],
        systemPromptGoal: "Act as an attendee at a technology meetup starting a casual conversation."
      }
    ]
  },
  {
    id: "mod-grammar",
    code: "mod-grammar",
    title: "Grammar & Sentence Enhancement",
    description: "Eliminate common grammatical errors, master complex tenses, and use natural idioms correctly.",
    category: "ACADEMIC",
    scenariosCount: 4,
    badgeLevel: "All Levels",
    scenarios: [
      {
        id: "sc-past-perfect",
        title: "Storytelling with Past Tenses",
        description: "Practice using Past Simple vs Past Continuous vs Past Perfect when telling engaging stories.",
        category: "Tenses",
        difficulty: "Intermediate",
        estimatedMinutes: 10,
        keyVocabulary: ["Had already left", "Was walking", "Discovered", "Realized"],
        systemPromptGoal: "Act as an encouraging grammar tutor asking open questions that require past tenses."
      }
    ]
  }
];

export async function fetchFluencyModules(): Promise<FluencyModule[]> {
  try {
    const response = await fetchWithAuth("/english/subjects");
    if (!response.ok) return MOCK_FLUENCY_MODULES;
    const data = await response.json();
    if (data.subjects && Array.isArray(data.subjects) && data.subjects.length > 0) {
      return data.subjects.map((s: any) => ({
        id: String(s.id),
        code: s.code,
        title: s.title,
        description: s.description || "",
        category: s.category || "ACADEMIC",
        scenariosCount: s.totalScenarios || s.scenarios?.length || 4,
        completedScenarios: s.completedScenarios || 0,
        progressPercent: s.progressPercent || 0,
        badgeLevel: "Intermediate",
        scenarios: (s.scenarios || []).map((sc: any) => ({
          id: String(sc.id),
          title: sc.title,
          description: sc.description || "",
          category: sc.category || "Practical Speaking",
          difficulty: sc.difficulty || "Intermediate",
          estimatedMinutes: sc.estimatedMinutes || 10,
          keyVocabulary: sc.keyVocabulary || [],
          systemPromptGoal: sc.systemPromptGoal || "",
          is_completed: sc.is_completed || false
        }))
      }));
    }
    return MOCK_FLUENCY_MODULES;
  } catch {
    return MOCK_FLUENCY_MODULES;
  }
}

export async function fetchSubjectChapters(subjectId: string): Promise<{ subject: any; chapters: any[] } | null> {
  try {
    const response = await fetchWithAuth(`/english/subjects/${subjectId}/chapters`);
    if (!response.ok) return null;
    return await response.json();
  } catch {
    return null;
  }
}

export async function fetchScenarioById(id: string): Promise<Scenario | null> {
  try {
    if (!isNaN(Number(id))) {
      const response = await fetchWithAuth(`/english/topics/${id}`);
      if (response.ok) {
        const data = await response.json();
        if (data.scenario) return data.scenario;
      }
    }
  } catch {
    // Fall back to mock lookup if API is unseeded or unavailable
  }

  const modules = await fetchFluencyModules();
  for (const mod of modules) {
    const found = mod.scenarios.find(s => s.id === id);
    if (found) return found;
  }
  return MOCK_FLUENCY_MODULES[0].scenarios[0];
}
