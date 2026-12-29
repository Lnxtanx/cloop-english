const RAW_BASE = (import.meta.env.VITE_API_BASE_URL || "https://api.cloopapp.com").trim().replace(/\/$/, "");
const API_BASE_URL = RAW_BASE.replace(/\/api$/i, "");
const PLATFORM = "english_pro";

export interface TopupPack {
  id?: number;
  code: string;
  label: string;
  amount_paise: number;
  amount_inr: number;
  bonus_inr: number;
  currency: string;
  description?: string;
  platform?: string;
  is_active?: boolean;
  sort_order?: number;
}

export interface WalletInfo {
  user_id: number;
  balance_inr: number;
  balance_exact_inr: number;
  lifetime_topup_inr: number;
  lifetime_billed_inr: number;
  lifetime_provider_cost_inr: number;
  trial_claimed: boolean;
  low_balance: boolean;
  can_start_ai: boolean;
  updated_at?: string;
}

export interface WalletLedgerEntry {
  id: string | null;
  entry_type: string;
  amount_inr: number;
  balance_after_inr: number;
  feature_area?: string | null;
  sub_feature?: string | null;
  created_at: string;
}

export interface PaymentOrderSummary {
  id: number;
  pack_code?: string | null;
  razorpay_order_id: string;
  razorpay_payment_id?: string | null;
  receipt: string;
  amount_paise: number;
  amount_inr: number;
  wallet_credit_inr: number;
  currency: string;
  status: string;
  verified_at?: string | null;
  created_at: string;
}

export interface WalletSummaryResponse {
  wallet: WalletInfo;
  pricing_config: {
    target_margin_percent: number;
    margin_mode: "gross_margin" | "markup";
    gst_percent: number;
    gst_inclusive: boolean;
    min_topup_paise: number;
    min_balance_to_start_inr?: number;
    low_balance_warning_inr?: number;
    enforce_wallet_balance?: boolean;
  };
  packs: TopupPack[];
  ledger: WalletLedgerEntry[];
  orders: PaymentOrderSummary[];
}

export interface CreateOrderResponse {
  order_id: string;
  amount: number;
  currency: string;
  receipt?: string;
  key_id?: string;
  pack_code?: string | null;
  wallet_credit_inr?: number;
}

export interface VerifyPaymentResponse {
  success: boolean;
  verified: boolean;
  already_credited?: boolean;
  order_id: string;
  payment_id: string;
  credited_inr: number;
  wallet: WalletInfo;
}

function getAuthHeaders(): HeadersInit {
  const token = localStorage.getItem("cloop_token");
  if (!token) throw new Error("Please log in to continue.");
  return {
    "Content-Type": "application/json",
    Authorization: `Bearer ${token}`,
  };
}

export async function fetchWalletSummary(limit = 30): Promise<WalletSummaryResponse> {
  const response = await fetch(`${API_BASE_URL}/api/billing/wallet?platform=${PLATFORM}&limit=${limit}`, {
    method: "GET",
    headers: getAuthHeaders(),
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.error || "Failed to load wallet");
  return data;
}

export async function createPaymentOrder(payload: {
  amount_inr?: number;
  pack_code?: string;
  currency?: string;
}): Promise<CreateOrderResponse> {
  const response = await fetch(`${API_BASE_URL}/api/create-order`, {
    method: "POST",
    headers: getAuthHeaders(),
    body: JSON.stringify({ ...payload, platform: PLATFORM }),
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.error || "Could not create Razorpay order");
  return data;
}

export async function verifyRazorpayPayment(payload: {
  razorpay_order_id: string;
  razorpay_payment_id: string;
  razorpay_signature: string;
}): Promise<VerifyPaymentResponse> {
  const response = await fetch(`${API_BASE_URL}/api/verify-payment`, {
    method: "POST",
    headers: getAuthHeaders(),
    body: JSON.stringify(payload),
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.error || "Payment verification failed");
  return data;
}

export async function reportRazorpayPaymentFailed(payload: {
  razorpay_order_id: string;
  error_code?: string;
  error_description?: string;
}): Promise<void> {
  await fetch(`${API_BASE_URL}/api/billing/payment-failed`, {
    method: "POST",
    headers: getAuthHeaders(),
    body: JSON.stringify(payload),
  }).catch(() => {});
}
