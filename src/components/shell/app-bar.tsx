"use client";

import { Building2, Globe, MoreHorizontal, Presentation, RotateCcw, Smartphone, Sparkles } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { KanuWordmark } from "@/components/brand/logo";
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
import { DEMO_DISCLAIMER } from "@/config/demo";
import { resetDemo } from "@/lib/demo/store";
import { cn } from "@/lib/utils";

export const EXPERIENCES = [
  { href: "/", label: "Propuesta", short: "Propuesta", icon: Sparkles, match: (p: string) => p === "/" },
  { href: "/sitio", label: "Nueva página web", short: "Sitio", icon: Globe, match: (p: string) => p.startsWith("/sitio") },
  { href: "/portal", label: "Portal de padres", short: "Portal", icon: Smartphone, match: (p: string) => p.startsWith("/portal") },
  { href: "/admin", label: "Back Office", short: "Admin", icon: Building2, match: (p: string) => p.startsWith("/admin") },
] as const;

export function AppBar() {
  const pathname = usePathname();
  const [confirmReset, setConfirmReset] = useState(false);
  if (pathname.startsWith("/presentacion")) return null;

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-line bg-cream/85 backdrop-blur-md">
        <div className="mx-auto flex h-14 max-w-[1440px] items-center gap-3 px-4 md:px-6">
          <Link href="/" className="shrink-0 rounded-md" aria-label="Kanu OS, inicio de la propuesta">
            <KanuWordmark className="text-[0.95rem] [&>span:last-child]:hidden sm:[&>span:last-child]:inline" />
          </Link>

          <nav aria-label="Experiencias de la demo" className="mx-auto flex min-w-0 items-center overflow-x-auto scrollbar-none">
            <ul className="flex items-center gap-0.5 rounded-full border border-line bg-paper/70 p-1">
              {EXPERIENCES.map((x) => {
                const active = x.match(pathname);
                return (
                  <li key={x.href}>
                    <Link
                      href={x.href}
                      aria-current={active ? "page" : undefined}
                      aria-label={x.label}
                      className={cn(
                        "flex h-8 items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 text-[0.78rem] font-semibold transition sm:px-3.5",
                        active ? "bg-forest text-cream" : "text-ink-soft hover:bg-sage-soft hover:text-ink",
                      )}
                    >
                      <x.icon className="size-3.5" aria-hidden />
                      <span className="hidden md:inline">{x.label}</span>
                      <span className={cn("md:hidden", active ? "inline" : "hidden sm:inline")}>{x.short}</span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>

          <span className="hidden shrink-0 items-center gap-1.5 rounded-full bg-clay-soft px-2.5 py-1 text-[0.68rem] font-bold uppercase tracking-[0.12em] text-ink lg:inline-flex" title={DEMO_DISCLAIMER}>
            <span className="size-1.5 rounded-full bg-danger" aria-hidden />
            Demo · datos ficticios
          </span>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon-sm" aria-label="Opciones de la demostración" className="shrink-0">
                <MoreHorizontal />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-64">
              <DropdownMenuLabel>Demostración</DropdownMenuLabel>
              <DropdownMenuItem asChild>
                <Link href="/presentacion">
                  <Presentation /> Modo presentación
                </Link>
              </DropdownMenuItem>
              <DropdownMenuItem onSelect={() => setConfirmReset(true)}>
                <RotateCcw /> Restablecer datos de demo
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <p className="px-2.5 pb-1.5 text-xs leading-relaxed text-ink-soft">{DEMO_DISCLAIMER}</p>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </header>

      <Dialog open={confirmReset} onOpenChange={setConfirmReset}>
        <DialogContent title="Restablecer la demostración" description="Se borrarán las reservaciones, pagos y cambios hechos en esta sesión y se regenerarán los datos de ejemplo.">
          <div className="mt-4 flex justify-end gap-2">
            <DialogClose asChild>
              <Button variant="ghost">Cancelar</Button>
            </DialogClose>
            <Button
              onClick={() => {
                resetDemo();
                setConfirmReset(false);
              }}
            >
              <RotateCcw /> Restablecer
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
