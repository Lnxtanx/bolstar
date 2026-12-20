import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { DashboardLayout } from "@/layouts/DashboardLayout";
import {
  CheckCheck,
  Flame,
  Trophy,
  Sparkles,
  CheckCircle2,
  MessageCircle,
  Lightbulb,
  BarChart3,
  Trash2,
  ArrowRight,
  Inbox,
} from "lucide-react";
import { useTranslation } from "react-i18next";
import {
  getNotifications,
  markNotificationAsRead,
  markAllNotificationsAsRead,
  deleteNotification,
  subscribeToNotifications,
  NotificationItem,
} from "./notifications-store";

export const Notifications: React.FC = () => {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [filter, setFilter] = useState<"all" | "unread" | "practice" | "feedback" | "milestone" | "tip">("all");

  const loadData = () => setNotifications(getNotifications());

  useEffect(() => {
    loadData();
    const unsubscribe = subscribeToNotifications(loadData);
    return () => unsubscribe();
  }, []);

  const handleMarkAllRead = () => setNotifications(markAllNotificationsAsRead());

  const handleItemClick = (item: NotificationItem) => {
    if (!item.read) markNotificationAsRead(item.id);
    if (item.link) navigate(item.link);
  };

  const handleDelete = (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    setNotifications(deleteNotification(id));
  };

  const unreadCount = notifications.filter((n) => !n.read).length;

  const filteredNotifications = notifications.filter((n) => {
    if (filter === "unread") return !n.read;
    if (filter === "all") return true;
    return n.category === filter;
  });

  const getIcon = (icon: NotificationItem["icon"]) => {
    switch (icon) {
      case "flame":
        return <Flame className="w-5 h-5 text-amber-500" />;
      case "trophy":
        return <Trophy className="w-5 h-5 text-amber-500" />;
      case "check":
        return <CheckCircle2 className="w-5 h-5 text-[#0284C7]" />;
      case "message":
        return <MessageCircle className="w-5 h-5 text-[#38B6FF]" />;
      case "lightbulb":
        return <Lightbulb className="w-5 h-5 text-amber-500" />;
      case "barChart":
        return <BarChart3 className="w-5 h-5 text-[#0284C7]" />;
      case "sparkles":
      default:
        return <Sparkles className="w-5 h-5 text-[#38B6FF]" />;
    }
  };

  const getCategoryBadge = (category: NotificationItem["category"]) => {
    switch (category) {
      case "practice":
        return "bg-amber-50 text-amber-800 border-amber-200";
      case "feedback":
        return "bg-emerald-50 text-emerald-800 border-emerald-200";
      case "milestone":
        return "bg-[#EBF7FF] text-[#0369A1] border-[#BAE6FD]";
      case "tip":
        return "bg-sky-50 text-sky-800 border-sky-200";
      default:
        return "bg-slate-100 text-slate-700 border-slate-200";
    }
  };

  return (
    <DashboardLayout title={t("notifications.title")} mainClassName="flex-1 p-4 sm:p-6 md:p-8 overflow-y-auto bg-[#FFFEFA]">
      <div className="max-w-4xl mx-auto space-y-6 pb-16 font-['Plus_Jakarta_Sans','Inter','Noto_Sans_Devanagari',system-ui,sans-serif]">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2.5">
              <h1 className="text-2xl sm:text-3xl font-black text-[#0B0F19] tracking-tight">
                {t("notifications.title")}
              </h1>
              {unreadCount > 0 && (
                <span className="px-2.5 py-0.5 rounded-full bg-[#38B6FF] text-white text-xs font-extrabold shadow-xs">
                  {t("notifications.newBadge", { count: unreadCount })}
                </span>
              )}
            </div>
            <p className="text-xs sm:text-sm text-slate-600 font-medium leading-relaxed">
              {t("notifications.subtitle")}
            </p>
          </div>

          {unreadCount > 0 && (
            <button
              onClick={handleMarkAllRead}
              className="self-start sm:self-auto inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white hover:bg-[#EBF7FF] border border-slate-200 text-xs font-bold text-slate-700 hover:text-[#0284C7] transition cursor-pointer shadow-xs"
            >
              <CheckCheck className="w-4 h-4 text-[#38B6FF]" />
              <span>{t("notifications.markAllRead")}</span>
            </button>
          )}
        </div>

        <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
          {[
            { key: "all", label: t("notifications.tabs.all"), count: notifications.length },
            { key: "unread", label: t("notifications.tabs.unread"), count: unreadCount },
            { key: "practice", label: t("notifications.tabs.practice") },
            { key: "feedback", label: t("notifications.tabs.feedback") },
            { key: "milestone", label: t("notifications.tabs.milestone") },
            { key: "tip", label: t("notifications.tabs.tip") },
          ].map((tab) => {
            const isActive = filter === tab.key;
            return (
              <button
                key={tab.key}
                onClick={() => setFilter(tab.key as any)}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition cursor-pointer border ${
                  isActive
                    ? "bg-[#EBF7FF] text-[#0369A1] border-[#38B6FF] shadow-xs"
                    : "bg-white text-slate-600 border-slate-200 hover:text-[#0B0F19]"
                }`}
              >
                <span>{tab.label}</span>
                {tab.count !== undefined && tab.count > 0 && (
                  <span
                    className={`ml-1.5 px-1.5 py-0.2 rounded-full text-[10px] font-extrabold ${
                      isActive ? "bg-[#38B6FF] text-white" : "bg-slate-100 text-slate-700"
                    }`}
                  >
                    {tab.count}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {filteredNotifications.length === 0 ? (
          <div className="bg-white rounded-3xl p-12 border border-slate-200 text-center space-y-4 shadow-xs">
            <div className="w-14 h-14 rounded-2xl bg-[#EBF7FF] border border-[#BAE6FD] text-[#0284C7] flex items-center justify-center mx-auto shadow-xs">
              <Inbox className="w-7 h-7" />
            </div>
            <div className="space-y-1">
              <h3 className="text-lg font-black text-[#0B0F19]">
                {filter === "unread" ? t("notifications.emptyUnreadTitle") : t("notifications.emptyAllTitle")}
              </h3>
              <p className="text-xs sm:text-sm text-slate-600 max-w-sm mx-auto">
                {filter === "unread" ? t("notifications.emptyUnreadDesc") : t("notifications.emptyAllDesc")}
              </p>
            </div>
            <button
              onClick={() => navigate("/assessment")}
              className="mt-2 px-5 py-2.5 rounded-xl bg-[#38B6FF] hover:bg-[#1CA7FA] text-white text-xs font-extrabold shadow-sm transition cursor-pointer inline-flex items-center gap-1.5"
            >
              <span>{t("notifications.startSpeaking")}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        ) : (
          <div className="space-y-3">
            {filteredNotifications.map((item) => {
              const title = t(`notifications.items.${item.id}.title`, { defaultValue: item.title });
              const message = t(`notifications.items.${item.id}.message`, { defaultValue: item.message });
              const action = item.actionLabel
                ? t(`notifications.items.${item.id}.action`, { defaultValue: item.actionLabel })
                : null;
              const catLabel = t(`notifications.categories.${item.category}`, { defaultValue: item.category });

              return (
                <div
                  key={item.id}
                  onClick={() => handleItemClick(item)}
                  className={`group relative rounded-2xl p-4 sm:p-5 border transition-all cursor-pointer shadow-xs ${
                    item.read
                      ? "bg-white hover:bg-[#FFFEFA] border-slate-200"
                      : "bg-[#F4FAFF] hover:bg-[#EBF7FF] border-[#BAE6FD]"
                  }`}
                >
                  <div className="flex items-start gap-3.5 sm:gap-4">
                    <div
                      className={`w-10 h-10 sm:w-11 sm:h-11 rounded-xl flex items-center justify-center shrink-0 border ${
                        item.read ? "bg-[#FFFEFA] border-slate-200" : "bg-white border-[#7DD3FC]"
                      }`}
                    >
                      {getIcon(item.icon)}
                    </div>

                    <div className="flex-1 min-w-0 space-y-1.5">
                      <div className="flex items-center justify-between gap-2 flex-wrap">
                        <div className="flex items-center gap-2 flex-wrap">
                          <h4 className="text-sm sm:text-base font-extrabold tracking-tight text-[#0B0F19]">
                            {title}
                          </h4>
                          <span
                            className={`text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full border ${getCategoryBadge(
                              item.category
                            )}`}
                          >
                            {catLabel}
                          </span>
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                          <span className="text-[11px] font-semibold text-slate-500">{item.time}</span>
                          {!item.read && (
                            <span className="w-2 h-2 rounded-full bg-[#38B6FF] animate-pulse" />
                          )}
                        </div>
                      </div>

                      <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">{message}</p>

                      {item.link && (
                        <div className="pt-1 flex items-center justify-between">
                          <span className="inline-flex items-center gap-1 text-xs font-extrabold text-[#0284C7] group-hover:underline">
                            <span>{action}</span>
                          </span>

                          <button
                            onClick={(e) => handleDelete(e, item.id)}
                            className="opacity-80 sm:opacity-0 sm:group-hover:opacity-100 p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-all cursor-pointer"
                            title="Dismiss"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
};

export default Notifications;
