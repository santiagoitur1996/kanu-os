import type { Metadata } from "next";
import { FinanceAdmin } from "@/components/studio/finance";

export const metadata: Metadata = { title: "Finanzas" };

export default function Page() {
  return <FinanceAdmin />;
}
