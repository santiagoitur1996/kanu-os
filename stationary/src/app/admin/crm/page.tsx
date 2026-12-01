import type { Metadata } from "next";
import { Crm } from "@/components/admin/crm";

export const metadata: Metadata = { title: "CRM" };

export default function Page() {
  return <Crm />;
}
