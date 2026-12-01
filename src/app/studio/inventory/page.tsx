import type { Metadata } from "next";
import { InventoryAdmin } from "@/components/studio/inventory";

export const metadata: Metadata = { title: "Inventario" };

export default function Page() {
  return <InventoryAdmin />;
}
