"use client";

import { useSearchParams } from "next/navigation";
import { ProductDetail } from "./product-detail";

/** Re-monta el detalle al cambiar de pieza para reiniciar variante, marco y cantidad. */
export function ProductRoute() {
  const slug = useSearchParams().get("slug") ?? "";
  return <ProductDetail key={slug} />;
}
