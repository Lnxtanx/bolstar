import React from "react";
import { Link, useLocation } from "react-router-dom";
import { Home, MessageCircle, BarChart3, User, LogOut, Mic, X, Wallet } from "lucide-react";
import { useTranslation } from "react-i18next";
import { logoutUser, getCurrentUser } from "@/lib/api/auth";
import { BolStarLogo } from "@/components/BolStarLogo";

interface AppSidebarProps {
  isOpen?: boolean;
  onClose?: () => void;
}

export const AppSidebar: React.FC<AppSidebarProps> = ({ isOpen = false, onClose }) => {
  const location = useLocation();
  const user = getCurrentUser();
  const { t } = useTranslation();

  const navItems = [
    { title: t("nav.home"), url: "/dashboard", icon: Home },
    { title: t("nav.speakAndPractise"), url: "/assessment", icon: Mic },
    { title: t("nav.workChats"), url: "/modules", icon: MessageCircle },
    { title: t("nav.myProgress"), url: "/fluency-dashboard", icon: BarChart3 },
    { title: t("nav.billing", { defaultValue: "Wallet & Top-Up" }), url: "/billing", icon: Wallet },
    { title: t("nav.profile"), url: "/profile", icon: User },
  ];

  const renderNavLinks = (isMobile = false) => (
    <nav className="flex-1 px-3 py-4 space-y-1.5 overflow-y-auto">
      {navItems.map((item) => {
        const isActive =
          location.pathname === item.url ||
          (item.url !== "/dashboard" && location.pathname.startsWith(item.url)) ||
          (item.url === "/assessment" && location.pathname.startsWith("/practice")) ||
          (item.url === "/modules" &&
            (location.pathname.startsWith("/subjects") ||
              location.pathname.startsWith("/tutor-chat") ||
              location.pathname.startsWith("/chapters")));
        const Icon = item.icon;
        return (
          <Link
            key={item.url}
            to={item.url}
            onClick={() => {
              if (isMobile && onClose) onClose();
            }}
            className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-semibold transition-all ${
              isActive
                ? "bg-[#EBF7FF] text-[#0369A1] border-l-4 border-[#38B6FF] font-bold shadow-xs"
                : "text-slate-600 hover:bg-slate-50 hover:text-[#0B0F19]"
            }`}
          >
            <Icon className={`w-5 h-5 shrink-0 ${isActive ? "text-[#0EA5E9]" : "text-slate-400"}`} />
            <span className="truncate">{item.title}</span>
          </Link>
        );
      })}
    </nav>
  );

  const renderFooter = () => (
    <div className="p-3.5 border-t border-slate-200 bg-[#FFFEFA] shrink-0 space-y-2.5">
      <div className="flex items-center gap-2.5 overflow-hidden px-1">
        <div className="w-8 h-8 rounded-full bg-[#EBF7FF] text-[#0284C7] font-extrabold text-xs flex items-center justify-center shrink-0 border border-[#BAE6FD]">
          {user?.name ? user.name.charAt(0).toUpperCase() : "B"}
        </div>
        <div className="truncate flex-1 min-w-0">
          <span className="block text-xs font-bold text-[#0B0F19] truncate">
            {user?.name || t("common.learner")}
          </span>
          <span className="block text-[10px] text-slate-500 truncate">
            {user?.email || "learner@bolstar"}
          </span>
        </div>
      </div>

      <button
        type="button"
        onClick={() => logoutUser()}
        className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-xl text-xs font-bold text-rose-600 hover:text-white bg-rose-50 hover:bg-rose-600 border border-rose-200 hover:border-rose-600 transition-all cursor-pointer active:scale-[0.98]"
        title={t("common.logOut")}
      >
        <LogOut className="w-4 h-4 shrink-0" />
        <span className="tracking-wide">{t("common.logOut")}</span>
      </button>
    </div>
  );

  return (
    <>
      <aside className="hidden md:flex w-64 bg-white border-r border-slate-200 flex-col h-screen fixed left-0 top-0 z-30 shadow-xs">
        <div className="h-16 flex items-center justify-between px-4 border-b border-slate-200 bg-[#FFFEFA] shrink-0">
          <Link to="/dashboard" className="flex items-center gap-2" aria-label="BolStar Home">
            <BolStarLogo size="sm" />
          </Link>
        </div>

        {renderNavLinks(false)}
        {renderFooter()}
      </aside>

      {isOpen && (
        <div className="fixed inset-0 z-50 md:hidden flex">
          <div
            className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs transition-opacity"
            onClick={onClose}
          />

          <aside className="relative w-72 max-w-[85vw] bg-white border-r border-slate-200 flex flex-col h-full z-10 shadow-2xl animate-in slide-in-from-left duration-200">
            <div className="h-16 flex items-center justify-between px-4 border-b border-slate-200 bg-[#FFFEFA] shrink-0">
              <Link to="/dashboard" onClick={onClose} className="flex items-center gap-2" aria-label="BolStar Home">
                <BolStarLogo size="sm" />
              </Link>

              <button
                onClick={onClose}
                className="w-8 h-8 rounded-lg flex items-center justify-center text-slate-500 hover:text-[#0B0F19] hover:bg-slate-100 transition cursor-pointer"
                title={t("nav.closeMenu")}
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {renderNavLinks(true)}
            {renderFooter()}
          </aside>
        </div>
      )}
    </>
  );
};

export default AppSidebar;
