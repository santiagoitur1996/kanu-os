import type { Metadata } from "next";
import { Suspense } from "react";
import { OrdersAdmin } from "@/components/studio/orders";
import { StudioLoading } from "@/components/studio/shell";

export const metadata: Metadata = { title: "Pedidos" };

export default function Page() {
  return (
    <Suspense fallback={<StudioLoading />}>
      <OrdersAdmin />
    </Suspense>
  );
}
