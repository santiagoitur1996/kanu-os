import type { Metadata } from "next";
import { TradeAdmin } from "@/components/studio/trade-admin";

export const metadata: Metadata = { title: "Distribuidores" };

export default function Page() {
  return <TradeAdmin />;
}
