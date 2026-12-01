import type { Metadata } from "next";
import { Designer } from "@/components/designer/designer";

export const metadata: Metadata = { title: "Bespoke Designer" };

export default function DesignerPage() {
  return <Designer />;
}
