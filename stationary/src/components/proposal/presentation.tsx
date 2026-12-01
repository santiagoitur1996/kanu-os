"use client";

import {
  ChevronLeft,
  ChevronRight,
  Eye,
  EyeOff,
  Keyboard,
  ListOrdered,
  Maximize,
  Minimize,
  MonitorPlay,
  X,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { Wordmark } from "@/components/brand/logo";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";
import { chapters } from "./chapters";
import { DEMOS as demos } from "./investment";
import { SlideContext } from "./section";

const INTERACTIVE = "input, textarea, select, [role='slider'], [role='tab'], [role='radio'], [role='menuitem'], [contenteditable='true']";

export function PresentationMode() {
  const [index, setIndex] = useState(0);
  const [dir, setDir] = useState(1);
  const [chrome, setChrome] = useState(true);
  const [fullscreen, setFullscreen] = useState(false);
  const [help, setHelp] = useState(false);
  const scroller = useRef<HTMLDivElement>(null);
  const total = chapters.length;

  const go = useCallback(
    (next: number) => {
      const clamped = Math.max(0, Math.min(total - 1, next));
      setIndex((cur) => {
        setDir(clamped >= cur ? 1 : -1);
        return clamped;
      });
    },
    [total],
  );

  // Recordar el capítulo en la URL (#3) para recargar sin perder el lugar.
  useEffect(() => {
    const fromHash = Number(window.location.hash.slice(1));
    // Sincronización única desde la URL (sistema externo) al montar.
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
      // El navegador no lo permite (por ejemplo, iOS Safari): se ignora.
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
      const target = e.target as HTMLElement | null;
      if (target?.closest(INTERACTIVE)) return;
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
        case "h":
        case "H":
          setChrome((c) => !c);
          break;
        case "?":
          setHelp((h) => !h);
          break;
        default:
          if (/^[0-9]$/.test(e.key)) go(e.key === "0" ? 9 : Number(e.key) - 1);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [go, index, total, toggleFullscreen]);

  const chapter = chapters[index]!;

  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-ivory">
      <div className="h-0.5 w-full bg-ink/10" aria-hidden>
        <div className="h-full bg-ink transition-[width] duration-500" style={{ width: `${((index + 1) / total) * 100}%` }} />
      </div>

      <header
        className={cn(
          "flex items-center gap-2 px-4 transition-all duration-300 md:px-6",
          chrome ? "h-14 opacity-100" : "pointer-events-none h-0 overflow-hidden opacity-0",
        )}
      >
        <Wordmark className="text-[0.9rem]" />
        <span className="ml-3 hidden text-sm text-ink-soft sm:inline">
          <span className="font-semibold text-ink tabular">{String(index + 1).padStart(2, "0")}</span>
          <span className="tabular"> / {String(total).padStart(2, "0")}</span>
          <span className="mx-2 text-ink/30">·</span>
          {chapter.title}
        </span>
        <div className="ml-auto flex items-center gap-1">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="sm">
                <ListOrdered /> <span className="hidden md:inline">Capítulos</span>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="max-h-[70vh] overflow-y-auto">
              <DropdownMenuLabel>Ir a capítulo</DropdownMenuLabel>
              {chapters.map((c, i) => (
                <DropdownMenuItem key={c.id} onSelect={() => go(i)} className={cn(i === index && "bg-sand-soft")}>
                  <span className="w-5 text-xs text-ink-soft tabular">{i + 1}</span> {c.title}
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="sm">
                <MonitorPlay /> <span className="hidden md:inline">Demos</span>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuLabel>Abrir demostración</DropdownMenuLabel>
              {demos.map((d) => (
                <DropdownMenuItem key={d.href} asChild>
                  <Link href={d.href}>
                    <d.icon /> {d.title}
                  </Link>
                </DropdownMenuItem>
              ))}
              <DropdownMenuSeparator />
              <p className="px-2.5 pb-1 text-xs text-ink-soft">Vuelve con “Modo presentación” en el menú ··· de la barra superior.</p>
            </DropdownMenuContent>
          </DropdownMenu>
          <Button variant="ghost" size="icon-sm" onClick={() => setHelp((h) => !h)} aria-label="Atajos de teclado" aria-expanded={help}>
            <Keyboard />
          </Button>
          <Button variant="ghost" size="icon-sm" onClick={() => void toggleFullscreen()} aria-label={fullscreen ? "Salir de pantalla completa" : "Pantalla completa"}>
            {fullscreen ? <Minimize /> : <Maximize />}
          </Button>
          <Button variant="ghost" size="icon-sm" onClick={() => setChrome(false)} aria-label="Ocultar controles (tecla H)">
            <EyeOff />
          </Button>
          <Button variant="ghost" size="icon-sm" asChild>
            <Link href="/" aria-label="Salir del modo presentación">
              <X />
            </Link>
          </Button>
        </div>
      </header>

      {help ? (
        <div className="absolute right-4 top-16 z-20 w-72 rounded-[6px] border border-line bg-paper p-5 text-sm shadow-xl" role="dialog" aria-label="Atajos de teclado">
          <p className="font-semibold">Atajos de teclado</p>
          <dl className="mt-3 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1.5 text-ink-soft">
            {[
              ["→  Espacio", "Siguiente"],
              ["←", "Anterior"],
              ["1 – 0", "Ir a capítulo"],
              ["Inicio / Fin", "Primero / último"],
              ["F", "Pantalla completa"],
              ["H", "Ocultar controles"],
              ["?", "Esta ayuda"],
            ].map(([k, v]) => (
              <div key={k} className="contents">
                <dt className="font-mono text-xs font-semibold text-ink">{k}</dt>
                <dd>{v}</dd>
              </div>
            ))}
          </dl>
        </div>
      ) : null}

      <main ref={scroller} className="relative flex-1 overflow-y-auto overflow-x-hidden" aria-live="polite">
        <AnimatePresence mode="wait" custom={dir} initial={false}>
          <motion.div
            key={chapter.id}
            custom={dir}
            initial={{ opacity: 0, x: dir * 40 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: dir * -40 }}
            transition={{ duration: 0.35, ease: [0.2, 0.8, 0.2, 1] }}
            className="flex min-h-full flex-col justify-center"
          >
            <SlideContext.Provider value={true}>{chapter.render({ next: () => go(index + 1) })}</SlideContext.Provider>
          </motion.div>
        </AnimatePresence>
      </main>

      <footer className={cn("flex items-center justify-between gap-4 px-4 py-3 md:px-6", !chrome && "absolute inset-x-0 bottom-0 opacity-0 transition hover:opacity-100 focus-within:opacity-100")}>
        <Button variant="outline" size="sm" onClick={() => go(index - 1)} disabled={index === 0}>
          <ChevronLeft /> Anterior
        </Button>
        <div className="hidden items-center gap-1.5 sm:flex" role="tablist" aria-label="Diapositivas">
          {chapters.map((c, i) => (
            <button
              key={c.id}
              type="button"
              role="tab"
              aria-selected={i === index}
              aria-label={`${i + 1}. ${c.title}`}
              onClick={() => go(i)}
              className={cn("h-1.5 cursor-pointer rounded-full transition-all", i === index ? "w-6 bg-ink" : "w-1.5 bg-ink/25 hover:bg-ink/50")}
            />
          ))}
        </div>
        <div className="flex items-center gap-2">
          {!chrome ? (
            <Button variant="ghost" size="sm" onClick={() => setChrome(true)}>
              <Eye /> Controles
            </Button>
          ) : null}
          <Button size="sm" onClick={() => go(index + 1)} disabled={index === total - 1}>
            Siguiente <ChevronRight />
          </Button>
        </div>
      </footer>
    </div>
  );
}
