import React, { useState, useEffect } from "react";
import { AppSidebar } from "./AppSidebar";
import { MobileBottomNav } from "./MobileBottomNav";
import { ChevronLeft, Bell, Menu, Wallet } from "lucide-react";
import { useWallet } from "@/hooks/useWallet";
import { useNavigate, useLocation } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { getCurrentUser } from "@/lib/api/auth";
import { getUnreadCount, subscribeToNotifications } from "@/features/notifications/notifications-store";
import { BolStarLogo } from "@/components/BolStarLogo";
import { LanguageSwitcher } from "@/components/LanguageSwitcher";

interface DashboardLayoutProps {
  children: React.ReactNode;
  title?: string;
  subtitle?: string;
  mainClassName?: string;
  hideBottomNav?: boolean;
}

export const DashboardLayout: React.FC<DashboardLayoutProps> = ({
  children,
  title,
  mainClassName,
  hideBottomNav = false,
}) => {
  const navigate = useNavigate();
  const location = useLocation();
  const { t } = useTranslation();
  const user = getCurrentUser();
  const [userInitials, setUserInitials] = useState("BS");
  const [unreadCount, setUnreadCount] = useState<number>(() => getUnreadCount());
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);
  const { data: walletData } = useWallet(true);

  useEffect(() => {
    const handleUpdate = () => setUnreadCount(getUnreadCount());
    const unsubscribe = subscribeToNotifications(handleUpdate);
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    if (user?.name) {
      const parts = user.name.trim().split(/\s+/);
      if (parts.length >= 2) {
        setUserInitials((parts[0][0] + parts[1][0]).toUpperCase());
      } else {
        setUserInitials(user.name.slice(0, 2).toUpperCase());
      }
    }
  }, [user]);

  const isRootDashboard = location.pathname === "/dashboard";

  return (
    <div className="min-h-screen min-h-[100dvh] bg-[#FFFEFA] text-[#0B0F19] flex font-['Plus_Jakarta_Sans','Inter','Noto_Sans_Devanagari',system-ui,sans-serif]">
      <AppSidebar
        isOpen={isMobileSidebarOpen}
        onClose={() => setIsMobileSidebarOpen(false)}
      />

      <div className="flex-1 ml-0 md:ml-64 flex flex-col min-w-0 h-screen h-[100dvh] overflow-hidden bg-[#FFFEFA] relative">
        <header className="h-14 sm:h-16 shrink-0 border-b border-slate-200 bg-white/95 backdrop-blur-md [-webkit-backdrop-filter:blur(12px)] flex items-center justify-between px-3.5 sm:px-6 z-20">
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              type="button"
              onClick={() => setIsMobileSidebarOpen(true)}
              className="md:hidden w-9 h-9 hover:bg-slate-100 rounded-xl flex items-center justify-center text-slate-700 hover:text-[#0B0F19] transition cursor-pointer shrink-0"
              title={t("nav.openMenu")}
            >
              <Menu className="w-5 h-5" />
            </button>

            {!isRootDashboard && (
              <button
                type="button"
                onClick={() => navigate(-1)}
                className="w-8 h-8 hover:bg-slate-100 rounded-xl flex items-center justify-center text-slate-600 hover:text-[#0B0F19] transition cursor-pointer shrink-0"
                title={t("nav.goBack")}
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
            )}

            <div className="flex items-center gap-2.5 min-w-0">
              {isRootDashboard && (
                <div className="md:hidden shrink-0">
                  <BolStarLogo size="sm" />
                </div>
              )}
              {(!isRootDashboard || title !== t("nav.home")) && title && (
                <h1 className="text-sm sm:text-base font-extrabold text-[#0B0F19] tracking-tight truncate">
                  {title}
                </h1>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <button
              type="button"
              onClick={() => navigate("/billing")}
              className={`inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-full border text-xs font-extrabold transition cursor-pointer ${
                walletData?.wallet && !walletData.wallet.can_start_ai
                  ? "bg-amber-50 border-amber-300 text-amber-800 hover:bg-amber-100"
                  : "bg-[#EBF7FF] border-[#BAE6FD] text-[#0369A1] hover:bg-[#dff2ff]"
              }`}
              title={t("billing.title", { defaultValue: "Wallet & Top-Up" })}
            >
              <Wallet className="w-3.5 h-3.5 shrink-0" />
              <span>
                {walletData?.wallet ? `₹${walletData.wallet.balance_inr.toFixed(0)}` : "Wallet"}
              </span>
            </button>

            <LanguageSwitcher compact syncBackend />

            <button
              onClick={() => navigate("/notifications")}
              className="relative w-9 h-9 hover:bg-[#EBF7FF] rounded-xl flex items-center justify-center text-slate-600 hover:text-[#0284C7] transition cursor-pointer"
              title={t("nav.notifications")}
            >
              <Bell className="w-4 h-4 sm:w-4.5 sm:h-4.5" />
              {unreadCount > 0 && (
                <span className="absolute top-1 right-1 min-w-[15px] h-3.5 px-1 flex items-center justify-center bg-[#38B6FF] text-white text-[9px] font-extrabold rounded-full border border-white shadow-xs">
                  {unreadCount > 9 ? "9+" : unreadCount}
                </span>
              )}
            </button>

            <button
              onClick={() => navigate("/profile")}
              className="w-9 h-9 rounded-full border border-[#BAE6FD] bg-[#EBF7FF] text-[#0284C7] font-extrabold text-xs flex items-center justify-center hover:border-[#38B6FF] transition cursor-pointer"
              title={t("nav.profile")}
            >
              {userInitials}
            </button>
          </div>
        </header>

        <main
          className={
            mainClassName
              ? `${mainClassName} ${!hideBottomNav ? "pb-20 md:pb-8" : ""}`
              : `flex-1 p-3.5 sm:p-6 md:p-8 overflow-y-auto bg-[#FFFEFA] ${!hideBottomNav ? "pb-20 md:pb-8" : ""}`
          }
        >
          {children}
        </main>

        {!hideBottomNav && <MobileBottomNav />}
      </div>
    </div>
  );
};

export default DashboardLayout;
