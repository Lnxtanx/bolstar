import React, { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import {
  User,
  ShieldCheck,
  MessageSquare,
  Target,
  Sparkles,
  Mic,
  Languages,
  ArrowRight,
  CheckCircle2,
  Briefcase,
} from "lucide-react";
import { loginUser } from "@/lib/api/auth";
import { useDocumentHead } from "@/hooks/useDocumentHead";
import { BolStarLogo } from "@/components/BolStarLogo";

export const Index: React.FC = () => {
  const navigate = useNavigate();
  const [guestId, setGuestId] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  useDocumentHead({
    description:
      "Learn practical spoken English for daily work in 6-minute AI voice sessions explained in Hindi, Marathi, Tamil, Telugu, and regional languages.",
  });

  useEffect(() => {
    const token = localStorage.getItem("cloop_token");
    if (token) {
      navigate("/dashboard", { replace: true });
    }
  }, [navigate]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    const value = guestId.trim();
    if (!value) {
      setError("Please enter your Guest ID, email, or phone number.");
      return;
    }

    try {
      setIsLoading(true);
      await loginUser(value);
      navigate("/dashboard");
    } catch (err: any) {
      setError(err?.message || "Failed to log in. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const features = [
    {
      icon: <Mic className="w-5 h-5 text-[#0284C7]" />,
      title: "6-Min Daily Voice Practice",
      desc: "Speak out loud with a calm AI voice coach at your own pace",
      badge: "Voice-to-Voice",
    },
    {
      icon: <Languages className="w-5 h-5 text-[#0284C7]" />,
      title: "Explained in Your Language",
      desc: "Easy Hindi, Marathi, Tamil, Telugu & regional explanations",
      badge: "Own Language",
    },
    {
      icon: <Briefcase className="w-5 h-5 text-[#0284C7]" />,
      title: "12 Real Job Tracks",
      desc: "Words & polite replies for drivers, delivery, retail, tech & more",
      badge: "Work Ready",
    },
    {
      icon: <MessageSquare className="w-5 h-5 text-[#0284C7]" />,
      title: "Gentle Word & Sound Fixes",
      desc: "Fix one tricky word or sound every lesson with zero embarrassment",
      badge: "Step by Step",
    },
  ];

  const jobRoles = [
    "🚕 Driver",
    "📦 Delivery",
    "📞 Telecaller",
    "🛍️ Store Staff",
    "🛠️ Technician",
    "💡 Electrician",
    "🔧 Plumber",
    "🛡️ Security",
    "🍳 Cook",
    "🤝 Caregiver",
  ];

  return (
    <div className="min-h-screen bolstar-surface text-[#0B0F19] font-['Plus_Jakarta_Sans','Inter',system-ui,sans-serif] flex flex-col">
      {/* Top Bar */}
      <div className="w-full bg-[#0B0F19] text-white py-2 px-4 text-center text-[11px] sm:text-xs font-medium tracking-wide">
        <span>
          BolStar · 6-Minute Daily Work English · Explained in Your Own Language · 12 Job Roles
        </span>
      </div>

      {/* Navbar */}
      <header className="sticky top-0 z-30 flex items-center justify-between px-4 md:px-10 py-3.5 bg-[#FFFEFA]/90 backdrop-blur-md border-b border-slate-200/80">
        <Link to="/" className="flex items-center gap-2.5 cursor-pointer" aria-label="BolStar Home">
          <BolStarLogo size="md" />
        </Link>

        <div className="flex items-center gap-2.5">
          <span className="inline-flex items-center gap-1.5 bg-[#EBF7FF] border border-[#BAE6FD] text-[#0369A1] rounded-full px-3.5 py-1 text-xs font-extrabold whitespace-nowrap">
            <Sparkles className="w-3.5 h-3.5 text-[#38B6FF]" />
            Beta · Free
          </span>
          <a
            href="#sign-in-card"
            className="hidden sm:inline-flex items-center px-4 py-1.5 rounded-full text-xs font-bold bg-[#0B0F19] text-white hover:bg-slate-800 transition"
          >
            Sign In
          </a>
        </div>
      </header>

      {/* Main Split Hero */}
      <main className="flex-1 w-full max-w-6xl mx-auto px-4 md:px-8 py-8 md:py-14">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          {/* Left Column: Value Proposition + Job Pills + Features */}
          <div className="lg:col-span-7 space-y-6 text-left">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white border border-slate-200 shadow-xs text-xs font-bold text-slate-700">
              <span className="w-2 h-2 rounded-full bg-[#38B6FF] animate-pulse" />
              <span>AI Spoken English Coach for Everyday Work</span>
            </div>

            <div className="space-y-4">
              <h1 className="text-3xl sm:text-5xl font-black text-[#0B0F19] leading-[1.12] tracking-tight">
                Speak English at Work with{" "}
                <span className="relative inline-block text-[#0284C7]">
                  <span className="relative z-10">Confidence</span>
                  <span className="absolute left-0 right-0 bottom-1 h-3 bg-[#38B6FF]/25 -z-0 rounded-sm" />
                </span>
              </h1>
              <p className="text-sm sm:text-lg text-slate-600 font-medium max-w-xl leading-relaxed">
                Practise real customer calls, directions, greetings, and daily work sentences in just{" "}
                <strong className="text-[#0B0F19]">6 minutes a day</strong> — with clear guidance in{" "}
                <strong className="text-[#0B0F19]">Hindi &amp; Indian languages</strong>.
              </p>
            </div>

            {/* Job Role Chips */}
            <div className="space-y-2.5">
              <p className="text-[11px] font-extrabold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
                <Target className="w-3.5 h-3.5 text-[#38B6FF]" /> Built for 12 Real Job Roles
              </p>
              <div className="flex flex-wrap gap-2">
                {jobRoles.map((role) => (
                  <span
                    key={role}
                    className="inline-flex items-center px-3 py-1.5 rounded-full bg-white border border-slate-200 text-slate-800 text-xs font-bold shadow-xs"
                  >
                    {role}
                  </span>
                ))}
              </div>
            </div>

            {/* 4 Key Benefit Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 pt-2">
              {features.map((f) => (
                <div
                  key={f.title}
                  className="bg-white rounded-2xl p-4 border border-slate-200 hover:border-[#38B6FF] transition-all shadow-xs flex flex-col gap-2"
                >
                  <div className="flex items-center justify-between">
                    <div className="w-9 h-9 rounded-xl bg-[#EBF7FF] border border-[#BAE6FD] flex items-center justify-center shrink-0">
                      {f.icon}
                    </div>
                    <span className="text-[10px] font-extrabold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-600">
                      {f.badge}
                    </span>
                  </div>
                  <h3 className="text-[#0B0F19] font-extrabold text-sm leading-snug pt-0.5">
                    {f.title}
                  </h3>
                  <p className="text-slate-600 text-xs leading-relaxed">{f.desc}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Right Column: Signup & Sign In Card */}
          <section
            id="sign-in-card"
            className="lg:col-span-5 w-full max-w-md mx-auto lg:mx-0 bg-white rounded-3xl shadow-[0_20px_50px_-15px_rgba(56,182,255,0.22)] border border-slate-200 overflow-hidden"
            aria-label="Access BolStar"
          >
            <div className="h-1.5 w-full bg-gradient-to-r from-[#0B0F19] via-[#38B6FF] to-[#0284C7]" />

            <div className="p-6 sm:p-8 space-y-6">
              {/* New User CTA */}
              <div className="space-y-3 text-center">
                <div className="flex justify-center">
                  <BolStarLogo size="md" />
                </div>
                <div className="space-y-1">
                  <h2 className="text-lg sm:text-xl font-black text-[#0B0F19]">
                    Start Speaking Today
                  </h2>
                  <p className="text-xs text-slate-500 font-medium">
                    Pick your job &amp; language in under 1 minute
                  </p>
                </div>

                <Link
                  to="/signup"
                  className="w-full py-3.5 px-4 bg-[#38B6FF] hover:bg-[#1CA7FA] text-white font-extrabold rounded-2xl text-sm transition-all duration-200 shadow-md shadow-[#38B6FF]/25 active:scale-[0.98] cursor-pointer flex items-center justify-center gap-2"
                >
                  <span>Create Free Account</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>

                <div className="flex items-center justify-center gap-3 text-[11px] font-semibold text-slate-500 pt-1">
                  <span className="inline-flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5 text-[#38B6FF]" /> No credit card
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5 text-[#38B6FF]" /> Hindi &amp; regional help
                  </span>
                </div>
              </div>

              {/* Divider */}
              <div className="flex items-center gap-3">
                <div className="flex-1 h-px bg-slate-200" />
                <span className="text-[11px] text-slate-400 uppercase font-extrabold tracking-wider">
                  Already have an ID?
                </span>
                <div className="flex-1 h-px bg-slate-200" />
              </div>

              {/* Sign In Form */}
              <form onSubmit={handleLogin} className="space-y-4">
                <div className="space-y-1.5 text-left">
                  <label
                    htmlFor="guest-id"
                    className="text-xs font-extrabold uppercase tracking-wider text-slate-600 block"
                  >
                    Guest ID / Email / Phone
                  </label>
                  <div className="relative">
                    <User className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                    <input
                      id="guest-id"
                      name="guest-id"
                      type="text"
                      value={guestId}
                      onChange={(e) => setGuestId(e.target.value)}
                      placeholder="Enter Guest ID, email, or phone number"
                      className="w-full pl-10 pr-4 py-3 rounded-2xl border border-slate-200 bg-[#FFFEFA] text-sm text-[#0B0F19] placeholder-slate-400 focus:outline-none focus:border-[#38B6FF] focus:bg-white transition font-medium"
                    />
                  </div>
                </div>

                {error && (
                  <div className="bg-rose-50 border border-rose-200 text-rose-700 text-xs p-3 rounded-xl flex items-center gap-2 font-semibold">
                    <ShieldCheck className="w-4 h-4 shrink-0" />
                    <span>{error}</span>
                  </div>
                )}

                <button
                  id="login-btn"
                  type="submit"
                  disabled={isLoading}
                  className="w-full py-3.5 bg-[#0B0F19] hover:bg-slate-800 text-white font-extrabold rounded-2xl text-sm transition-all duration-200 shadow-sm active:scale-[0.98] disabled:opacity-50 cursor-pointer"
                >
                  {isLoading ? "Signing in…" : "Continue Learning"}
                </button>
              </form>

              <p className="text-center text-[11px] text-slate-500 pt-2 border-t border-slate-100">
                Need help? Email support at{" "}
                <a
                  href="mailto:vivek@cloopapp.com"
                  className="text-[#0284C7] font-bold hover:underline"
                >
                  vivek@cloopapp.com
                </a>
              </p>
            </div>
          </section>
        </div>
      </main>
    </div>
  );
};
