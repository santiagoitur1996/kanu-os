import type { Metadata } from "next";
import { Suspense } from "react";
import { Catalog } from "@/components/shop/catalog";
import { PageLoading } from "@/components/shop/store-shell";

export const metadata: Metadata = { title: "Shop all works" };

export default function CatalogPage() {
  return (
    <Suspense fallback={<PageLoading />}>
      <Catalog />
    </Suspense>
  );
}
