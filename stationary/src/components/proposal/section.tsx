"use client";

import { motion } from "motion/react";
import { createContext, useContext } from "react";
import { cn } from "@/lib/utils";

/** true cuando el capítulo se muestra dentro del modo presentación. */
export const SlideContext = createContext(false);
export const useSlide = () => useContext(SlideContext);

export function Chapter({
  id,
  number,
  eyebrow,
  title,
  intro,
  children,
  className,
  tone = "ivory",
  wide,
}: {
  id: string;
  number: number;
  eyebrow: string;
  title: React.ReactNode;
  intro?: React.ReactNode;
  children?: React.ReactNode;
  className?: string;
  tone?: "ivory" | "paper" | "sand" | "dark";
  wide?: boolean;
}) {
  const slide = useSlide();
  const bg = { ivory: "bg-ivory", paper: "bg-paper", sand: "bg-sand-soft", dark: "bg-charcoal text-ivory" }[tone];
  return (
    <section id={id} aria-labelledby={`${id}-title`} className={cn("scroll-mt-12", bg, slide ? "min-h-full py-10 md:py-14" : "py-20 md:py-32", className)}>
      <div className={cn("mx-auto px-5 md:px-10", wide ? "max-w-[1400px]" : "max-w-[1200px]")}>
        <motion.header
          initial={slide ? false : { opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.6, ease: [0.2, 0.8, 0.2, 1] }}
          className="grid gap-6 md:grid-cols-12"
        >
          <div className="md:col-span-3">
            <p className={cn("eyebrow flex items-center gap-3", tone === "dark" && "text-ivory/55")}>
              <span className="tabular">{String(number).padStart(2, "0")}</span>
              <span className={cn("h-px w-8", tone === "dark" ? "bg-ivory/30" : "bg-ink/25")} aria-hidden />
              {eyebrow}
            </p>
          </div>
          <div className="md:col-span-9">
            <h2 id={`${id}-title`} className={cn("font-display text-balance leading-[1.02]", slide ? "text-4xl md:text-6xl" : "text-[2.6rem] md:text-7xl")}>
              {title}
            </h2>
            {intro ? <div className={cn("mt-6 max-w-2xl text-pretty text-[1.02rem] leading-relaxed", tone === "dark" ? "text-ivory/70" : "text-ink-soft")}>{intro}</div> : null}
          </div>
        </motion.header>
        {children ? <div className={slide ? "mt-10" : "mt-14 md:mt-20"}>{children}</div> : null}
      </div>
    </section>
  );
}

export function Reveal({ children, delay = 0, className }: { children: React.ReactNode; delay?: number; className?: string }) {
  const slide = useSlide();
  return (
    <motion.div
      initial={slide ? { opacity: 0, y: 10 } : { opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.55, delay, ease: [0.2, 0.8, 0.2, 1] }}
      className={className}
    >
      {children}
    </motion.div>
  );
}
