import type { Metadata } from "next";
import { SitePage } from "@/components/site/site-page";

export const metadata: Metadata = { title: "Nueva página web" };

export default function SitioPage() {
  return <SitePage />;
}
