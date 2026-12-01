import type { Metadata } from "next";
import { GalleryApp } from "@/components/gallery/gallery-app";

export const metadata: Metadata = { title: "Galerías privadas" };

export default function Galerias() {
  return <GalleryApp />;
}
