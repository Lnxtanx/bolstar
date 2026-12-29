import { useEffect } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { fetchWalletSummary, WalletSummaryResponse } from "@/lib/api/billing";

export const WALLET_QUERY_KEY = ["bolstar-billing-wallet"] as const;

export function emitWalletUpdated() {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new Event("bolstar:wallet-updated"));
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
    window.addEventListener("bolstar:wallet-updated", handler);
    return () => window.removeEventListener("bolstar:wallet-updated", handler);
  }, [queryClient]);

  return useQuery<WalletSummaryResponse>({
    queryKey: WALLET_QUERY_KEY,
    queryFn: () => fetchWalletSummary(25),
    enabled: enabled && hasToken,
    staleTime: 15_000,
    retry: 1,
  });
}
