"use client";

import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";
import { chapters } from "./chapters";

/** Índice lateral con el capítulo activo (versión de lectura). */
export function ChapterRail() {
  const [active, setActive] = useState(chapters[0]!.id);
  const [progress, setProgress] = useState(0);
  useEffect(() => {
    const obs = new IntersectionObserver(
      (entries) => {
        for (const e of entries) if (e.isIntersecting) setActive(e.target.id);
      },
      { rootMargin: "-45% 0px -50% 0px" },
    );
    for (const c of chapters) {
      const el = document.getElementById(c.id);
      if (el) obs.observe(el);
    }
    const onScroll = () => {
      const h = document.documentElement;
      setProgress(h.scrollTop / Math.max(1, h.scrollHeight - h.clientHeight));
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      obs.disconnect();
      window.removeEventListener("scroll", onScroll);
    };
  }, []);
  return (
    <>
      <div className="fixed inset-x-0 top-11 z-30 h-px bg-transparent" aria-hidden>
        <div className="h-full bg-ink transition-[width] duration-150" style={{ width: `${progress * 100}%` }} />
      </div>
      <nav aria-label="Capítulos" className="fixed right-5 top-1/2 z-30 hidden -translate-y-1/2 xl:block">
        <ul className="flex flex-col items-end gap-2.5">
          {chapters.map((c) => (
            <li key={c.id}>
              <a href={`#${c.id}`} className="group flex items-center gap-3" aria-current={active === c.id ? "true" : undefined}>
                <span className={cn("text-[0.68rem] font-semibold opacity-0 transition group-hover:opacity-100", active === c.id && "opacity-100")}>{c.title}</span>
                <span className={cn("h-px transition-all", active === c.id ? "w-8 bg-ink" : "w-4 bg-ink/25 group-hover:bg-ink/60")} />
              </a>
            </li>
          ))}
        </ul>
      </nav>
    </>
  );
}
