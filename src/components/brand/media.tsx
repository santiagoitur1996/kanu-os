"use client";

import Image from "next/image";
import { ImageOff } from "lucide-react";
import { MEDIA } from "@/config/media";
import type { Lang, MotifKind, Tone } from "@/lib/demo/types";
import { cn } from "@/lib/utils";

const TONES: Record<Tone, { bg: string; line: string }> = {
  petrol: { bg: "#E3E8E5", line: "#23616A" },
  olive: { bg: "#E9E8DD", line: "#6E7151" },
  clay: { bg: "#EFE3DA", line: "#9C6B52" },
  navy: { bg: "#E1E4E8", line: "#172B45" },
  sand: { bg: "#ECE6DB", line: "#8A7A60" },
};

/** Dibujo lineal neutro. Indica el tipo de pieza sin imitar una obra real. */
function LineMotif({ motif, color }: { motif: MotifKind; color: string }) {
  const items = [
    [30, 34],
    [50, 30],
    [70, 36],
    [38, 54],
    [62, 56],
    [50, 74],
  ];
  return (
    <g fill="none" stroke={color} strokeWidth={0.45} opacity={0.55}>
      <rect x={18} y={16} width={64} height={72} />
      {items.map(([x, y], i) => {
        if (motif === "circles") return <circle key={i} cx={x} cy={y} r={6} />;
        if (motif === "planes") return <polygon key={i} points={`${x! + 7},${y} ${x! - 6},${y! - 4} ${x! - 3},${y} ${x! - 6},${y! + 4}`} />;
        if (motif === "books") return <path key={i} d={`M${x} ${y! - 3} q -3 -2 -7 -1 v 7 q 4 -1 7 1 q 3 -2 7 -1 v -7 q -4 -1 -7 1 z`} />;
        return i % 2 ? <path key={i} d={`M${x! - 5} ${y! + 5} v -10 a 10 10 0 0 1 10 10 z`} /> : <polygon key={i} points={`${x},${y! - 6} ${x! + 6},${y! + 5} ${x! - 6},${y! + 5}`} />;
      })}
    </g>
  );
}

export function MediaImage({
  mediaKey,
  lang = "es",
  tone = "sand",
  motif = "circles",
  className,
  sizes = "(min-width: 1024px) 33vw, 100vw",
  priority,
  compact,
}: {
  mediaKey: string;
  lang?: Lang;
  tone?: Tone;
  motif?: MotifKind;
  className?: string;
  sizes?: string;
  priority?: boolean;
  compact?: boolean;
}) {
  const entry = MEDIA[mediaKey];
  const alt = entry?.alt[lang] ?? mediaKey;
  if (entry?.src) {
    return (
      <div className={cn("relative overflow-hidden bg-sand-soft", className)}>
        <Image src={entry.src} alt={alt} fill sizes={sizes} priority={priority} className="object-cover" />
      </div>
    );
  }
  const t = TONES[tone];
  return (
    <div className={cn("relative overflow-hidden", className)} style={{ background: t.bg }} role="img" aria-label={`${lang === "es" ? "Imagen provisional" : "Placeholder image"}: ${alt}`}>
      <svg viewBox="0 0 100 104" preserveAspectRatio="xMidYMid meet" className="absolute inset-0 h-full w-full p-[12%]" aria-hidden>
        <LineMotif motif={motif} color={t.line} />
      </svg>
      {!compact ? (
        <div className="absolute inset-x-3 bottom-3 flex items-end justify-between gap-2 text-[0.6rem] uppercase tracking-[0.16em]" style={{ color: t.line }}>
          <span className="inline-flex items-center gap-1.5 bg-ivory/70 px-1.5 py-0.5 backdrop-blur-sm">
            <ImageOff className="size-3" aria-hidden />
            {lang === "es" ? "Imagen provisional" : "Placeholder"}
          </span>
          <span className="truncate opacity-70">{mediaKey}</span>
        </div>
      ) : null}
    </div>
  );
}

export function Wordmark({ className, compact }: { className?: string; compact?: boolean }) {
  return (
    <span className={cn("inline-flex items-baseline gap-2 leading-none", className)}>
      <span className="font-display text-[1.35em] italic tracking-tight">Iturbide Herrera</span>
      {!compact ? <span className="text-[0.62em] font-medium uppercase tracking-[0.32em] text-ink-soft">Studio</span> : null}
    </span>
  );
}

export function Monogram({ className }: { className?: string }) {
  return (
    <span aria-hidden className={cn("inline-flex size-8 items-center justify-center border border-charcoal font-display text-sm italic", className)}>
      IH
    </span>
  );
}
