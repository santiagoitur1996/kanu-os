import type { Metadata } from "next";
import { StoryPage } from "@/components/shop/pages";

export const metadata: Metadata = { title: "Our Story" };

export default function Page() {
  return <StoryPage />;
}
