import type { Metadata } from "next";
import { AdminGate } from "@/components/admin/admin-shell";
import { Crm } from "@/components/admin/crm";

export const metadata: Metadata = { title: "CRM" };

export default function CrmPage() {
  return (
    <AdminGate>
      <Crm />
    </AdminGate>
  );
}
