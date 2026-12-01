import type { Metadata } from "next";
import { Finance } from "@/components/admin/finance";

export const metadata: Metadata = { title: "Finanzas" };

export default function Page() {
  return <Finance />;
}
