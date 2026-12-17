export interface LanguageOption {
  label: string;
  value: string;
  group: "indian" | "other";
}

export const INDIAN_LANGUAGE_OPTIONS: LanguageOption[] = [
  { label: "Hindi (हिन्दी)", value: "Hindi", group: "indian" },
  { label: "Bengali (বাংলা)", value: "Bengali", group: "indian" },
  { label: "Marathi (मराठी)", value: "Marathi", group: "indian" },
  { label: "Telugu (తెలుగు)", value: "Telugu", group: "indian" },
  { label: "Tamil (தமிழ்)", value: "Tamil", group: "indian" },
  { label: "Gujarati (ગુજરાતી)", value: "Gujarati", group: "indian" },
  { label: "Kannada (ಕನ್ನಡ)", value: "Kannada", group: "indian" },
  { label: "Malayalam (മലയാളം)", value: "Malayalam", group: "indian" },
  { label: "Punjabi (ਪੰਜਾਬੀ)", value: "Punjabi", group: "indian" },
  { label: "Odia (ଓଡ଼ିଆ)", value: "Odia", group: "indian" },
  { label: "Assamese (অসমীয়া)", value: "Assamese", group: "indian" },
  { label: "Urdu (اردو)", value: "Urdu", group: "indian" },
  { label: "Konkani (कोंकणी)", value: "Konkani", group: "indian" },
  { label: "Maithili (मैथिली)", value: "Maithili", group: "indian" },
  { label: "Manipuri (মৈতৈলোন্)", value: "Manipuri", group: "indian" },
  { label: "Nepali (नेपाली)", value: "Nepali", group: "indian" },
  { label: "Kashmiri (कॉशुर)", value: "Kashmiri", group: "indian" },
  { label: "Sindhi (सिंधी)", value: "Sindhi", group: "indian" },
  { label: "Bhojpuri (भोजपुरी)", value: "Bhojpuri", group: "indian" },
  { label: "Sanskrit (संस्कृतम्)", value: "Sanskrit", group: "indian" },
];

export const GLOBAL_LANGUAGE_OPTIONS: LanguageOption[] = [
  { label: "Spanish (Español)", value: "Spanish", group: "other" },
  { label: "French (Français)", value: "French", group: "other" },
  { label: "Arabic (العربية)", value: "Arabic", group: "other" },
  { label: "German (Deutsch)", value: "German", group: "other" },
  { label: "Portuguese (Português)", value: "Portuguese", group: "other" },
  { label: "Mandarin Chinese (中文)", value: "Chinese", group: "other" },
  { label: "Japanese (日本語)", value: "Japanese", group: "other" },
  { label: "Korean (한국어)", value: "Korean", group: "other" },
  { label: "Russian (Русский)", value: "Russian", group: "other" },
  { label: "None (English Only)", value: "None", group: "other" },
];

export const SECOND_LANGUAGE_OPTIONS: LanguageOption[] = [
  ...INDIAN_LANGUAGE_OPTIONS,
  ...GLOBAL_LANGUAGE_OPTIONS,
];
