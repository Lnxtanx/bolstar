import i18n from "i18next";
import { initReactI18next } from "react-i18next";
import enTranslation from "@/locales/en.json";
import hinglishTranslation from "@/locales/hinglish.json";
import { resolveUiLanguage, type UiLanguageCode, type UiLanguageMeta } from "./languages";
import { fetchWithAuth } from "@/lib/api/interceptors";

export const UI_LANG_STORAGE_KEY = "bolstar_ui_lang";

const localeLoaders: Record<Exclude<UiLanguageCode, "en">, () => Promise<{ default: Record<string, unknown> }>> = {
  hinglish: () => import("@/locales/hinglish.json"),
  hi: () => import("@/locales/hi.json"),
  bn: () => import("@/locales/bn.json"),
  mr: () => import("@/locales/mr.json"),
  te: () => import("@/locales/te.json"),
  ta: () => import("@/locales/ta.json"),
  gu: () => import("@/locales/gu.json"),
  kn: () => import("@/locales/kn.json"),
  ml: () => import("@/locales/ml.json"),
  pa: () => import("@/locales/pa.json"),
  or: () => import("@/locales/or.json"),
  as: () => import("@/locales/as.json"),
  ur: () => import("@/locales/ur.json"),
  kok: () => import("@/locales/kok.json"),
  mai: () => import("@/locales/mai.json"),
  mni: () => import("@/locales/mni.json"),
  ne: () => import("@/locales/ne.json"),
  ks: () => import("@/locales/ks.json"),
  sd: () => import("@/locales/sd.json"),
  bho: () => import("@/locales/bho.json"),
  sa: () => import("@/locales/sa.json"),
};

function applyDocumentDirection(meta: UiLanguageMeta) {
  if (typeof document !== "undefined") {
    document.documentElement.lang = meta.code;
    document.documentElement.dir = meta.dir;
  }
}

function detectInitialLanguage(): UiLanguageMeta {
  if (typeof window === "undefined") return resolveUiLanguage("hinglish");
  const saved = localStorage.getItem(UI_LANG_STORAGE_KEY);
  if (saved) return resolveUiLanguage(saved);

  try {
    const rawUser = localStorage.getItem("cloop_user");
    if (rawUser) {
      const parsed = JSON.parse(rawUser);
      if (parsed?.second_language) {
        return resolveUiLanguage(parsed.second_language);
      }
    }
  } catch {
    // Ignore invalid storage JSON
  }

  return resolveUiLanguage("hinglish");
}

export async function ensureLocaleLoaded(code: UiLanguageCode) {
  if (code === "en" || code === "hinglish" || i18n.hasResourceBundle(code, "translation")) {
    return;
  }
  const loader = localeLoaders[code];
  if (!loader) return;
  const mod = await loader();
  i18n.addResourceBundle(code, "translation", mod.default, true, true);
}

export async function changeUiLanguage(
  input: string,
  options: { syncBackend?: boolean } = {}
): Promise<UiLanguageMeta> {
  const meta = resolveUiLanguage(input);
  await ensureLocaleLoaded(meta.code);
  await i18n.changeLanguage(meta.code);
  applyDocumentDirection(meta);

  if (typeof window !== "undefined") {
    localStorage.setItem(UI_LANG_STORAGE_KEY, meta.code);
    try {
      const rawUser = localStorage.getItem("cloop_user");
      if (rawUser) {
        const userObj = JSON.parse(rawUser);
        userObj.second_language = meta.backendValue;
        localStorage.setItem("cloop_user", JSON.stringify(userObj));
      }
    } catch {
      // Ignore storage error
    }
  }

  if (options.syncBackend && typeof window !== "undefined" && localStorage.getItem("cloop_token")) {
    fetchWithAuth("/learner-profile", {
      method: "PUT",
      body: JSON.stringify({ second_language: meta.backendValue }),
    }).catch(() => {});
  }

  return meta;
}

const initialMeta = detectInitialLanguage();
applyDocumentDirection(initialMeta);

i18n.use(initReactI18next).init({
  resources: {
    en: { translation: enTranslation },
    hinglish: { translation: hinglishTranslation },
  },
  lng: initialMeta.code === "en" || initialMeta.code === "hinglish" ? initialMeta.code : "hinglish",
  fallbackLng: "en",
  interpolation: {
    escapeValue: false,
  },
});

if (initialMeta.code !== "en" && initialMeta.code !== "hinglish") {
  ensureLocaleLoaded(initialMeta.code)
    .then(() => i18n.changeLanguage(initialMeta.code))
    .catch(() => {});
}

export default i18n;
