"use client";

import { ChevronLeft, ChevronRight, ExternalLink, Keyboard, ListOrdered, Maximize, Minimize, X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { Wordmark } from "@/components/brand/media";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";
import { DEMOS } from "./chapters-b";
import { CHAPTERS } from "./proposal";
import { SlideContext } from "./section";

const INTERACTIVE = "input, textarea, select, button, a, [role='slider'], [role='tab'], [role='radio'], [role='menuitem']";

export function Presentation() {
  const [index, setIndex] = useState(0);
  const [dir, setDir] = useState(1);
  const [fullscreen, setFullscreen] = useState(false);
  const [help, setHelp] = useState(false);
  const scroller = useRef<HTMLDivElement>(null);
  const total = CHAPTERS.length;

  const go = useCallback(
    (next: number) => {
      const n = Math.max(0, Math.min(total - 1, next));
      setIndex((cur) => {
        setDir(n >= cur ? 1 : -1);
        return n;
      });
    },
    [total],
  );

  useEffect(() => {
    const fromHash = Number(window.location.hash.slice(1));
    // Sincronización única desde la URL al montar.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (Number.isInteger(fromHash) && fromHash >= 1 && fromHash <= total) setIndex(fromHash - 1);
  }, [total]);

  useEffect(() => {
    window.history.replaceState(null, "", `#${index + 1}`);
    scroller.current?.scrollTo({ top: 0 });
  }, [index]);

  const toggleFullscreen = useCallback(async () => {
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else await document.documentElement.requestFullscreen();
    } catch {
      // Navegador sin soporte (p. ej. iOS Safari).
    }
  }, []);

  useEffect(() => {
    const onFs = () => setFullscreen(!!document.fullscreenElement);
    document.addEventListener("fullscreenchange", onFs);
    return () => document.removeEventListener("fullscreenchange", onFs);
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const t = e.target as HTMLElement | null;
      const inField = t?.closest("input, textarea, select, [role='slider']");
      if (inField) return;
      if (e.key === " " && t?.closest(INTERACTIVE)) return;
      switch (e.key) {
        case "ArrowRight":
        case "PageDown":
        case " ":
          e.preventDefault();
          go(index + 1);
          break;
        case "ArrowLeft":
        case "PageUp":
          e.preventDefault();
          go(index - 1);
          break;
        case "Home":
          go(0);
          break;
        case "End":
          go(total - 1);
          break;
        case "f":
        case "F":
          void toggleFullscreen();
          break;
        case "?":
          setHelp((h) => !h);
          break;
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [go, index, total, toggleFullscreen]);

  const chapter = CHAPTERS[index]!;
  const C = chapter.C;

  return (
    <div className="fixed inset-0 z-[60] flex flex-col bg-ivory">
      <div className="h-0.5 w-full bg-charcoal/10" role="progressbar" aria-label="Avance de la presentación" aria-valuemin={1} aria-valuemax={total} aria-valuenow={index + 1}>
        <div className="h-full bg-petrol transition-[width] duration-500" style={{ width: `${((index + 1) / total) * 100}%` }} />
      </div>
      <header className="flex h-14 shrink-0 items-center gap-3 border-b border-line px-4 md:px-6">
        <Wordmark className="text-sm" compact />
        <p className="ml-2 hidden text-sm text-ink-soft sm:block">
          <span className="tabular text-charcoal">{String(index + 1).padStart(2, "0")}</span>
          <span className="tabular"> / {String(total).padStart(2, "0")}</span>
          <span className="mx-2">·</span>
          {chapter.title}
        </p>
        <div className="ml-auto flex items-center gap-1">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="sm">
                <ListOrdered /> <span className="hidden md:inline">Capítulos</span>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="max-h-[70vh] w-72 overflow-y-auto">
              <DropdownMenuLabel>Capítulos</DropdownMenuLabel>
              {CHAPTERS.map((c, i) => (
                <DropdownMenuItem key={c.id} onSelect={() => go(i)} className={cn(i === index && "bg-sand-soft")}>
                  <span className="w-6 tabular text-ink-soft">{String(i + 1).padStart(2, "0")}</span> {c.title}
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="sm">
                <ExternalLink /> <span className="hidden md:inline">Demos</span>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-64">
              <DropdownMenuLabel>Abrir demostración</DropdownMenuLabel>
              {DEMOS.map((d) => (
                <DropdownMenuItem key={d.href} asChild>
                  <Link href={d.href}>
                    <d.icon /> {d.label}
                  </Link>
                </DropdownMenuItem>
              ))}
              <DropdownMenuSeparator />
              <DropdownMenuItem asChild>
                <Link href="/">Propuesta completa (scroll)</Link>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
          <Button variant="ghost" size="icon-sm" onClick={() => setHelp((h) => !h)} aria-label="Atajos de teclado">
            <Keyboard />
          </Button>
          <Button variant="ghost" size="icon-sm" onClick={() => void toggleFullscreen()} aria-label={fullscreen ? "Salir de pantalla completa" : "Pantalla completa"}>
            {fullscreen ? <Minimize /> : <Maximize />}
          </Button>
          <Button variant="ghost" size="icon-sm" asChild>
            <Link href="/" aria-label="Salir de la presentación">
              <X />
            </Link>
          </Button>
        </div>
      </header>

      <div ref={scroller} className="relative min-h-0 flex-1 overflow-y-auto">
        <AnimatePresence mode="wait" initial={false} custom={dir}>
          <motion.div key={chapter.id} custom={dir} initial={{ opacity: 0, x: dir * 40 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: dir * -40 }} transition={{ duration: 0.35, ease: [0.2, 0.7, 0.2, 1] }} className="min-h-full">
            <SlideContext.Provider value={true}>
              <C />
            </SlideContext.Provider>
          </motion.div>
        </AnimatePresence>
      </div>

      <footer className="flex h-14 shrink-0 items-center justify-between gap-3 border-t border-line px-4 md:px-6">
        <Button variant="outline" size="sm" onClick={() => go(index - 1)} disabled={index === 0}>
          <ChevronLeft /> Anterior
        </Button>
        <ol className="hidden items-center gap-1.5 md:flex" aria-label="Capítulos">
          {CHAPTERS.map((c, i) => (
            <li key={c.id}>
              <button type="button" onClick={() => go(i)} aria-label={`Ir a ${c.title}`} aria-current={i === index ? "step" : undefined} className={cn("block h-1.5 cursor-pointer transition-all", i === index ? "w-8 bg-charcoal" : i < index ? "w-3 bg-petrol/60" : "w-3 bg-charcoal/15 hover:bg-charcoal/30")} />
            </li>
          ))}
        </ol>
        <Button size="sm" onClick={() => go(index + 1)} disabled={index === total - 1}>
          Siguiente <ChevronRight />
        </Button>
      </footer>

      {help ? (
        <div className="absolute bottom-20 right-6 z-10 w-72 border border-line bg-paper p-5 text-sm shadow-xl" role="dialog" aria-label="Atajos de teclado">
          <p className="eyebrow">Atajos</p>
          <ul className="mt-3 space-y-1.5">
            {[
              ["→ / Espacio", "Siguiente"],
              ["←", "Anterior"],
              ["Inicio / Fin", "Primero / último"],
              ["F", "Pantalla completa"],
              ["?", "Mostrar atajos"],
            ].map(([k, v]) => (
              <li key={k} className="flex justify-between">
                <kbd className="font-mono text-xs">{k}</kbd>
                <span className="text-ink-soft">{v}</span>
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </div>
  );
}
