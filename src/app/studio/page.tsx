import type { Metadata } from "next";
import { Dashboard } from "@/components/studio/dashboard";

export const metadata: Metadata = { title: "Studio Back Office" };

export default function Page() {
  return <Dashboard />;
}
