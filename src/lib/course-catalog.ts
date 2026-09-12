/**
 * Course Catalog — Static data for the 5 voice practice tracks.
 * 
 * This is the frontend-side copy used to render track tiles and chapter lists.
 * The backend has its own copy in services/voice-session-prompts.js used for
 * system prompt assembly.
 */

export interface ChapterDef {
  key: string;
  title: string;
  level: string;
  estimatedMinutes: number;
  topics: string[];
}

export interface TrackDef {
  key: string;
  name: string;
  subtitle: string;
  icon: string; // lucide icon name
  color: string; // accent color for the tile
  chapters: ChapterDef[];
}

export const TRACKS: TrackDef[] = [
  {
    key: "interview_prep",
    name: "Practice for a Job Interview",
    subtitle: "From self-introduction to handling tricky questions",
    icon: "Briefcase",
    color: "#4F46E5", // Indigo
    chapters: [
      {
        key: "getting_ready",
        title: "Getting Ready",
        level: "Beginner",
        estimatedMinutes: 7,
        topics: [
          "Asks about the job you're applying for",
          "Practises saying the company and role name aloud",
        ],
      },
      {
        key: "telling_about_yourself",
        title: "Telling Them About Yourself",
        level: "Beginner",
        estimatedMinutes: 7,
        topics: [
          "Drills a 4-line self-introduction until smooth",
          "Talking about your education and background",
          "Naming your strengths in plain words",
        ],
      },
      {
        key: "common_questions",
        title: "The Questions Everyone Asks",
        level: "Intermediate",
        estimatedMinutes: 8,
        topics: [
          "Why do you want this job?",
          "Your strengths and weaknesses",
          "Where do you see yourself in a few years?",
          "Why should we hire you?",
        ],
      },
      {
        key: "talking_about_experience",
        title: "Talking About What You've Done",
        level: "Intermediate",
        estimatedMinutes: 8,
        topics: [
          "Builds one STAR story from your real life",
          "Talking about a challenge or mistake",
          "Working in a team",
        ],
      },
      {
        key: "tricky_moments",
        title: "When You Don't Know the Answer",
        level: "Intermediate",
        estimatedMinutes: 7,
        topics: [
          "Could you repeat that?",
          "I'm not sure, but…",
          "Explaining gaps in your resume",
          "Staying calm under stress",
        ],
      },
      {
        key: "finishing_well",
        title: "Finishing Well",
        level: "Intermediate",
        estimatedMinutes: 7,
        topics: [
          "Closing lines that leave an impression",
          "Asking a question back to the interviewer",
          "Short thank-you message after the interview",
        ],
      },
    ],
  },
  {
    key: "everyday_english",
    name: "Talk to People Every Day",
    subtitle: "Greetings, friends, family, and daily conversations",
    icon: "MessageCircle",
    color: "#059669", // Emerald
    chapters: [
      {
        key: "saying_hello",
        title: "Saying Hello",
        level: "Beginner",
        estimatedMinutes: 7,
        topics: [
          "Greet a neighbour",
          "Ask how someone is",
          "End a chat politely",
        ],
      },
      {
        key: "talking_with_friends",
        title: "Talking with Friends",
        level: "Beginner",
        estimatedMinutes: 7,
        topics: [
          "Make a plan together",
          "Invite someone",
          "Say no politely",
        ],
      },
      {
        key: "at_home",
        title: "At Home",
        level: "Beginner",
        estimatedMinutes: 7,
        topics: [
          "Talk about your day",
          "Ask elders respectfully",
          "Say how you feel",
        ],
      },
      {
        key: "meeting_new_people",
        title: "Meeting New People",
        level: "Intermediate",
        estimatedMinutes: 7,
        topics: [
          "Introduce yourself at a function",
          "Small talk with someone you just met",
          "Give and receive compliments",
        ],
      },
      {
        key: "casual_work_chat",
        title: "At Work, Not About Work",
        level: "Intermediate",
        estimatedMinutes: 7,
        topics: [
          "Lunch break conversations",
          "Weekend talk with colleagues",
          "Festival and birthday wishes",
        ],
      },
      {
        key: "opinions_and_situations",
        title: "Saying What You Think",
        level: "Intermediate",
        estimatedMinutes: 7,
        topics: [
          "Give an opinion simply",
          "Disagree politely",
          "Handle a small misunderstanding",
        ],
      },
    ],
  },
  {
    key: "grammar_sentences",
    name: "Make Correct Sentences",
    subtitle: "Fix common mistakes — the tutor never says 'past tense'",
    icon: "PenLine",
    color: "#D97706", // Amber
    chapters: [
      {
        key: "building_a_sentence",
        title: "Building a Sentence",
        level: "Beginner",
        estimatedMinutes: 7,
        topics: [
          "Missing articles: a, an, the",
          "Subject–verb order",
          "Singular and plural",
        ],
      },
      {
        key: "talking_about_now",
        title: "Talking About Now",
        level: "Beginner",
        estimatedMinutes: 7,
        topics: [
          "Fixing 'I am liking' → 'I like'",
          "He go → he goes",
          "Present simple vs. continuous",
        ],
      },
      {
        key: "before_and_later",
        title: "Before and Later",
        level: "Intermediate",
        estimatedMinutes: 7,
        topics: [
          "Past tense endings",
          "Irregular verbs",
          "Will vs. going to",
        ],
      },
      {
        key: "asking_questions",
        title: "Asking Questions",
        level: "Intermediate",
        estimatedMinutes: 7,
        topics: [
          "Do / does / did questions",
          "Wh- word order",
          "Making negatives",
        ],
      },
      {
        key: "joining_ideas",
        title: "Joining Your Ideas",
        level: "Intermediate",
        estimatedMinutes: 7,
        topics: [
          "in / on / at — common preposition mistakes",
          "Because, so, but — connecting sentences",
          "Correct word order",
        ],
      },
      {
        key: "longer_sentences",
        title: "Longer Sentences",
        level: "Advanced",
        estimatedMinutes: 8,
        topics: [
          "Can, could, should, would, must",
          "Bigger, biggest — comparisons",
          "Indian-English fixes: prepone, revert, doing the needful",
        ],
      },
    ],
  },
  {
    key: "pronunciation",
    name: "Say Words Clearly",
    subtitle: "Sounds, stress, and rhythm — the tutor listens to your voice",
    icon: "Volume2",
    color: "#DC2626", // Red
    chapters: [
      {
        key: "sounds_of_english",
        title: "The Sounds of English",
        level: "Beginner",
        estimatedMinutes: 7,
        topics: [
          "Long vs. short vowels",
          "Sounds absent from most Indian languages",
          "Minimal pairs: ship/sheep, van/wine",
        ],
      },
      {
        key: "hard_sounds",
        title: "The Hard Sounds",
        level: "Beginner",
        estimatedMinutes: 7,
        topics: [
          "The 'th' sound: think, this",
          "v and w: very, west",
          "Silent letters: know, hour",
          "p/f and b/v confusions",
        ],
      },
      {
        key: "word_stress",
        title: "Which Part of the Word is Loud",
        level: "Intermediate",
        estimatedMinutes: 7,
        topics: [
          "Two-syllable stress: PREsent vs preSENT",
          "Longer words stress patterns",
          "Commonly mispronounced words",
        ],
      },
      {
        key: "sentence_stress",
        title: "Which Word in the Sentence is Loud",
        level: "Intermediate",
        estimatedMinutes: 7,
        topics: [
          "Stressing important words",
          "Weak sounds: the, of, to, a",
          "Linking words together: an_apple",
        ],
      },
      {
        key: "intonation",
        title: "Going Up and Going Down",
        level: "Intermediate",
        estimatedMinutes: 7,
        topics: [
          "Rising tone for questions",
          "Falling tone for statements",
          "Sounding polite vs. sounding rude",
        ],
      },
      {
        key: "clarity_confidence",
        title: "Speaking So People Understand",
        level: "Advanced",
        estimatedMinutes: 7,
        topics: [
          "Speaking slowly and clearly",
          "Reducing mother-tongue influence",
          "Self-recording and listening back",
        ],
      },
    ],
  },
  {
    key: "free_practice",
    name: "Practice Anything You Want",
    subtitle: "Tell Cloop what you want to practise — anything goes",
    icon: "Sparkles",
    color: "#7C3AED", // Violet
    chapters: [
      {
        key: "free_talk",
        title: "Free Conversation",
        level: "Any",
        estimatedMinutes: 10,
        topics: [
          "Tell Cloop what you want to practise",
          "Any topic, any situation",
          "Speak or describe what you need help with",
        ],
      },
    ],
  },
];

/**
 * Look up a track by its key.
 */
export function getTrack(trackKey: string): TrackDef | undefined {
  return TRACKS.find((t) => t.key === trackKey);
}

/**
 * Look up a chapter within a track.
 */
export function getChapter(trackKey: string, chapterKey: string): ChapterDef | undefined {
  const track = getTrack(trackKey);
  if (!track) return undefined;
  return track.chapters.find((c) => c.key === chapterKey);
}

/**
 * Get the track icon component name (for dynamic import with lucide).
 */
export function getTrackIcon(trackKey: string): string {
  return getTrack(trackKey)?.icon ?? "Mic";
}
