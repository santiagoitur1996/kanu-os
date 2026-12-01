import type { Metadata } from "next";
import { CrmAdmin } from "@/components/studio/crm";

export const metadata: Metadata = { title: "CRM" };

export default function Page() {
  return <CrmAdmin />;
}
