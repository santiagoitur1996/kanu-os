"use client";

import Image from "next/image";
import { useId } from "react";
import { resolveMedia, type Scene, type Tone } from "@/config/media";
import { cn } from "@/lib/utils";

/** [fondo, medio, sombra, luz] */
const TONES: Record<Tone, [string, string, string, string]> = {
  linen: ["#ECE5D9", "#D3C5B1", "#857764", "#FBF8F2"],
  stone: ["#DAD5CC", "#B2AA9E", "#57534C", "#F2EFE9"],
  sand: ["#E5D7C3", "#CBB596", "#836D52", "#F8F0E4"],
  olive: ["#CBCCBE", "#8F917F", "#45473C", "#ECECE2"],
  dusk: ["#E2CDBD", "#B79784", "#5A463C", "#F7E7D9"],
  charcoal: ["#4C4A45", "#35342F", "#1B1B19", "#9A9488"],
};

function SceneShapes({ scene, c }: { scene: Scene; c: [string, string, string, string] }) {
  const [, mid, shadow, light] = c;
  switch (scene) {
    case "portrait":
      return (
        <>
          <path d="M40 520 C52 410 112 362 172 352 L176 300 C160 290 150 262 150 224 C150 172 172 146 200 146 C228 146 250 172 250 224 C250 262 240 290 224 300 L228 352 C288 362 348 410 360 520Z" fill={shadow} />
          <path d="M150 214 C150 160 180 138 204 140 C236 142 254 170 252 214 C240 182 222 168 200 168 C178 168 160 184 150 214Z" fill={shadow} opacity=".6" />
          <ellipse cx="172" cy="226" rx="12" ry="34" fill={light} opacity=".16" />
          <ellipse cx="320" cy="140" rx="70" ry="90" fill={mid} opacity=".25" />
        </>
      );
    case "window":
      return (
        <>
          <rect x="230" y="40" width="130" height="250" fill={light} opacity=".95" />
          <path d="M295 40v250M230 165h130" stroke={mid} strokeWidth="6" />
          <polygon points="230,290 360,290 230,500 60,500" fill={light} opacity=".28" />
          <ellipse cx="140" cy="250" rx="30" ry="38" fill={shadow} />
          <path d="M70 500 C78 380 110 310 140 300 C175 310 205 380 212 500Z" fill={shadow} />
          <rect x="0" y="430" width="400" height="70" fill={mid} opacity=".45" />
        </>
      );
    case "couple":
      return (
        <>
          <path d="M40 520 C50 400 110 350 165 345 C215 350 245 380 260 420 C275 380 300 350 330 352 C370 360 395 420 400 520Z" fill={shadow} />
          <ellipse cx="165" cy="250" rx="44" ry="55" fill={shadow} />
          <ellipse cx="262" cy="268" rx="40" ry="50" fill={shadow} opacity=".92" />
          <ellipse cx="148" cy="245" rx="14" ry="36" fill={light} opacity=".16" />
        </>
      );
    case "family":
      return (
        <>
          <rect x="0" y="380" width="400" height="120" fill={mid} opacity=".55" />
          <ellipse cx="120" cy="230" rx="34" ry="42" fill={shadow} />
          <path d="M60 500 C66 360 90 300 120 290 C150 300 175 360 180 500Z" fill={shadow} />
          <ellipse cx="280" cy="220" rx="36" ry="44" fill={shadow} />
          <path d="M215 500 C222 350 250 290 280 282 C312 290 338 350 345 500Z" fill={shadow} />
          <ellipse cx="200" cy="330" rx="24" ry="29" fill={shadow} opacity=".9" />
          <path d="M165 500 C170 420 185 370 200 365 C217 370 232 420 236 500Z" fill={shadow} opacity=".9" />
        </>
      );
    case "maternity":
      return (
        <>
          <ellipse cx="205" cy="150" rx="40" ry="50" fill={shadow} />
          <path d="M175 195 C150 240 160 300 170 330 C180 360 165 420 170 520 L290 520 C290 450 300 400 292 360 C320 330 320 280 280 250 C262 230 240 210 230 195Z" fill={shadow} />
          <ellipse cx="300" cy="320" rx="20" ry="46" fill={light} opacity=".14" />
        </>
      );
    case "brand":
      return (
        <>
          <rect x="0" y="360" width="400" height="140" fill={mid} opacity=".5" />
          <rect x="250" y="300" width="120" height="14" fill={shadow} opacity=".75" />
          <rect x="265" y="314" width="8" height="186" fill={shadow} opacity=".7" />
          <rect x="350" y="314" width="8" height="186" fill={shadow} opacity=".7" />
          <ellipse cx="320" cy="260" rx="18" ry="40" fill={mid} />
          <ellipse cx="160" cy="190" rx="40" ry="50" fill={shadow} />
          <path d="M80 520 C88 370 120 270 160 262 C205 270 236 370 242 520Z" fill={shadow} />
        </>
      );
    case "wedding":
      return (
        <>
          <path d="M80 500 V220 a120 120 0 0 1 240 0 V500" fill="none" stroke={light} strokeWidth="18" opacity=".8" />
          <ellipse cx="175" cy="260" rx="30" ry="37" fill={shadow} />
          <path d="M130 500 C135 380 150 310 175 300 C200 310 212 380 216 500Z" fill={shadow} />
          <ellipse cx="236" cy="268" rx="28" ry="35" fill={shadow} opacity=".9" />
          <path d="M196 500 C202 390 215 320 236 308 C262 320 290 400 310 500Z" fill={light} opacity=".85" />
        </>
      );
    case "still":
      return (
        <>
          <rect x="0" y="340" width="400" height="160" fill={mid} opacity=".6" />
          <path d="M120 340 C95 300 100 240 130 220 L130 180 L150 180 L150 220 C180 240 185 300 160 340Z" fill={shadow} />
          <path d="M140 180 C130 120 160 80 190 60" stroke={shadow} strokeWidth="4" fill="none" />
          <ellipse cx="192" cy="58" rx="18" ry="9" fill={shadow} transform="rotate(-30 192 58)" />
          <rect x="215" y="250" width="44" height="90" rx="6" fill={light} opacity=".9" />
          <ellipse cx="300" cy="320" rx="38" ry="22" fill={shadow} opacity=".75" />
          <polygon points="160,340 400,340 400,420 230,420" fill={shadow} opacity=".12" />
        </>
      );
    case "landscape":
      return (
        <>
          <circle cx="280" cy="170" r="40" fill={light} opacity=".9" />
          <path d="M0 320 C90 280 160 300 230 270 C300 245 350 270 400 255 V500 H0Z" fill={mid} />
          <path d="M0 380 C100 350 200 380 290 350 C340 335 370 345 400 340 V500 H0Z" fill={shadow} opacity=".8" />
          <ellipse cx="120" cy="380" rx="6" ry="16" fill={shadow} />
        </>
      );
    case "hands":
      return (
        <>
          <path d="M40 360 C120 320 200 300 260 300 C300 300 330 312 360 330 C330 345 300 350 270 348 C220 345 150 370 60 420Z" fill={shadow} />
          <path d="M360 200 C290 240 230 262 180 280 C150 292 140 312 152 324 C175 332 210 320 250 300 C300 280 340 270 400 268Z" fill={mid} />
          <ellipse cx="210" cy="305" rx="40" ry="10" fill={light} opacity=".25" />
        </>
      );
  }
}

