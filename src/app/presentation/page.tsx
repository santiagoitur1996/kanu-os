import type { Metadata } from "next";
import { Presentation } from "@/components/proposal/presentation";

export const metadata: Metadata = { title: "Modo presentación" };

export default function PresentationPage() {
  return <Presentation />;
}
