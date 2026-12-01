import type { Metadata } from "next";
import { Suspense } from "react";
import { ProductRoute } from "@/components/shop/product-route";
import { PageLoading } from "@/components/shop/store-shell";

export const metadata: Metadata = { title: "Artwork" };

export default function ProductPage() {
  return (
    <Suspense fallback={<PageLoading />}>
      <ProductRoute />
    </Suspense>
  );
}
