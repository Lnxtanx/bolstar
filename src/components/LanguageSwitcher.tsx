import React, { useState, useRef, useEffect } from "react";
import { Globe, Check, Search, ChevronDown } from "lucide-react";
import { useTranslation } from "react-i18next";
import { UI_LANGUAGES, resolveUiLanguage } from "@/i18n/languages";
import { changeUiLanguage } from "@/i18n";

interface LanguageSwitcherProps {
  compact?: boolean;
  syncBackend?: boolean;
  align?: "left" | "right";
}

export const LanguageSwitcher: React.FC<LanguageSwitcherProps> = ({
  compact = false,
  syncBackend = true,
  align = "right",
}) => {
  const { i18n, t } = useTranslation();
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [switching, setSwitching] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const currentMeta = resolveUiLanguage(i18n.language);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    if (open) document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, [open]);

  const filtered = UI_LANGUAGES.filter((l) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      l.englishName.toLowerCase().includes(q) ||
      l.nativeLabel.toLowerCase().includes(q) ||
      l.code.toLowerCase().includes(q)
    );
  });

  const handleSelect = async (code: string) => {
    try {
      setSwitching(true);
      await changeUiLanguage(code, { syncBackend });
      setOpen(false);
      setSearch("");
    } finally {
      setSwitching(false);
    }
  };

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((p) => !p)}
        aria-label={t("common.chooseLanguage")}
        className={`inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white hover:border-[#38B6FF] hover:bg-[#EBF7FF] text-[#0B0F19] font-bold transition shadow-xs cursor-pointer ${
          compact ? "px-2.5 py-1.5 text-xs" : "px-3.5 py-1.5 text-xs"
        }`}
      >
        <Globe className="w-3.5 h-3.5 text-[#38B6FF] shrink-0" />
        <span className="truncate max-w-[90px] sm:max-w-none">{currentMeta.nativeLabel}</span>
        <ChevronDown className={`w-3.5 h-3.5 text-slate-400 transition-transform ${open ? "rotate-180" : ""}`} />
      </button>

      {open && (
        <div
          dir="ltr"
          className={`absolute ${align === "left" ? "left-0" : "right-0"} mt-2 w-72 sm:w-80 bg-white rounded-2xl border border-slate-200 shadow-2xl shadow-slate-900/15 z-50 overflow-hidden`}
        >
          <div className="p-3 border-b border-slate-100 bg-[#FFFEFA] space-y-2">
            <p className="text-[11px] font-extrabold uppercase tracking-wider text-slate-500">
              {t("common.chooseLanguage")}
            </p>
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={t("common.searchLanguage")}
                className="w-full h-8 rounded-xl border border-slate-200 bg-white pl-8 pr-3 text-xs text-[#0B0F19] placeholder-slate-400 focus:outline-none focus:border-[#38B6FF]"
                autoFocus
              />
            </div>
          </div>

          <div className="max-h-72 overflow-y-auto p-2 grid grid-cols-1 gap-1">
            {filtered.map((lang) => {
              const isSelected = lang.code === currentMeta.code;
              return (
                <button
                  key={lang.code}
                  type="button"
                  disabled={switching}
                  onClick={() => handleSelect(lang.code)}
                  className={`w-full px-3 py-2 rounded-xl text-left flex items-center justify-between transition cursor-pointer ${
                    isSelected
                      ? "bg-[#EBF7FF] text-[#0369A1] font-extrabold border border-[#BAE6FD]"
                      : "hover:bg-slate-50 text-[#0B0F19] font-semibold"
                  }`}
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="text-xs sm:text-sm truncate">{lang.nativeLabel}</span>
                    {lang.code !== "en" && lang.nativeLabel.toLowerCase() !== lang.englishName.toLowerCase() && (
                      <span className="text-[11px] text-slate-500 font-medium truncate">
                        ({lang.englishName})
                      </span>
                    )}
                  </div>
                  {isSelected && <Check className="w-4 h-4 text-[#0284C7] shrink-0" />}
                </button>
              );
            })}
            {filtered.length === 0 && (
              <p className="text-xs text-slate-500 text-center py-4">{t("common.noLanguageMatch")}</p>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default LanguageSwitcher;
