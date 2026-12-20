import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowRight, Mail } from "lucide-react";
import { useTranslation } from "react-i18next";
import { loginUser } from "@/lib/api/auth";
import { toast } from "sonner";
import { BolStarLogo } from "@/components/BolStarLogo";
import { LanguageSwitcher } from "@/components/LanguageSwitcher";

export const Login: React.FC = () => {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { t } = useTranslation();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) {
      toast.error(t("auth.enterCredsToast"));
      return;
    }

    setLoading(true);
    try {
      await loginUser(email);
      toast.success(t("auth.welcomeBack"));
      navigate("/dashboard");
    } catch (err: any) {
      toast.error(err.message || t("landing.loginFailed"));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bolstar-surface flex flex-col justify-center py-12 px-6 lg:px-8 text-[#0B0F19] font-['Plus_Jakarta_Sans','Inter','Noto_Sans_Devanagari',system-ui,sans-serif]">
      <div className="fixed top-4 right-4 z-30">
        <LanguageSwitcher syncBackend={false} />
      </div>

      <div className="sm:mx-auto sm:w-full sm:max-w-md text-center space-y-3">
        <Link to="/" className="inline-flex items-center justify-center">
          <BolStarLogo size="lg" />
        </Link>
        <h2 className="text-2xl font-black text-[#0B0F19]">{t("auth.loginTitle")}</h2>
        <p className="text-xs text-slate-500 font-medium">{t("auth.loginSubtitle")}</p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-white py-8 px-6 shadow-xl shadow-[#38B6FF]/10 rounded-3xl border border-slate-200">
          <form className="space-y-4" onSubmit={handleSubmit}>
            <div>
              <label className="block text-xs font-extrabold uppercase tracking-wider text-slate-600 mb-1.5">
                {t("auth.inputLabel")}
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
                <input
                  type="text"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder={t("landing.inputPlaceholder")}
                  required
                  className="w-full pl-10 pr-4 py-3 bg-[#FFFEFA] border border-slate-200 rounded-2xl text-sm text-[#0B0F19] placeholder-slate-400 focus:outline-none focus:border-[#38B6FF] focus:bg-white transition"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 px-4 bg-[#0B0F19] hover:bg-slate-800 text-white font-extrabold rounded-2xl text-sm shadow-sm transition flex items-center justify-center gap-2 mt-2 cursor-pointer"
            >
              {loading ? t("auth.loggingIn") : t("auth.loginBtn")} <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          <div className="mt-6 text-center text-xs text-slate-500">
            {t("auth.noAccount")}{" "}
            <Link to="/signup" className="text-[#0284C7] font-bold hover:underline">
              {t("auth.createOneNow")}
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};
