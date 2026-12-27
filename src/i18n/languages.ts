export type UiLanguageCode =
  | "en"
  | "hinglish"
  | "hi"
  | "bn"
  | "mr"
  | "te"
  | "ta"
  | "gu"
  | "kn"
  | "ml"
  | "pa"
  | "or"
  | "as"
  | "ur"
  | "kok"
  | "mai"
  | "mni"
  | "ne"
  | "ks"
  | "sd"
  | "bho"
  | "sa";

export interface UiLanguageMeta {
  code: UiLanguageCode;
  backendValue: string;
  englishName: string;
  nativeLabel: string;
  dir: "ltr" | "rtl";
}

export const UI_LANGUAGES: UiLanguageMeta[] = [
  { code: "en", backendValue: "English", englishName: "English", nativeLabel: "English", dir: "ltr" },
  { code: "hinglish", backendValue: "Hinglish", englishName: "Hinglish", nativeLabel: "Hinglish (Hindi + Eng)", dir: "ltr" },
  { code: "hi", backendValue: "Hindi", englishName: "Hindi", nativeLabel: "हिन्दी", dir: "ltr" },
  { code: "bn", backendValue: "Bengali", englishName: "Bengali", nativeLabel: "বাংলা", dir: "ltr" },
  { code: "mr", backendValue: "Marathi", englishName: "Marathi", nativeLabel: "मराठी", dir: "ltr" },
  { code: "te", backendValue: "Telugu", englishName: "Telugu", nativeLabel: "తెలుగు", dir: "ltr" },
  { code: "ta", backendValue: "Tamil", englishName: "Tamil", nativeLabel: "தமிழ்", dir: "ltr" },
  { code: "gu", backendValue: "Gujarati", englishName: "Gujarati", nativeLabel: "ગુજરાતી", dir: "ltr" },
  { code: "kn", backendValue: "Kannada", englishName: "Kannada", nativeLabel: "ಕನ್ನಡ", dir: "ltr" },
  { code: "ml", backendValue: "Malayalam", englishName: "Malayalam", nativeLabel: "മലയാളം", dir: "ltr" },
  { code: "pa", backendValue: "Punjabi", englishName: "Punjabi", nativeLabel: "ਪੰਜਾਬੀ", dir: "ltr" },
  { code: "or", backendValue: "Odia", englishName: "Odia", nativeLabel: "ଓଡ଼ିଆ", dir: "ltr" },
  { code: "as", backendValue: "Assamese", englishName: "Assamese", nativeLabel: "অসমীয়া", dir: "ltr" },
  { code: "ur", backendValue: "Urdu", englishName: "Urdu", nativeLabel: "اردو", dir: "rtl" },
  { code: "kok", backendValue: "Konkani", englishName: "Konkani", nativeLabel: "कोंकणी", dir: "ltr" },
  { code: "mai", backendValue: "Maithili", englishName: "Maithili", nativeLabel: "मैथिली", dir: "ltr" },
  { code: "mni", backendValue: "Manipuri", englishName: "Manipuri", nativeLabel: "মৈতৈলোন্", dir: "ltr" },
  { code: "ne", backendValue: "Nepali", englishName: "Nepali", nativeLabel: "नेपाली", dir: "ltr" },
  { code: "ks", backendValue: "Kashmiri", englishName: "Kashmiri", nativeLabel: "कॉशुर", dir: "ltr" },
  { code: "sd", backendValue: "Sindhi", englishName: "Sindhi", nativeLabel: "सिंधी", dir: "ltr" },
  { code: "bho", backendValue: "Bhojpuri", englishName: "Bhojpuri", nativeLabel: "भोजपुरी", dir: "ltr" },
  { code: "sa", backendValue: "Sanskrit", englishName: "Sanskrit", nativeLabel: "संस्कृतम्", dir: "ltr" },
];

const BY_CODE = new Map<string, UiLanguageMeta>(UI_LANGUAGES.map((l) => [l.code, l]));
const BY_BACKEND = new Map<string, UiLanguageMeta>(
  UI_LANGUAGES.map((l) => [l.backendValue.toLowerCase(), l])
);

export function resolveUiLanguage(input?: string | null): UiLanguageMeta {
  const clean = String(input || "").trim().toLowerCase();
  if (!clean) return UI_LANGUAGES[0];
  if (BY_CODE.has(clean)) return BY_CODE.get(clean)!;
  if (BY_BACKEND.has(clean)) return BY_BACKEND.get(clean)!;
  for (const lang of UI_LANGUAGES) {
    if (clean.includes(lang.englishName.toLowerCase()) || clean === lang.nativeLabel.toLowerCase()) {
      return lang;
    }
  }
  return UI_LANGUAGES[0];
}
