import type { Metadata } from "next";
import { PresentationMode } from "@/components/proposal/presentation";

export const metadata: Metadata = { title: "Modo presentación" };

export default function PresentacionPage() {
  return <PresentationMode />;
}
