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
  Receipt,
} from "lucide-react";
import { toast } from "sonner";
import { getCurrentUser } from "@/lib/api/auth";
import {
  createPaymentOrder,
  verifyRazorpayPayment,
  reportRazorpayPaymentFailed,
  type TopupPack,
} from "@/lib/api/billing";
import { openRazorpayCheckout } from "@/lib/razorpay";
import { emitWalletUpdated, useWallet } from "@/hooks/useWallet";

const AVG_PRO_SESSION_INR = 24; // Approx. 8-min graduate interview session at 60% GM

function formatInr(amount: number, digits = 2) {
  return `₹${Number(amount || 0).toFixed(digits)}`;
}

export const Billing: React.FC = () => {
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
  const estSessions = balance > 0 ? Math.max(0, Math.floor(balance / AVG_PRO_SESSION_INR)) : 0;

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
      if (!rzpKey) throw new Error("Razorpay Key ID is not configured yet.");

      await openRazorpayCheckout({
        key: rzpKey,
        amount: order.amount,
        currency: order.currency,
        orderId: order.order_id,
        name: "Cloop English",
        description: opts.pack ? `${opts.pack.label} · Career English Wallet` : `₹${opts.customInr} Wallet Top-Up`,
        themeColor: "#10b981",
        prefill: {
          name: user?.name || "",
          email: user?.email || "",
          contact: user?.phone || "",
        },
        onSuccess: async (response) => {
          try {
            const verified = await verifyRazorpayPayment(response);
            toast.success(`Added ${formatInr(verified.credited_inr)} to your Cloop English wallet.`);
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
          toast.error(failure?.error?.description || "Payment failed. Please try again.");
          setPayingPackCode(null);
          setPayingCustom(false);
        },
        onDismiss: () => {
          setPayingPackCode(null);
          setPayingCustom(false);
        },
      });
    } catch (err: any) {
      toast.error(err?.message || "Could not launch payment checkout.");
      setPayingPackCode(null);
      setPayingCustom(false);
    }
  };

  const handleCustomSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const val = Number(customAmount);
    if (!Number.isFinite(val) || val < 5) {
      toast.error("Minimum top-up amount is ₹5.");
      return;
    }
    void startCheckout({ customInr: Math.round(val) });
  };

  return (
    <DashboardLayout title="Billing & Credits">
      <div className="max-w-4xl mx-auto space-y-6 pb-24 text-slate-100 font-['Plus_Jakarta_Sans','Inter',system-ui,sans-serif]">
        {/* Wallet Hero */}
        <div className="bg-[#14201a] border border-[#234332] rounded-3xl p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-6 shadow-lg">
          <div className="space-y-2">
            <span className="inline-flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wider px-3 py-1 rounded-full bg-[#182c22] text-[#34d399] border border-[#234332]">
              <Wallet className="w-3.5 h-3.5" /> Pay-As-You-Go Balance
            </span>
            <div className="flex items-baseline gap-3">
              <h2 className="text-4xl sm:text-5xl font-black text-white tracking-tight">
                {isLoading ? "…" : formatInr(balance)}
              </h2>
              <span className="text-xs sm:text-sm font-semibold text-[#8ea096]">
                {balance > 0 ? `≈ ${estSessions} interview sessions remaining` : "Top up to continue coaching"}
              </span>
            </div>
            <p className="text-xs sm:text-sm text-[#8ea096] max-w-lg">
              Charged only for actual speaking and feedback usage at transparent pay-as-you-go rates. Instant top-up via UPI, cards, or netbanking.
            </p>
          </div>

          <div className="bg-[#0e1612] border border-[#22362a] rounded-2xl p-4 min-w-[195px] space-y-1.5 shrink-0">
            <div className="flex items-center gap-1.5 text-xs font-extrabold text-[#34d399]">
              <ShieldCheck className="w-4 h-4" />
              <span>Razorpay Secured</span>
            </div>
            <p className="text-[11px] text-[#8ea096] leading-relaxed">
              No auto-renewals · Balance never expires · Instant receipts
            </p>
          </div>
        </div>

        {data?.wallet && !data.wallet.can_start_ai && (
          <div className={`${balance < 0 ? "bg-rose-950/35 border-rose-700/45 text-rose-200" : "bg-amber-950/30 border-amber-700/40 text-amber-200"} border rounded-2xl p-4 flex items-start gap-3`}>
            <AlertTriangle className={`w-5 h-5 shrink-0 mt-0.5 ${balance < 0 ? "text-rose-400" : "text-amber-400"}`} />
            <div className="text-xs sm:text-sm">
              <p className="font-extrabold">
                {balance < 0
                  ? `Pending usage due: ${formatInr(Math.abs(balance))}`
                  : "Low wallet balance"}
              </p>
              <p className={`${balance < 0 ? "text-rose-100/80" : "text-amber-100/80"} mt-0.5`}>
                {balance < 0
                  ? `${formatInr(Math.abs(balance))} from your previous session will be settled first. Add at least ₹${Math.ceil(Math.abs(balance) + (data.pricing_config?.min_balance_to_start_inr || 5))} to resume sessions immediately.`
                  : "Please top up below to start your next spoken English or mock interview session."}
              </p>
            </div>
          </div>
        )}

        {isError && (
          <div className="bg-rose-950/40 border border-rose-800/50 rounded-2xl p-4 text-xs sm:text-sm text-rose-300 font-semibold">
            {(error as Error)?.message || "Could not load billing summary."}
          </div>
        )}

        {/* Career Packs */}
        <div className="space-y-3">
          <div className="flex items-center justify-between px-1">
            <h3 className="text-sm sm:text-base font-extrabold text-white">Choose a Top-Up Pack</h3>
            <span className="text-[11px] font-semibold text-[#8ea096]">Sorted low to high</span>
          </div>

          {isLoading ? (
            <div className="flex items-center justify-center py-12 bg-[#14201a] rounded-3xl border border-[#234332]">
              <Loader2 className="w-6 h-6 animate-spin text-[#34d399]" />
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {packs.map((pack) => {
                const isBusy = payingPackCode === pack.code;
                const isPopular = pack.amount_inr === 299;
                return (
                  <div
                    key={pack.code}
                    className={`bg-[#14201a] rounded-3xl p-5 border flex flex-col justify-between gap-4 transition ${
                      isPopular
                        ? "border-[#34d399] shadow-lg shadow-[#34d399]/10"
                        : "border-[#22362a] hover:border-[#34d399]/60"
                    }`}
                  >
                    <div className="space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-bold text-[#8ea096]">{pack.label}</span>
                        {isPopular && (
                          <span className="inline-flex items-center gap-1 text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full bg-[#182c22] text-[#34d399] border border-[#234332]">
                            <Sparkles className="w-3 h-3" /> Popular
                          </span>
                        )}
                      </div>
                      <p className="text-3xl font-black text-white">{formatInr(pack.amount_inr, 0)}</p>
                      <p className="text-xs text-[#8ea096] leading-relaxed">
                        {pack.description || `≈ ${Math.max(1, Math.floor(pack.amount_inr / AVG_PRO_SESSION_INR))} career sessions`}
                      </p>
                    </div>

                    <button
                      type="button"
                      disabled={isBusy || payingCustom || Boolean(payingPackCode)}
                      onClick={() => void startCheckout({ pack })}
                      className={`w-full h-11 rounded-2xl text-xs sm:text-sm font-extrabold flex items-center justify-center gap-2 transition cursor-pointer disabled:opacity-50 ${
                        isPopular
                          ? "bg-[#34d399] hover:bg-[#2ecc8f] text-[#063321]"
                          : "bg-white hover:bg-slate-200 text-[#0a110e]"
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

          {/* Custom Top-Up */}
          <form
            onSubmit={handleCustomSubmit}
            className="bg-[#14201a] border border-[#22362a] rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center gap-3"
          >
            <div className="flex-1 min-w-0">
              <p className="text-xs font-extrabold text-white">Custom Top-Up Amount (min ₹5)</p>
              <p className="text-[11px] text-[#8ea096]">Add any balance you prefer via UPI, card, or netbanking.</p>
            </div>
            <div className="flex items-center gap-2">
              <input
                type="number"
                min={5}
                step={1}
                value={customAmount}
                onChange={(e) => setCustomAmount(e.target.value)}
                placeholder="₹200"
                className="w-28 h-10 rounded-xl border border-[#233d2f] bg-[#0e1612] px-3 text-sm font-bold text-white placeholder-slate-500 focus:outline-none focus:border-[#34d399]"
              />
              <button
                type="submit"
                disabled={payingCustom || Boolean(payingPackCode)}
                className="h-10 px-5 rounded-xl bg-[#182c22] hover:bg-[#34d399] text-[#34d399] hover:text-[#063321] border border-[#234332] text-xs font-extrabold transition cursor-pointer disabled:opacity-50"
              >
                {payingCustom ? "Opening…" : "Pay Now"}
              </button>
            </div>
          </form>
        </div>

        {/* Orders / Receipts & Activity */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div className="bg-[#14201a] border border-[#22362a] rounded-3xl p-5 space-y-3">
            <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#8ea096] flex items-center gap-2">
              <Receipt className="w-4 h-4 text-[#34d399]" /> Payment Receipts
            </h3>
            {(data?.orders || []).length === 0 ? (
              <p className="text-xs text-[#8ea096] py-4 text-center">No top-up orders yet.</p>
            ) : (
              <div className="divide-y divide-[#1e2f25]">
                {(data?.orders || []).slice(0, 8).map((o) => (
                  <div key={o.id} className="py-2.5 flex items-center justify-between gap-2 text-xs">
                    <div className="min-w-0">
                      <p className="font-bold text-white truncate">{o.receipt}</p>
                      <p className="text-[11px] text-[#8ea096]">
                        {new Date(o.created_at).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
                      </p>
                    </div>
                    <div className="text-right shrink-0">
                      <p className="font-extrabold text-white">{formatInr(o.amount_inr, 0)}</p>
                      <span
                        className={`text-[10px] font-bold uppercase ${
                          o.status === "PAID" ? "text-[#34d399]" : o.status === "FAILED" ? "text-rose-400" : "text-amber-300"
                        }`}
                      >
                        {o.status}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="bg-[#14201a] border border-[#22362a] rounded-3xl p-5 space-y-3">
            <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#8ea096]">Recent Usage</h3>
            {(data?.ledger || []).length === 0 ? (
              <p className="text-xs text-[#8ea096] py-4 text-center">No wallet activity yet.</p>
            ) : (
              <div className="divide-y divide-[#1e2f25]">
                {(data?.ledger || []).slice(0, 8).map((entry, idx) => {
                  const isCredit = entry.amount_inr >= 0;
                  const label =
                    entry.entry_type === "TOPUP"
                      ? "Wallet Top-Up"
                      : entry.entry_type === "TRIAL_GRANT"
                      ? "Welcome Trial Credit"
                      : entry.feature_area === "voice_session"
                      ? "Voice Coaching Session"
                      : "AI Practice";
                  return (
                    <div key={entry.id || idx} className="py-2.5 flex items-center justify-between gap-2 text-xs">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <div
                          className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 border ${
                            isCredit
                              ? "bg-[#182c22] border-[#234332] text-[#34d399]"
                              : "bg-[#0e1612] border-[#22362a] text-[#8ea096]"
                          }`}
                        >
                          {isCredit ? <ArrowDownLeft className="w-3.5 h-3.5" /> : <ArrowUpRight className="w-3.5 h-3.5" />}
                        </div>
                        <div className="min-w-0">
                          <p className="font-bold text-white truncate">{label}</p>
                          <p className="text-[10px] text-[#8ea096]">
                            {new Date(entry.created_at).toLocaleDateString("en-IN", { day: "numeric", month: "short" })}
                          </p>
                        </div>
                      </div>
                      <div className="text-right shrink-0">
                        <p className={`font-extrabold ${isCredit ? "text-[#34d399]" : "text-white"}`}>
                          {isCredit ? "+" : ""}
                          {formatInr(entry.amount_inr)}
                        </p>
                        <p className="text-[10px] text-[#8ea096] flex items-center justify-end gap-1">
                          <CheckCircle2 className="w-2.5 h-2.5" /> {formatInr(entry.balance_after_inr)}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default Billing;
