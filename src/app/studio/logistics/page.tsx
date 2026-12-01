import type { Metadata } from "next";
import { LogisticsAdmin } from "@/components/studio/logistics";

export const metadata: Metadata = { title: "Logística" };

export default function Page() {
  return <LogisticsAdmin />;
}
