import React from "react";
import { Link, useLocation } from "react-router-dom";
import { Home, Mic, MessageCircle, BarChart3, User } from "lucide-react";
import { useTranslation } from "react-i18next";

export const MobileBottomNav: React.FC = () => {
  const location = useLocation();
  const { t } = useTranslation();

  const navItems = [
    {
      title: t("nav.home"),
      url: "/dashboard",
      icon: Home,
      isActive: location.pathname === "/dashboard",
    },
    {
      title: t("nav.mobileSpeak"),
      url: "/assessment",
      icon: Mic,
      isActive:
        location.pathname.startsWith("/assessment") ||
        location.pathname.startsWith("/practice"),
    },
    {
      title: t("nav.mobileChats"),
      url: "/modules",
      icon: MessageCircle,
      isActive:
        location.pathname.startsWith("/modules") ||
        location.pathname.startsWith("/subjects") ||
        location.pathname.startsWith("/chapters") ||
        location.pathname.startsWith("/tutor-chat"),
    },
    {
      title: t("nav.mobileProgress"),
      url: "/fluency-dashboard",
      icon: BarChart3,
      isActive:
        location.pathname === "/fluency-dashboard" ||
        location.pathname === "/mistakes",
    },
    {
      title: t("nav.profile"),
      url: "/profile",
      icon: User,
      isActive: location.pathname.startsWith("/profile"),
    },
  ];

  return (
    <nav
      aria-label="Mobile Navigation"
      className="fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-lg [-webkit-backdrop-filter:blur(16px)] border-t border-slate-200 md:hidden px-1.5 py-1.5 flex items-center justify-around shadow-[0_-4px_20px_rgba(11,15,25,0.06)] select-none [-webkit-tap-highlight-color:transparent]"
      style={{ paddingBottom: "max(0.375rem, env(safe-area-inset-bottom))" }}
    >
      {navItems.map((item) => {
        const Icon = item.icon;
        return (
          <Link
            key={item.url}
            to={item.url}
            className={`flex flex-col items-center justify-center min-w-[56px] py-1 px-2 rounded-xl transition-all ${
              item.isActive
                ? "text-[#0284C7] font-bold"
                : "text-slate-500 hover:text-[#0B0F19] font-medium"
            }`}
          >
            <div className="relative">
              <Icon
                className={`w-5 h-5 transition-transform ${
                  item.isActive ? "scale-110 stroke-[2.5] text-[#38B6FF]" : "stroke-[1.8]"
                }`}
              />
              {item.isActive && (
                <span className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-1.5 h-1.5 bg-[#38B6FF] rounded-full" />
              )}
            </div>
            <span className="text-[10px] mt-1 tracking-tight leading-none truncate max-w-[64px]">
              {item.title}
            </span>
          </Link>
        );
      })}
    </nav>
  );
};

export default MobileBottomNav;
