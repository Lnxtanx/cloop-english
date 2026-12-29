export interface RazorpaySuccessPayload {
  razorpay_payment_id: string;
  razorpay_order_id: string;
  razorpay_signature: string;
}

export interface RazorpayFailurePayload {
  error?: {
    code?: string;
    description?: string;
    source?: string;
    step?: string;
    reason?: string;
  };
}

export interface OpenRazorpayOptions {
  key: string;
  amount: number;
  currency: string;
  orderId: string;
  name?: string;
  description?: string;
  themeColor?: string;
  prefill?: {
    name?: string;
    email?: string;
    contact?: string;
  };
  notes?: Record<string, string>;
  onSuccess: (response: RazorpaySuccessPayload) => void | Promise<void>;
  onDismiss?: () => void;
  onFailure?: (failure: RazorpayFailurePayload) => void;
}

declare global {
  interface Window {
    Razorpay?: new (options: Record<string, unknown>) => {
      open: () => void;
      on: (event: string, handler: (payload: RazorpayFailurePayload) => void) => void;
    };
  }
}

const CHECKOUT_SCRIPT_SRC = "https://checkout.razorpay.com/v1/checkout.js";

export function loadRazorpayCheckoutScript(timeoutMs = 10000): Promise<boolean> {
  if (typeof window === "undefined") return Promise.resolve(false);
  if (typeof window.Razorpay === "function") return Promise.resolve(true);

  return new Promise((resolve) => {
    let script = document.querySelector<HTMLScriptElement>(`script[src="${CHECKOUT_SCRIPT_SRC}"]`);
    const timer = window.setTimeout(() => resolve(typeof window.Razorpay === "function"), timeoutMs);

    const onReady = () => {
      window.clearTimeout(timer);
      resolve(typeof window.Razorpay === "function");
    };

    if (!script) {
      script = document.createElement("script");
      script.src = CHECKOUT_SCRIPT_SRC;
      script.async = true;
      script.onload = onReady;
      script.onerror = () => {
        window.clearTimeout(timer);
        resolve(false);
      };
      document.head.appendChild(script);
      return;
    }

    script.addEventListener("load", onReady, { once: true });
    script.addEventListener(
      "error",
      () => {
        window.clearTimeout(timer);
        resolve(false);
      },
      { once: true }
    );
  });
}

export async function openRazorpayCheckout(options: OpenRazorpayOptions): Promise<void> {
  const loaded = await loadRazorpayCheckoutScript();
  if (!loaded || typeof window.Razorpay !== "function") {
    throw new Error("Could not load Razorpay Checkout. Please check your connection and try again.");
  }

  const instance = new window.Razorpay({
    key: options.key,
    amount: options.amount,
    currency: options.currency,
    name: options.name || "Cloop English",
    description: options.description || "Cloop English Pay-As-You-Go Wallet Top-Up",
    order_id: options.orderId,
    prefill: options.prefill,
    notes: options.notes,
    theme: {
      color: options.themeColor || "#10b981",
    },
    handler: (response: RazorpaySuccessPayload) => {
      void options.onSuccess(response);
    },
    modal: {
      ondismiss: () => {
        options.onDismiss?.();
      },
    },
  });

  if (options.onFailure) {
    instance.on("payment.failed", (failure: RazorpayFailurePayload) => {
      options.onFailure?.(failure);
    });
  }

  instance.open();
}
