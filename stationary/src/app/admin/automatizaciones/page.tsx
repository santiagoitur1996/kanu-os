import type { Metadata } from "next";
import { Automations } from "@/components/admin/automations";

export const metadata: Metadata = { title: "Automatizaciones" };

export default function Page() {
  return <Automations />;
}
