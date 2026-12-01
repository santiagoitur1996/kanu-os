import type { Metadata } from "next";
import { CatalogAdmin } from "@/components/admin/catalog";

export const metadata: Metadata = { title: "Catálogo" };

export default function Page() {
  return <CatalogAdmin />;
}
