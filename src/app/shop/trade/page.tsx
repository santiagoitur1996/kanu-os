import type { Metadata } from "next";
import { TradePage } from "@/components/shop/pages";

export const metadata: Metadata = { title: "Trade Program" };

export default function Page() {
  return <TradePage />;
}
