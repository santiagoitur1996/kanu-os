import type { Metadata } from "next";
import { TradePortal } from "@/components/trade/trade-portal";

export const metadata: Metadata = { title: "Trade Portal" };

export default function TradePage() {
  return (
    <main className="flex flex-1 flex-col">
      <TradePortal />
    </main>
  );
}
