import type { Metadata } from "next";
import { Projects } from "@/components/admin/projects";

export const metadata: Metadata = { title: "Proyectos" };

export default function Page() {
  return <Projects />;
}
