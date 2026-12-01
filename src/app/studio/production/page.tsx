import type { Metadata } from "next";
import { ProductionBoard } from "@/components/studio/production";

export const metadata: Metadata = { title: "Producción" };

export default function Page() {
  return <ProductionBoard />;
}
