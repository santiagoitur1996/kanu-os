"use client";

import { motion } from "motion/react";
import { createContext, useContext } from "react";
import { cn } from "@/lib/utils";

/** Indica si las secciones se renderizan como diapositivas del modo presentación. */
export const SlideContext = createContext(false);
export const useIsSlide = () => useContext(SlideContext);

export function Section({
  id,
  index,
  eyebrow,
  title,
  lead,
  children,
  className,
}: {
  id: string;
  index: string;
  eyebrow: string;
  title: React.ReactNode;
  lead?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}) {
  const slide = useIsSlide();
  return (
    <section
      id={id}
      aria-labelledby={`${id}-title`}
      className={cn(slide ? "py-10 md:py-14" : "scroll-mt-16 border-t border-line py-20 md:py-28", className)}
    >
      <div className="mx-auto max-w-6xl px-5 md:px-8">
        <motion.header
          initial={{ opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-60px" }}
          transition={{ duration: 0.5, ease: [0.2, 0.8, 0.2, 1] }}
          className={cn("grid gap-4 md:grid-cols-12 md:gap-8", slide ? "mb-8" : "mb-12 md:mb-16")}
        >
          <div className="flex items-baseline gap-3 md:col-span-3 md:flex-col md:gap-2">
            <span className="font-display text-sm text-forest/60 tabular">{index}</span>
            <span className="eyebrow">{eyebrow}</span>
          </div>
          <div className="md:col-span-9">
            <h2 id={`${id}-title`} className="font-display text-[2.2rem] leading-[1.04] text-ink text-balance md:text-[3.3rem]">
              {title}
            </h2>
            {lead ? <div className="mt-5 max-w-2xl text-[1.05rem] leading-relaxed text-ink-soft text-pretty">{lead}</div> : null}
          </div>
        </motion.header>
        {children}
      </div>
    </section>
  );
}
