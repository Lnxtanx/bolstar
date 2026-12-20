import React from "react";
import { Link } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { useTranslation } from "react-i18next";
import { BolStarLogo } from "@/components/BolStarLogo";

export const NotFound: React.FC = () => {
  const { t } = useTranslation();

  return (
    <div className="min-h-screen bolstar-surface flex flex-col items-center justify-center p-6 text-center text-[#0B0F19] font-['Plus_Jakarta_Sans','Inter','Noto_Sans_Devanagari',system-ui,sans-serif]">
      <div className="mb-6">
        <BolStarLogo size="lg" />
      </div>
      <h1 className="text-6xl font-black text-[#0B0F19] mb-2">404</h1>
      <h2 className="text-xl font-bold text-slate-700 mb-3">{t("notFound.heading")}</h2>
      <p className="text-sm text-slate-500 max-w-sm mb-6 leading-relaxed">
        {t("notFound.desc")}
      </p>
      <Link
        to="/dashboard"
        className="px-6 py-3 bg-[#38B6FF] hover:bg-[#1CA7FA] text-white text-xs font-extrabold rounded-full shadow-md shadow-[#38B6FF]/25 transition flex items-center gap-2 active:scale-95"
      >
        <ArrowLeft className="w-4 h-4" /> {t("notFound.returnHome")}
      </Link>
    </div>
  );
};
