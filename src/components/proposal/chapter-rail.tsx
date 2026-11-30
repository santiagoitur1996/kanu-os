"use client";

import { Presentation } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";
import { chapters } from "./chapters";

/** Índice lateral con progreso de lectura (escritorio). */
export function ChapterRail() {
  const [active, setActive] = useState("portada");
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const els = chapters.map((c) => document.getElementById(c.id)).filter((e): e is HTMLElement => !!e);
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) if (e.isIntersecting) setActive(e.target.id);
      },
      { rootMargin: "-45% 0px -50% 0px" },
    );
    els.forEach((e) => io.observe(e));
    const onScroll = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      setProgress(max > 0 ? window.scrollY / max : 0);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      io.disconnect();
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  return (
    <>
      <div className="fixed inset-x-0 top-14 z-30 h-0.5 bg-transparent" aria-hidden>
        <div className="h-full origin-left bg-forest" style={{ transform: `scaleX(${progress})` }} />
      </div>
      <nav aria-label="Capítulos de la propuesta" className="fixed left-5 top-1/2 z-30 hidden -translate-y-1/2 xl:block">
        <ol className="space-y-1">
          {chapters.map((c, i) => {
            const on = c.id === active;
            return (
              <li key={c.id}>
                <a href={`#${c.id}`} aria-current={on ? "true" : undefined} className="group flex items-center gap-3 py-1">
                  <span className={cn("h-px transition-all", on ? "w-8 bg-forest" : "w-4 bg-forest/25 group-hover:w-6 group-hover:bg-forest/60")} />
                  <span className={cn("text-[0.7rem] font-semibold transition", on ? "text-ink" : "text-ink-soft/0 group-hover:text-ink-soft")}>
                    <span className="mr-1.5 tabular">{String(i).padStart(2, "0")}</span>
                    {c.title}
                  </span>
                </a>
              </li>
            );
          })}
        </ol>
      </nav>
      <Link
        href="/presentacion"
        className="fixed bottom-5 right-5 z-30 hidden sm:inline-flex h-11 items-center gap-2 rounded-full bg-ink px-5 text-sm font-semibold text-cream shadow-[0_14px_30px_-12px_rgba(36,51,42,0.6)] transition hover:bg-forest"
      >
        <Presentation className="size-4" aria-hidden /> Modo presentación
      </Link>
    </>
  );
}
