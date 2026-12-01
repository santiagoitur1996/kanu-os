import type { Metadata } from "next";
import { CatalogAdmin } from "@/components/studio/catalog-admin";

export const metadata: Metadata = { title: "Catálogo" };

export default function Page() {
  return <CatalogAdmin />;
}
