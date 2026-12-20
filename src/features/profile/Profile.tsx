import React, { useEffect, useState } from "react";
import { DashboardLayout } from "@/layouts/DashboardLayout";
import { getCurrentUser, logoutUser } from "@/lib/api/auth";
import { SECOND_LANGUAGE_OPTIONS } from "@/lib/languages";
import { getEnglishCatalog, updateCourseSettings, type GigRoleCatalog } from "@/lib/api/voice-sessions";
import { fetchWithAuth } from "@/lib/api/interceptors";
import { Save, LogOut } from "lucide-react";
import { toast } from "sonner";

export const Profile: React.FC = () => {
  const user = getCurrentUser();
  const [name, setName] = useState(user?.name || "Learner");
  const [email] = useState(user?.email || "learner@bolstar");
  const [gigRole, setGigRole] = useState("driver");
  const [roles, setRoles] = useState<GigRoleCatalog[]>([]);
  const [fluencyLevel, setFluencyLevel] = useState<"basic" | "intermediate" | "advanced">("basic");
  const [secondLanguage, setSecondLanguage] = useState(
    user?.second_language || user?.preferred_language || "Hindi"
  );

  useEffect(() => {
    getEnglishCatalog()
      .then((res) => {
        if (res.secondLanguage) setSecondLanguage(res.secondLanguage);
        if (res.gig?.roles) setRoles(res.gig.roles);
        if (res.gig?.progress?.role) setGigRole(res.gig.progress.role);
        if (res.speechSpeed) {
          const sp = String(res.speechSpeed).toLowerCase();
          if (sp.includes("adv")) setFluencyLevel("advanced");
          else if (sp.includes("inter")) setFluencyLevel("intermediate");
          else setFluencyLevel("basic");
        }
      })
      .catch(() => {});
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const updatedUser = {
      ...user,
      name,
      course_track: "gig",
      fluencyLevel,
      second_language: secondLanguage,
    };
    localStorage.setItem("cloop_user", JSON.stringify(updatedUser));
    await Promise.all([
      fetchWithAuth("/learner-profile", {
        method: "PUT",
        body: JSON.stringify({ second_language: secondLanguage }),
      }).catch(() => {}),
      updateCourseSettings({
        activeCourse: "gig",
        gigRole,
        speechSpeed: fluencyLevel,
      }).catch(() => {}),
    ]);
    toast.success("BolStar preferences saved!");
  };

  const firstName = name ? name.split(" ")[0] : "Learner";

  return (
    <DashboardLayout title="Profile & Settings">
      <div className="w-full max-w-3xl space-y-5 sm:space-y-6 pb-16 sm:pb-24 text-[#0B0F19] font-['Plus_Jakarta_Sans','Inter',system-ui,sans-serif]">
        {/* Header */}
        <div className="pt-1 space-y-1 sm:space-y-1.5 text-left">
          <h1 className="text-2xl sm:text-4xl font-black text-[#0B0F19] tracking-tight flex items-center gap-2">
            <span>Hi {firstName}</span>
            <span className="inline-block animate-wave origin-[70%_70%]">👋</span>
          </h1>
          <p className="text-xs sm:text-base text-slate-600 font-medium leading-relaxed">
            Manage your job role, coach speaking speed, and support language
          </p>
          <div className="pt-0.5">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#EBF7FF] text-[#0369A1] border border-[#BAE6FD] text-[10px] sm:text-[11px] font-extrabold tracking-wider uppercase">
              <span className="w-1.5 h-1.5 rounded-full bg-[#38B6FF]" />
              BOLSTAR LEARNER
            </span>
          </div>
        </div>

        {/* Profile Card */}
        <div className="bg-white border border-slate-200 p-4 sm:p-8 rounded-2xl sm:rounded-3xl shadow-sm space-y-5 sm:space-y-6 text-left">
          <div className="flex items-center justify-between gap-4 border-b border-slate-100 pb-5 sm:pb-6">
            <div className="flex items-center gap-3.5 sm:gap-4 min-w-0">
              <div className="w-12 h-12 sm:w-16 sm:h-16 rounded-2xl bg-[#EBF7FF] border border-[#BAE6FD] text-[#0284C7] flex items-center justify-center text-xl sm:text-2xl font-black shrink-0">
                {name.charAt(0).toUpperCase()}
              </div>
              <div className="min-w-0">
                <h3 className="text-lg sm:text-xl font-extrabold text-[#0B0F19] truncate">{name}</h3>
                <p className="text-xs text-slate-500 truncate mt-0.5">{email}</p>
                {(user?.guest_id || user?.phone) && (
                  <p className="text-[11px] text-slate-400 truncate mt-1">
                    {user?.guest_id ? `ID: ${user.guest_id}` : ""}
                    {user?.guest_id && user?.phone ? " · " : ""}
                    {user?.phone || ""}
                  </p>
                )}
              </div>
            </div>

            <button
              type="button"
              onClick={() => logoutUser()}
              className="px-4 py-2 sm:px-5 sm:py-2.5 rounded-xl text-xs sm:text-sm font-bold text-rose-600 hover:text-white bg-rose-50 hover:bg-rose-600 border border-rose-200 hover:border-rose-600 transition-all flex items-center gap-2 cursor-pointer active:scale-95 shrink-0"
              title="Log Out of your account"
            >
              <LogOut className="w-4 h-4" />
              <span>Log Out</span>
            </button>
          </div>

          <form onSubmit={handleSave} className="space-y-5">
            <div>
              <label className="block text-xs font-extrabold uppercase tracking-wider text-slate-600 mb-2">
                Full Name
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full bg-[#FFFEFA] border border-slate-200 rounded-xl px-4 py-3 text-sm text-[#0B0F19] focus:outline-none focus:border-[#38B6FF] focus:bg-white transition-all"
              />
            </div>

            {roles.length > 0 && (
              <div>
                <label className="block text-xs font-extrabold uppercase tracking-wider text-slate-600 mb-2">
                  Your Job Role
                </label>
                <select
                  value={gigRole}
                  onChange={(e) => setGigRole(e.target.value)}
                  className="w-full bg-[#FFFEFA] border border-slate-200 rounded-xl px-4 py-3 text-sm text-[#0B0F19] focus:outline-none focus:border-[#38B6FF] focus:bg-white transition-all cursor-pointer"
                >
                  {roles.map((r) => (
                    <option key={r.key} value={r.key}>
                      {r.name}
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div>
              <label className="block text-xs font-extrabold uppercase tracking-wider text-slate-600 mb-2">
                Coach Speaking Speed
              </label>
              <select
                value={fluencyLevel}
                onChange={(e) => setFluencyLevel(e.target.value as "basic" | "intermediate" | "advanced")}
                className="w-full bg-[#FFFEFA] border border-slate-200 rounded-xl px-4 py-3 text-sm text-[#0B0F19] focus:outline-none focus:border-[#38B6FF] focus:bg-white transition-all cursor-pointer"
              >
                <option value="basic">Basic (0.8x · Slow &amp; clear + maximum local language help)</option>
                <option value="intermediate">Intermediate (0.9x · Steady pace)</option>
                <option value="advanced">Advanced (1.0x · Natural pace)</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-extrabold uppercase tracking-wider text-slate-600 mb-2">
                Support Language
              </label>
              <select
                value={secondLanguage}
                onChange={(e) => setSecondLanguage(e.target.value)}
                className="w-full bg-[#FFFEFA] border border-slate-200 rounded-xl px-4 py-3 text-sm text-[#0B0F19] focus:outline-none focus:border-[#38B6FF] focus:bg-white transition-all cursor-pointer"
              >
                {SECOND_LANGUAGE_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
              <button
                type="submit"
                className="px-6 py-3 bg-[#38B6FF] hover:bg-[#1CA7FA] text-white font-extrabold rounded-full text-sm shadow-md shadow-[#38B6FF]/25 transition-all active:scale-95 flex items-center gap-2 cursor-pointer"
              >
                <Save className="w-4 h-4" /> Save Preferences
              </button>

              <button
                type="button"
                onClick={() => logoutUser()}
                className="px-5 py-2.5 rounded-full text-xs sm:text-sm font-bold text-rose-600 hover:text-white bg-rose-50 hover:bg-rose-600 border border-rose-200 hover:border-rose-600 transition-all flex items-center gap-2 cursor-pointer active:scale-95"
              >
                <LogOut className="w-4 h-4" />
                <span>Log Out</span>
              </button>
            </div>
          </form>

          <p className="text-xs text-slate-500 pt-2 border-t border-slate-100">
            Need support? Reach out to{" "}
            <a
              href="mailto:vivek@cloopapp.com"
              className="text-[#0284C7] font-bold underline underline-offset-4"
            >
              vivek@cloopapp.com
            </a>
          </p>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default Profile;
