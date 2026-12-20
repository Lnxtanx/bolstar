import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowRight, Mail } from "lucide-react";
import { loginUser } from "@/lib/api/auth";
import { toast } from "sonner";
import { BolStarLogo } from "@/components/BolStarLogo";

export const Login: React.FC = () => {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) {
      toast.error("Please enter Guest ID, email, or phone number");
      return;
    }

    setLoading(true);
    try {
      await loginUser(email);
      toast.success("Welcome back to BolStar!");
      navigate("/dashboard");
    } catch (err: any) {
      toast.error(err.message || "Failed to log in");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bolstar-surface flex flex-col justify-center py-12 px-6 lg:px-8 text-[#0B0F19] font-['Plus_Jakarta_Sans','Inter',system-ui,sans-serif]">
      <div className="sm:mx-auto sm:w-full sm:max-w-md text-center space-y-3">
        <Link to="/" className="inline-flex items-center justify-center">
          <BolStarLogo size="lg" />
        </Link>
        <h2 className="text-2xl font-black text-[#0B0F19]">Log in to your account</h2>
        <p className="text-xs text-slate-500 font-medium">
          Continue your daily BolStar work English practice
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-white py-8 px-6 shadow-xl shadow-[#38B6FF]/10 rounded-3xl border border-slate-200">
          <form className="space-y-4" onSubmit={handleSubmit}>
            <div>
              <label className="block text-xs font-extrabold uppercase tracking-wider text-slate-600 mb-1.5">
                Guest ID / Email / Phone
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
                <input
                  type="text"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter Guest ID, email, or phone number"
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
              {loading ? "Logging in..." : "Log In"} <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          <div className="mt-6 text-center text-xs text-slate-500">
            Don't have an account yet?{" "}
            <Link to="/signup" className="text-[#0284C7] font-bold hover:underline">
              Create one now
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};
