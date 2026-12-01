import type { Metadata } from "next";
import { ShopHome } from "@/components/shop/home";

export const metadata: Metadata = { title: "Shop" };

export default function ShopPage() {
  return <ShopHome />;
}
