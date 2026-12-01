"use client";

import { Building2, Globe, Images, MoreHorizontal, Presentation, RotateCcw, Smartphone, Sparkles } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogClose, DialogContent } from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { DEMO_DISCLAIMER } from "@/config/studio";
import { resetDemo } from "@/lib/demo/store";
import { cn } from "@/lib/utils";

export const EXPERIENCES = [
  { href: "/", label: "Propuesta", icon: Sparkles, match: (p: string) => p === "/" },
  { href: "/sitio", label: "Sitio web", icon: Globe, match: (p: string) => p.startsWith("/sitio") },
  { href: "/portal", label: "Portal de clientes", icon: Smartphone, match: (p: string) => p.startsWith("/portal") },
  { href: "/galerias", label: "Galerías", icon: Images, match: (p: string) => p.startsWith("/galerias") },
  { href: "/admin", label: "Back Office", icon: Building2, match: (p: string) => p.startsWith("/admin") },
] as const;

/** Barra de la demostración: cambia entre experiencias y siempre muestra la etiqueta de demo. */
export function AppBar() {
  const pathname = usePathname();
  const [confirmReset, setConfirmReset] = useState(false);
  if (pathname.startsWith("/presentacion")) return null;

  return (
    <>
      <header className="sticky top-0 z-40 bg-charcoal text-ivory">
        <div className="mx-auto flex h-11 max-w-[1600px] items-center gap-3 px-3 md:px-5">
          <Link href="/" className="hidden shrink-0 items-baseline gap-2 sm:flex" aria-label="Stationary Studio OS, inicio de la propuesta">
            <span className="font-display text-[1.15rem] leading-none">Stationary</span>
            <span className="text-[0.58rem] font-semibold uppercase tracking-[0.26em] text-ivory/55">Studio OS</span>
          </Link>

          <nav aria-label="Experiencias de la demostración" className="flex min-w-0 flex-1 justify-start overflow-x-auto scrollbar-none md:justify-center">
            <ul className="flex items-center gap-0.5">
              {EXPERIENCES.map((x) => {
                const active = x.match(pathname);
                return (
                  <li key={x.href}>
                    <Link
                      href={x.href}
                      aria-current={active ? "page" : undefined}
                      aria-label={x.label}
                      className={cn(
                        "flex h-7 items-center gap-1.5 whitespace-nowrap rounded-[3px] px-2.5 text-[0.72rem] font-semibold tracking-[0.02em] transition",
                        active ? "bg-ivory text-ink" : "text-ivory/65 hover:bg-white/10 hover:text-ivory",
                      )}
                    >
                      <x.icon className="size-3.5" aria-hidden />
                      <span className={cn("lg:inline", active ? "inline" : "hidden")}>{x.label}</span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>

          <span className="inline-flex shrink-0 items-center gap-1.5 rounded-[3px] border border-ivory/25 px-2 py-0.5 text-[0.58rem] font-bold uppercase tracking-[0.18em] text-ivory/85" title={DEMO_DISCLAIMER}>
            <span className="size-1.5 rounded-full bg-[#d9a17f]" aria-hidden />
            <span className="hidden sm:inline">Demo · datos ficticios</span>
            <span className="sm:hidden">Demo</span>
          </span>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon-sm" aria-label="Opciones de la demostración" className="shrink-0 text-ivory hover:bg-white/10">
                <MoreHorizontal />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-72">
              <DropdownMenuLabel>Demostración</DropdownMenuLabel>
              <DropdownMenuItem asChild>
                <Link href="/presentacion">
                  <Presentation /> Modo presentación
                </Link>
              </DropdownMenuItem>
              <DropdownMenuItem onSelect={() => setConfirmReset(true)}>
                <RotateCcw /> Restablecer demostración
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <p className="px-2.5 pb-1.5 text-xs leading-relaxed text-ink-soft">{DEMO_DISCLAIMER}</p>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </header>

      <ResetDialog open={confirmReset} onOpenChange={setConfirmReset} />
    </>
  );
}

export function ResetDialog({ open, onOpenChange }: { open: boolean; onOpenChange: (v: boolean) => void }) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent title="Restablecer la demostración" description="Se borrarán reservaciones, pagos, selecciones y cambios hechos en este navegador, y se regenerarán los datos de ejemplo.">
        <div className="mt-4 flex justify-end gap-2">
          <DialogClose asChild>
            <Button variant="ghost">Cancelar</Button>
          </DialogClose>
          <Button
            onClick={() => {
              resetDemo();
              onOpenChange(false);
            }}
          >
            <RotateCcw /> Restablecer
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
