import type { Metadata } from "next";
import { AdminGate } from "@/components/admin/admin-shell";
import { CalendarView } from "@/components/admin/calendar";

export const metadata: Metadata = { title: "Calendario" };

export default function CalendarioPage() {
  return (
    <AdminGate>
      <CalendarView />
    </AdminGate>
  );
}
