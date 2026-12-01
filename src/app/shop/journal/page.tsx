import type { Metadata } from "next";
import { JournalPage } from "@/components/shop/pages";

export const metadata: Metadata = { title: "Journal" };

export default function Page() {
  return <JournalPage />;
}
