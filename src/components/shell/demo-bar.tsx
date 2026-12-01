"use client";

import { Brush, Building2, Info, LayoutDashboard, MonitorPlay, RotateCcw, ShoppingBag, Sparkles, UserRound } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogClose, DialogContent } from "@/components/ui/dialog";
import { DEMO_DISCLAIMER, DEMO_DISCLAIMER_EN } from "@/config/demo";
import { resetDemo } from "@/lib/demo/store";
import { cn } from "@/lib/utils";

export const EXPERIENCES = [
  { href: "/", label: "Propuesta", icon: Sparkles, match: (p: string) => p === "/" || p.startsWith("/presentation") },
  { href: "/shop", label: "Shop", icon: ShoppingBag, match: (p: string) => p.startsWith("/shop") },
  { href: "/designer", label: "Bespoke Designer", icon: Brush, match: (p: string) => p.startsWith("/designer") },
  { href: "/account", label: "Client Portal", icon: UserRound, match: (p: string) => p.startsWith("/account") },
  { href: "/studio", label: "Studio Back Office", icon: LayoutDashboard, match: (p: string) => p.startsWith("/studio") },
  { href: "/trade", label: "Trade Portal", icon: Building2, match: (p: string) => p.startsWith("/trade") },
] as const;

export function DemoBar() {
  const pathname = usePathname();
  const [reset, setReset] = useState(false);
  const [info, setInfo] = useState(false);
  if (pathname.startsWith("/presentation")) return null;

  return (
    <>
      <div className="sticky top-0 z-50 bg-charcoal text-ivory print:hidden">
        <div className="mx-auto flex h-10 max-w-[1600px] items-center gap-2 px-3 md:px-5">
          <button
            type="button"
            onClick={() => setInfo(true)}
            className="flex shrink-0 cursor-pointer items-center gap-1.5 border border-ivory/25 px-2 py-0.5 text-[0.6rem] font-semibold uppercase tracking-[0.18em] text-ivory/90 transition hover:border-ivory/60"
            title={DEMO_DISCLAIMER}
          >
            <span className="size-1.5 rounded-full bg-clay" aria-hidden />
            Demo
          </button>
          <nav aria-label="Experiencias de la demostración" className="min-w-0 flex-1 overflow-x-auto scrollbar-none">
            <ul className="flex items-center gap-0.5 md:justify-center">
              {EXPERIENCES.map((x) => {
                const active = x.match(pathname);
                return (
                  <li key={x.href}>
                    <Link
                      href={x.href}
                      aria-current={active ? "page" : undefined}
                      className={cn(
                        "flex h-7 items-center gap-1.5 whitespace-nowrap px-2.5 text-[0.7rem] font-medium tracking-[0.04em] transition",
                        active ? "bg-ivory text-charcoal" : "text-ivory/70 hover:text-ivory",
                      )}
                    >
                      <x.icon className="size-3.5" aria-hidden />
                      <span className={cn(active ? "inline" : "hidden lg:inline")}>{x.label}</span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>
          <Link href="/presentation" className="hidden h-7 shrink-0 items-center gap-1.5 px-2 text-[0.7rem] text-ivory/70 transition hover:text-ivory sm:flex" title="Modo presentación">
            <MonitorPlay className="size-3.5" aria-hidden />
            <span className="hidden xl:inline">Presentación</span>
          </Link>
          <button type="button" onClick={() => setReset(true)} className="flex h-7 shrink-0 cursor-pointer items-center gap-1.5 px-2 text-[0.7rem] text-ivory/70 transition hover:text-ivory" title="Reiniciar demostración">
            <RotateCcw className="size-3.5" aria-hidden />
            <span className="hidden xl:inline">Reiniciar</span>
          </button>
        </div>
      </div>

      <Dialog open={reset} onOpenChange={setReset}>
        <DialogContent title="Reiniciar la demostración" description="Se borrarán pedidos, pagos, diseños guardados y cambios de esta sesión, y se regenerarán los datos ficticios. · Resets all demo data in this browser.">
          <div className="mt-6 flex justify-end gap-2">
            <DialogClose asChild>
              <Button variant="ghost">Cancelar</Button>
            </DialogClose>
            <Button
              onClick={() => {
                resetDemo();
                setReset(false);
              }}
            >
              <RotateCcw /> Reiniciar
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      <Dialog open={info} onOpenChange={setInfo}>
        <DialogContent title="Acerca de esta demostración">
          <div className="space-y-4 text-sm leading-relaxed text-ink-soft">
            <p className="flex gap-2 text-ink">
              <Info className="mt-0.5 size-4 shrink-0 text-petrol" aria-hidden /> {DEMO_DISCLAIMER}
            </p>
            <p>{DEMO_DISCLAIMER_EN}</p>
            <p>
              Las imágenes marcadas como <em>Imagen provisional</em> deben sustituirse por fotografías originales autorizadas por el estudio. Precios de catálogo: referencia dentro del rango publicado en Etsy; tamaños adicionales, obra personalizada y mayoreo son hipotéticos.
            </p>
            <p>Todos los módulos comparten el mismo estado: lo que compres en la tienda aparece en producción, finanzas y en el portal de clientes.</p>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
