import type { Metadata } from "next";
import { Agenda } from "@/components/admin/agenda";

export const metadata: Metadata = { title: "Agenda" };

export default function Page() {
  return <Agenda />;
}
