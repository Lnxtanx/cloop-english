import { useEffect } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { fetchWalletSummary, WalletSummaryResponse } from "@/lib/api/billing";

export const WALLET_QUERY_KEY = ["cloop-english-billing-wallet"] as const;

export function emitWalletUpdated() {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new Event("cloop-english:wallet-updated"));
  }
}

export function useWallet(enabled = true) {
  const queryClient = useQueryClient();
  const hasToken = typeof window !== "undefined" && Boolean(localStorage.getItem("cloop_token"));

  useEffect(() => {
    if (typeof window === "undefined") return;
    const handler = () => {
      void queryClient.invalidateQueries({ queryKey: WALLET_QUERY_KEY });
    };
    window.addEventListener("cloop-english:wallet-updated", handler);
    return () => window.removeEventListener("cloop-english:wallet-updated", handler);
  }, [queryClient]);

  return useQuery<WalletSummaryResponse>({
    queryKey: WALLET_QUERY_KEY,
    queryFn: () => fetchWalletSummary(30),
    enabled: enabled && hasToken,
    staleTime: 15_000,
    retry: 1,
  });
}
