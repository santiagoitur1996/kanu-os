import type { Metadata } from "next";
import { MyOrdersPage } from "@/components/shop/pages";

export const metadata: Metadata = { title: "My Orders" };

export default function Page() {
  return <MyOrdersPage />;
}
