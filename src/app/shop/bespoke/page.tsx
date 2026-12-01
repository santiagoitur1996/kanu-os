import type { Metadata } from "next";
import { BespokePage } from "@/components/shop/pages";

export const metadata: Metadata = { title: "Bespoke Art" };

export default function Page() {
  return <BespokePage />;
}
