"use client";

import { ArrowUpRight, Check, Heart } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { Photo } from "@/components/brand/photo";
import { Button } from "@/components/ui/button";
import { galleryMediaIds } from "@/config/media";
import { DEFAULT_SETTINGS } from "@/config/studio";
import { cn, money } from "@/lib/utils";
import { Chapter } from "./section";

const IDS = galleryMediaIds("portrait", 12, 2);
const INCLUDED = 6;

export function GalleryDemo() {
  const [fav, setFav] = useState<string[]>([IDS[1]!, IDS[4]!]);
  const [sel, setSel] = useState<string[]>([IDS[0]!, IDS[1]!, IDS[3]!, IDS[4]!]);
  const extras = Math.max(0, sel.length - INCLUDED);
  const price = DEFAULT_SETTINGS.extraPhotoPrice;
  const toggle = (list: string[], set: (v: string[]) => void, id: string) => set(list.includes(id) ? list.filter((x) => x !== id) : [...list, id]);

  return (
    <Chapter
      id="demo-galeria"
      number={6}
      eyebrow="Demostración · Galería privada"
      tone="dark"
      title={<>La selección se convierte en <em className="italic text-sand">una oportunidad de venta</em>.</>}
      intro="Marca favoritas con el corazón y selecciona fotografías con un toque. Este ejemplo incluye 6 fotografías; a partir de la séptima, el sistema calcula el cargo adicional."
      wide
    >
      <div className="grid gap-10 lg:grid-cols-12">
        <div className="grid grid-cols-3 gap-2 sm:grid-cols-4 lg:col-span-8">
          {IDS.map((id) => {
            const isSel = sel.includes(id);
            const isFav = fav.includes(id);
            return (
              <div key={id} className="group relative">
                <button type="button" onClick={() => toggle(sel, setSel, id)} aria-pressed={isSel} aria-label={isSel ? "Quitar de la selección" : "Seleccionar fotografía"} className="block w-full cursor-pointer">
                  <Photo id={id} ratio={4 / 5} label={false} className={cn("transition duration-300", isSel ? "opacity-100" : "opacity-80 group-hover:opacity-100")} />
                  <span className={cn("absolute inset-0 ring-inset transition", isSel ? "ring-2 ring-ivory" : "ring-0")} />
                  <span className={cn("absolute bottom-2 right-2 grid size-6 place-items-center rounded-full border transition", isSel ? "border-ivory bg-ivory text-ink" : "border-ivory/70 text-transparent")}>
                    <Check className="size-3.5" />
                  </span>
                </button>
                <button type="button" onClick={() => toggle(fav, setFav, id)} aria-pressed={isFav} aria-label={isFav ? "Quitar de favoritas" : "Marcar como favorita"} className="absolute left-2 top-2 cursor-pointer p-1 text-ivory">
                  <Heart className={cn("size-4 transition", isFav ? "fill-ivory" : "opacity-70")} />
                </button>
              </div>
            );
          })}
        </div>
        <div className="lg:col-span-4">
          <div className="sticky top-20 border-t border-ivory/20 pt-6">
            <p className="eyebrow text-ivory/55">Tu selección</p>
            <p className="mt-3 font-display text-7xl tabular">
              {sel.length}
              <span className="text-3xl text-ivory/40"> / {INCLUDED}</span>
            </p>
            <div className="mt-6 h-1 w-full bg-ivory/15">
              <div className="h-full bg-sand transition-all duration-500" style={{ width: `${Math.min(100, (sel.length / INCLUDED) * 100)}%` }} />
            </div>
            <dl className="mt-6 space-y-2 text-sm">
              <div className="flex justify-between"><dt className="text-ivory/60">Favoritas</dt><dd className="tabular">{fav.length}</dd></div>
              <div className="flex justify-between"><dt className="text-ivory/60">Incluidas en el paquete</dt><dd className="tabular">{Math.min(sel.length, INCLUDED)}</dd></div>
              <div className="flex justify-between"><dt className="text-ivory/60">Adicionales × {money(price)}</dt><dd className="tabular">{extras}</dd></div>
              <div className="flex justify-between border-t border-ivory/20 pt-3 text-base"><dt>Cargo adicional</dt><dd className="font-semibold tabular">{money(extras * price)}</dd></div>
            </dl>
            <Button variant="light" size="lg" className="mt-8 w-full" asChild>
              <Link href="/galerias">
                Abrir galería completa <ArrowUpRight />
              </Link>
            </Button>
            <p className="mt-3 text-xs text-ivory/50">En la demo completa, la selección y el pago se reflejan al instante en el Back Office.</p>
          </div>
        </div>
      </div>
    </Chapter>
  );
}
