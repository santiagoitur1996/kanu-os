import type { Metadata } from "next";
import { Suspense } from "react";
import { ClientPortal } from "@/components/account/portal";
import { PageLoading } from "@/components/shop/store-shell";

export const metadata: Metadata = { title: "Client Portal" };

export default function AccountPage() {
  return (
    <Suspense fallback={<PageLoading />}>
      <ClientPortal />
    </Suspense>
  );
}
