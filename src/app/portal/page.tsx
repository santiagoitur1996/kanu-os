import type { Metadata } from "next";
import { PortalApp } from "@/components/portal/portal-app";

export const metadata: Metadata = { title: "Portal de padres" };

export default function PortalPage() {
  return <PortalApp />;
}
