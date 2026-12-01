"use client";

import type { ReactNode } from "react";
import { BookingDemo } from "./booking-demo";
import { Benefits, Roadmap } from "./benefits";
import { Cover } from "./cover";
import { BeforeAfter, Diagnosis } from "./diagnosis";
import { Ecosystem } from "./ecosystem";
import { GalleryDemo } from "./gallery-demo";
import { Closing, Investment } from "./investment";
import { Journey } from "./journey";
import { Simulator } from "./simulator";

export interface ChapterDef {
  id: string;
  title: string;
  render: (ctx: { next?: () => void }) => ReactNode;
}

export const chapters: ChapterDef[] = [
  { id: "portada", title: "Portada", render: ({ next }) => <Cover next={next} /> },
  { id: "diagnostico", title: "Diagnóstico", render: () => <Diagnosis /> },
  { id: "antes-despues", title: "Antes y después", render: () => <BeforeAfter /> },
  { id: "ecosistema", title: "Ecosistema digital", render: () => <Ecosystem /> },
  { id: "experiencia", title: "Experiencia del cliente", render: () => <Journey /> },
  { id: "demo-reservacion", title: "Demo: reservación", render: () => <BookingDemo /> },
  { id: "demo-galeria", title: "Demo: galería privada", render: () => <GalleryDemo /> },
  { id: "beneficios", title: "Beneficios", render: () => <Benefits /> },
  { id: "roadmap", title: "Roadmap", render: () => <Roadmap /> },
  { id: "simulador", title: "Simulador financiero", render: () => <Simulator /> },
  { id: "inversion", title: "Propuesta económica", render: () => <Investment /> },
  { id: "siguientes-pasos", title: "Siguientes pasos", render: () => <Closing /> },
];
