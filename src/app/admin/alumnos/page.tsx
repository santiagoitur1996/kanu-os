import type { Metadata } from "next";
import { AdminGate } from "@/components/admin/admin-shell";
import { Students } from "@/components/admin/students";

export const metadata: Metadata = { title: "Alumnos y familias" };

export default function AlumnosPage() {
  return (
    <AdminGate>
      <Students />
    </AdminGate>
  );
}