export function PhotoPlaceholder({ scene, tone, alt, label }: { scene: Scene; tone: Tone; alt: string; label?: string | false }) {
  const uid = useId().replace(/:/g, "");
  const c = TONES[tone];
  const dark = tone === "charcoal";
  return (
    <>
      <svg viewBox="0 0 400 500" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 size-full" role="img" aria-label={`Placeholder: ${alt}`}>
        <defs>
          <linearGradient id={`bg${uid}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor={c[3]} />
            <stop offset=".55" stopColor={c[0]} />
            <stop offset="1" stopColor={c[1]} />
          </linearGradient>
          <radialGradient id={`vg${uid}`} cx=".45" cy=".4" r=".8">
            <stop offset=".55" stopColor="#000" stopOpacity="0" />
            <stop offset="1" stopColor="#000" stopOpacity={dark ? 0.35 : 0.16} />
          </radialGradient>
          <filter id={`soft${uid}`} x="-10%" y="-10%" width="120%" height="120%">
            <feGaussianBlur stdDeviation="5" />
          </filter>
          <filter id={`grain${uid}`}>
            <feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" stitchTiles="stitch" />
            <feColorMatrix values="0 0 0 0 0.5  0 0 0 0 0.5  0 0 0 0 0.5  0 0 0 .55 0" />
          </filter>
        </defs>
        <rect width="400" height="500" fill={`url(#bg${uid})`} />
        <g filter={`url(#soft${uid})`}>
          <SceneShapes scene={scene} c={c} />
        </g>
        <rect width="400" height="500" fill={`url(#vg${uid})`} />
        <rect width="400" height="500" filter={`url(#grain${uid})`} opacity=".22" style={{ mixBlendMode: "overlay" }} />
      </svg>
      {label !== false ? (
        <span
          className={cn(
            "pointer-events-none absolute left-2.5 top-2.5 rounded-[2px] px-1.5 py-0.5 text-[0.56rem] font-semibold uppercase tracking-[0.16em] backdrop-blur-sm",
            dark ? "bg-black/25 text-white/75" : "bg-white/45 text-ink/60",
          )}
        >
          {label ?? "Placeholder"}
        </span>
      ) : null}
    </>
  );
}

/**
 * Imagen del sistema. Si la entrada de `config/media.ts` tiene `src`, muestra la
 * fotografía real; si no, un placeholder identificado.
 */
export function Photo({
  id,
  className,
  sizes = "(max-width: 768px) 100vw, 50vw",
  priority,
  label,
  ratio,
  children,
}: {
  id: string;
  className?: string;
  sizes?: string;
  priority?: boolean;
  label?: string | false;
  /** Fuerza una proporción; por defecto usa la de la imagen. Usa `false` para llenar el contenedor. */
  ratio?: number | false;
  children?: React.ReactNode;
}) {
  const m = resolveMedia(id);
  const r = ratio === undefined ? m.ratio : ratio;
  return (
    <div className={cn("relative overflow-hidden bg-sand", className)} style={r ? { aspectRatio: String(r) } : undefined}>
      {m.src ? (
        <Image src={m.src} alt={m.alt} fill className="object-cover" sizes={sizes} priority={priority} />
      ) : (
        <PhotoPlaceholder scene={m.scene} tone={m.tone} alt={m.alt} label={label} />
      )}
      {children}
    </div>
  );
}
