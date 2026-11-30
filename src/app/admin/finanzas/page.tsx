import type { Metadata } from "next";
import { AdminGate } from "@/components/admin/admin-shell";
import { Finance } from "@/components/admin/finance";

export const metadata: Metadata = { title: "Finanzas" };

export default function FinanzasPage() {
  return (
    <AdminGate>
      <Finance />
    </AdminGate>
  );
}
