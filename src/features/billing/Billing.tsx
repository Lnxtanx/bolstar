import React, { useMemo, useState } from "react";
import { DashboardLayout } from "@/layouts/DashboardLayout";
import {
  Wallet,
  Sparkles,
  CheckCircle2,
  AlertTriangle,
  Loader2,
  ArrowUpRight,
  ArrowDownLeft,
  ShieldCheck,
} from "lucide-react";
import { toast } from "sonner";
import { useTranslation } from "react-i18next";
import { getCurrentUser } from "@/lib/api/auth";
import {
  createPaymentOrder,
  verifyRazorpayPayment,
  reportRazorpayPaymentFailed,
  type TopupPack,
} from "@/lib/api/billing";
import { openRazorpayCheckout } from "@/lib/razorpay";
import { emitWalletUpdated, useWallet } from "@/hooks/useWallet";

const AVG_GIG_LESSON_INR = 8; // Approx. 2–3 min quick BolStar lesson at 60% GM

function formatInr(amount: number, digits = 2) {
  return `₹${Number(amount || 0).toFixed(digits)}`;
}

export const Billing: React.FC = () => {
  const { t } = useTranslation();
  const user = getCurrentUser();
  const { data, isLoading, isError, error, refetch } = useWallet(true);
  const [payingPackCode, setPayingPackCode] = useState<string | null>(null);
  const [customAmount, setCustomAmount] = useState("");
  const [payingCustom, setPayingCustom] = useState(false);

  const packs = useMemo(() => {
    const raw = data?.packs || [];
    return [...raw].sort((a, b) => a.amount_paise - b.amount_paise);
  }, [data?.packs]);

  const balance = data?.wallet?.balance_inr ?? 0;
  const estLessons = balance > 0 ? Math.max(0, Math.floor(balance / AVG_GIG_LESSON_INR)) : 0;

  const startCheckout = async (opts: { pack?: TopupPack; customInr?: number }) => {
    const keyFallback = (import.meta.env.VITE_RAZORPAY_KEY_ID || "").trim();
    const isCustom = !opts.pack;
    try {
      if (isCustom) setPayingCustom(true);
      else setPayingPackCode(opts.pack!.code);

      const order = await createPaymentOrder(
        opts.pack ? { pack_code: opts.pack.code } : { amount_inr: opts.customInr }
      );
      const rzpKey = order.key_id || keyFallback;
      if (!rzpKey) {
        throw new Error("Payment gateway key is not configured yet.");
      }

      await openRazorpayCheckout({
        key: rzpKey,
        amount: order.amount,
        currency: order.currency,
        orderId: order.order_id,
        name: "BolStar",
        description: opts.pack ? `${opts.pack.label} · BolStar Wallet` : `₹${opts.customInr} BolStar Top-Up`,
        themeColor: "#38B6FF",
        prefill: {
          name: user?.name || "",
          email: user?.email || "",
          contact: user?.phone || "",
        },
        onSuccess: async (response) => {
          try {
            const verified = await verifyRazorpayPayment(response);
            toast.success(
              t("billing.addedToast", {
                defaultValue: `₹${verified.credited_inr.toFixed(2)} wallet mein add ho gaya!`,
              })
            );
            setCustomAmount("");
            emitWalletUpdated();
            void refetch();
          } catch (vErr: any) {
            toast.error(vErr?.message || "Payment verification failed.");
          } finally {
            setPayingPackCode(null);
            setPayingCustom(false);
          }
        },
        onFailure: async (failure) => {
          await reportRazorpayPaymentFailed({
            razorpay_order_id: order.order_id,
            error_code: failure?.error?.code,
            error_description: failure?.error?.description,
          });
          toast.error(failure?.error?.description || "Payment fail ho gaya. Dobara koshish karein.");
          setPayingPackCode(null);
          setPayingCustom(false);
        },
        onDismiss: () => {
          setPayingPackCode(null);
          setPayingCustom(false);
        },
      });
    } catch (err: any) {
      toast.error(err?.message || "Payment start nahi ho paya.");
      setPayingPackCode(null);
      setPayingCustom(false);
    }
  };

  const handleCustomSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const val = Number(customAmount);
    if (!Number.isFinite(val) || val < 5) {
      toast.error(t("billing.minAmountError", { defaultValue: "Kam se kam ₹5 dalein." }));
      return;
    }
    void startCheckout({ customInr: Math.round(val) });
  };

  return (
    <DashboardLayout title={t("billing.title", { defaultValue: "Wallet & Top-Up" })}>
      <div className="max-w-4xl mx-auto space-y-6 pb-24 text-[#0B0F19] font-['Plus_Jakarta_Sans','Inter','Noto_Sans_Devanagari',system-ui,sans-serif]">
        {/* Hero Wallet Balance Card */}
        <div className="bg-white border border-slate-200 rounded-3xl p-6 sm:p-8 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-6">
          <div className="space-y-2">
            <span className="inline-flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wider px-3 py-1 rounded-full bg-[#EBF7FF] text-[#0369A1] border border-[#BAE6FD]">
              <Wallet className="w-3.5 h-3.5 text-[#38B6FF]" />
              {t("billing.badge", { defaultValue: "Pay-As-You-Go Wallet" })}
            </span>
            <div className="flex items-baseline gap-3">
              <h2 className="text-4xl sm:text-5xl font-black tracking-tight text-[#0B0F19]">
                {isLoading ? "…" : formatInr(balance)}
              </h2>
              <span className="text-xs sm:text-sm font-bold text-slate-500">
                {balance > 0
                  ? t("billing.approxLessons", { defaultValue: `≈ ${estLessons} practice lessons baaki` })
                  : t("billing.needTopup", { defaultValue: "Practice jaari rakhne ke liye top-up karein" })}
              </span>
            </div>
            <p className="text-xs sm:text-sm text-slate-600 max-w-lg">
              {t("billing.subtitle", {
                defaultValue:
                  "Sirf jitna practice karein, utna hi charge. UPI, PhonePe, Google Pay, Paytm ya card se turant recharge karein.",
              })}
            </p>
          </div>

          <div className="bg-[#FFFEFA] border border-slate-200 rounded-2xl p-4 min-w-[180px] space-y-1.5 shrink-0">
            <div className="flex items-center gap-1.5 text-xs font-extrabold text-emerald-700">
              <ShieldCheck className="w-4 h-4" />
              <span>{t("billing.secureTitle", { defaultValue: "100% Secure Payment" })}</span>
            </div>
            <p className="text-[11px] text-slate-500 leading-relaxed">
              {t("billing.secureHint", { defaultValue: "Razorpay UPI · Zero auto-debit · Balance kabhi expire nahi hota" })}
            </p>
          </div>
        </div>

        {/* Low / Negative Balance Alert */}
        {data?.wallet && !data.wallet.can_start_ai && (
          <div className={`${balance < 0 ? "bg-rose-50 border-rose-200 text-rose-900" : "bg-amber-50 border-amber-200 text-amber-900"} border rounded-2xl p-4 flex items-start gap-3`}>
            <AlertTriangle className={`w-5 h-5 shrink-0 mt-0.5 ${balance < 0 ? "text-rose-600" : "text-amber-600"}`} />
            <div className="text-xs sm:text-sm font-medium">
              <p className="font-extrabold">
                {balance < 0
                  ? t("billing.negativeBalanceTitle", {
                      defaultValue: `Pichhle session ka ${formatInr(Math.abs(balance))} balance baaki hai`,
                    })
                  : t("billing.lowBalanceTitle", { defaultValue: "Voice practice shuru karne ke liye balance kam hai" })}
              </p>
              <p className={`${balance < 0 ? "text-rose-800" : "text-amber-800"} mt-0.5`}>
                {balance < 0
                  ? t("billing.negativeBalanceDesc", {
                      defaultValue: `Naye top-up se pehle ${formatInr(Math.abs(balance))} adjust hoga. Practice shuru karne ke liye kam se kam ₹${Math.ceil(Math.abs(balance) + (data.pricing_config?.min_balance_to_start_inr || 5))} ka recharge karein.`,
                    })
                  : t("billing.lowBalanceDesc", {
                      defaultValue: "Neeche se koi bhi chhota pack chunein aur turant bolna shuru karein.",
                    })}
              </p>
            </div>
          </div>
        )}

        {isError && (
          <div className="bg-rose-50 border border-rose-200 rounded-2xl p-4 text-xs sm:text-sm text-rose-700 font-semibold">
            {(error as Error)?.message || "Wallet load nahi ho paya."}
          </div>
        )}

        {/* Top-Up Packs */}
        <div className="space-y-3">
          <div className="flex items-center justify-between px-1">
            <h3 className="text-sm sm:text-base font-black text-[#0B0F19]">
              {t("billing.choosePack", { defaultValue: "Apna Recharge Pack Chunein" })}
            </h3>
            <span className="text-[11px] font-bold text-slate-500">
              {t("billing.lowToHigh", { defaultValue: "Kam se zyada" })}
            </span>
          </div>

          {isLoading ? (
            <div className="flex items-center justify-center py-12 bg-white rounded-3xl border border-slate-200">
              <Loader2 className="w-6 h-6 animate-spin text-[#38B6FF]" />
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {packs.map((pack) => {
                const isBusy = payingPackCode === pack.code;
                const isPopular = pack.amount_inr === 49 || pack.amount_inr === 99;
                return (
                  <div
                    key={pack.code}
                    className={`bg-white rounded-3xl p-5 border shadow-xs flex flex-col justify-between gap-4 transition-all ${
                      isPopular
                        ? "border-[#38B6FF] ring-2 ring-[#38B6FF]/15"
                        : "border-slate-200 hover:border-[#38B6FF]"
                    }`}
                  >
                    <div className="space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-extrabold text-slate-600">{pack.label}</span>
                        {isPopular && (
                          <span className="inline-flex items-center gap-1 text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full bg-[#EBF7FF] text-[#0369A1] border border-[#BAE6FD]">
                            <Sparkles className="w-3 h-3 text-[#38B6FF]" /> Popular
                          </span>
                        )}
                      </div>
                      <p className="text-3xl font-black text-[#0B0F19]">{formatInr(pack.amount_inr, 0)}</p>
                      <p className="text-xs text-slate-500 leading-relaxed">
                        {pack.description || `≈ ${Math.max(1, Math.floor(pack.amount_inr / AVG_GIG_LESSON_INR))} voice lessons`}
                      </p>
                    </div>

                    <button
                      type="button"
                      disabled={isBusy || payingCustom || Boolean(payingPackCode)}
                      onClick={() => void startCheckout({ pack })}
                      className={`w-full h-11 rounded-2xl text-xs sm:text-sm font-extrabold flex items-center justify-center gap-2 transition cursor-pointer disabled:opacity-50 ${
                        isPopular
                          ? "bg-[#38B6FF] hover:bg-[#1CA7FA] text-white shadow-sm"
                          : "bg-[#0B0F19] hover:bg-slate-800 text-white"
                      }`}
                    >
                      {isBusy ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin" />
                          <span>Opening…</span>
                        </>
                      ) : (
                        <span>Add {formatInr(pack.amount_inr, 0)}</span>
                      )}
                    </button>
                  </div>
                );
              })}
            </div>
          )}

          {/* Custom Amount Top-Up */}
          <form
            onSubmit={handleCustomSubmit}
            className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center gap-3 shadow-xs"
          >
            <div className="flex-1 min-w-0">
              <p className="text-xs font-extrabold text-[#0B0F19]">
                {t("billing.customTitle", { defaultValue: "Custom Amount Dalein (min ₹5)" })}
              </p>
              <p className="text-[11px] text-slate-500">
                {t("billing.customHint", { defaultValue: "Jitna chahein utna balance add karein — zero extra fee." })}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <input
                type="number"
                min={5}
                step={1}
                value={customAmount}
                onChange={(e) => setCustomAmount(e.target.value)}
                placeholder="₹50"
                className="w-28 h-10 rounded-xl border border-slate-200 bg-[#FFFEFA] px-3 text-sm font-bold text-[#0B0F19] focus:outline-none focus:border-[#38B6FF]"
              />
              <button
                type="submit"
                disabled={payingCustom || Boolean(payingPackCode)}
                className="h-10 px-5 rounded-xl bg-[#EBF7FF] hover:bg-[#38B6FF] text-[#0369A1] hover:text-white border border-[#BAE6FD] text-xs font-extrabold transition cursor-pointer disabled:opacity-50"
              >
                {payingCustom ? "Opening…" : "Pay Now"}
              </button>
            </div>
          </form>
        </div>

        {/* Recent Activity (Simple Rupee History, Zero Token Jargon) */}
        <div className="bg-white border border-slate-200 rounded-3xl p-5 sm:p-6 shadow-sm space-y-4">
          <h3 className="text-sm font-black uppercase tracking-wider text-slate-600">
            {t("billing.historyTitle", { defaultValue: "Recent Wallet Activity" })}
          </h3>

          {(data?.ledger || []).length === 0 ? (
            <p className="text-xs text-slate-500 py-4 text-center">
              {t("billing.noHistory", { defaultValue: "Abhi tak koi transaction nahi hai." })}
            </p>
          ) : (
            <div className="divide-y divide-slate-100">
              {(data?.ledger || []).slice(0, 12).map((entry, idx) => {
                const isCredit = entry.amount_inr >= 0;
                const label =
                  entry.entry_type === "TOPUP"
                    ? "Wallet Top-Up"
                    : entry.entry_type === "TRIAL_GRANT"
                    ? "Free Trial Credit"
                    : entry.feature_area === "voice_session"
                    ? "Voice Practice Lesson"
                    : "AI Practice";
                return (
                  <div key={entry.id || idx} className="py-3 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <div
                        className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 border ${
                          isCredit
                            ? "bg-emerald-50 border-emerald-200 text-emerald-700"
                            : "bg-slate-50 border-slate-200 text-slate-600"
                        }`}
                      >
                        {isCredit ? (
                          <ArrowDownLeft className="w-4 h-4" />
                        ) : (
                          <ArrowUpRight className="w-4 h-4" />
                        )}
                      </div>
                      <div className="min-w-0">
                        <p className="text-xs sm:text-sm font-bold text-[#0B0F19] truncate">{label}</p>
                        <p className="text-[11px] text-slate-500">
                          {new Date(entry.created_at).toLocaleDateString("en-IN", {
                            day: "numeric",
                            month: "short",
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                        </p>
                      </div>
                    </div>
                    <div className="text-right shrink-0">
                      <p className={`text-xs sm:text-sm font-black ${isCredit ? "text-emerald-700" : "text-[#0B0F19]"}`}>
                        {isCredit ? "+" : ""}
                        {formatInr(entry.amount_inr)}
                      </p>
                      <p className="text-[10px] text-slate-400 flex items-center justify-end gap-1">
                        <CheckCircle2 className="w-2.5 h-2.5" /> Bal: {formatInr(entry.balance_after_inr)}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
};

export default Billing;
