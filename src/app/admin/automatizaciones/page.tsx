import type { Metadata } from "next";
import { AdminGate } from "@/components/admin/admin-shell";
import { Automations } from "@/components/admin/automations";

export const metadata: Metadata = { title: "Automatizaciones" };

export default function AutomatizacionesPage() {
  return (
    <AdminGate>
      <Automations />
    </AdminGate>
  );
}
