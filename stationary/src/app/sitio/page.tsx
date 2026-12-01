import type { Metadata } from "next";
import { SitePage } from "@/components/site/site-page";

export const metadata: Metadata = { title: "Sitio web y portafolio" };

export default function Sitio() {
  return <SitePage />;
}
