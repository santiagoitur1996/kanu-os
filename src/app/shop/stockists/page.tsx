import type { Metadata } from "next";
import { StockistsPage } from "@/components/shop/pages";

export const metadata: Metadata = { title: "Stockists" };

export default function Page() {
  return <StockistsPage />;
}
