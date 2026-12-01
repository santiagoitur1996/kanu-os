"use client";

import { motion } from "motion/react";
import { createContext, useContext } from "react";
import { cn } from "@/lib/utils";

/** En modo presentación cada capítulo ocupa la pantalla y no usa animaciones de scroll. */
export const SlideContext = createContext(false);

export function Chapter({ id, n, kicker, title, intro, children, className, tone = "ivory" }: { id: string; n: number; kicker: string; title: React.ReactNode; intro?: React.ReactNode; children?: React.ReactNode; className?: string; tone?: "ivory" | "paper" | "navy" | "sand" }) {
  const slide = useContext(SlideContext);
  const bg = { ivory: "bg-ivory", paper: "bg-paper", navy: "bg-navy text-ivory", sand: "bg-sand-soft" }[tone];
  return (
    <section id={id} aria-labelledby={`${id}-title`} className={cn("scroll-mt-12", bg, slide ? "min-h-full" : "border-t border-line", className)}>
      <div className={cn("mx-auto w-full max-w-[1320px] px-5 md:px-10", slide ? "py-12 md:py-16" : "py-20 md:py-28")}>
        <motion.div initial={slide ? false : { opacity: 0, y: 14 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "-80px" }} transition={{ duration: 0.7, ease: [0.2, 0.7, 0.2, 1] }}>
          <div className="grid gap-6 md:grid-cols-[120px_1fr]">
            <p className={cn("font-display text-5xl leading-none tabular md:text-6xl", tone === "navy" ? "text-ivory/40" : "text-sand")}>{String(n).padStart(2, "0")}</p>
            <div>
              <p className={cn("eyebrow", tone === "navy" && "text-ivory/60")}>{kicker}</p>
              <h2 id={`${id}-title`} className="mt-3 max-w-4xl font-display text-4xl leading-[1.02] md:text-6xl">
                {title}
              </h2>
              {intro ? <div className={cn("mt-6 max-w-2xl text-[1.02rem] leading-relaxed", tone === "navy" ? "text-ivory/75" : "text-ink-soft")}>{intro}</div> : null}
            </div>
          </div>
          {children ? <div className="mt-12 md:ml-[144px]">{children}</div> : null}
        </motion.div>
      </div>
    </section>
  );
}

export function Note({ children, className }: { children: React.ReactNode; className?: string }) {
  return <p className={cn("mt-8 max-w-3xl border-l border-clay pl-4 text-xs leading-relaxed text-ink-soft", className)}>{children}</p>;
}
