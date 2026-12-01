"use client";

import { useId, useMemo } from "react";
import { frameById, paletteById, sizeById } from "@/lib/demo/art";
import type { Composition, DesignConfig, MotifKind } from "@/lib/demo/types";
import { cn, rng } from "@/lib/utils";

/** Mezcla un color hex con blanco (amt > 0) o negro (amt < 0). */
export function shade(hex: string, amt: number) {
  const n = parseInt(hex.replace("#", ""), 16);
  const ch = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((c) => Math.round(amt >= 0 ? c + (255 - c) * amt : c * (1 + amt)));
  return `#${ch.map((c) => c.toString(16).padStart(2, "0")).join("")}`;
}

interface El {
  x: number;
  y: number;
  r: number;
  rot: number;
  c: number;
  v: number;
}

function layout(comp: Composition, count: number, W: number, H: number, seed: number): El[] {
  const rand = rng(seed * 9973 + count * 31 + W);
  const els: El[] = [];
  const cx = W / 2;
  const cy = H / 2;
  const minSide = Math.min(W, H);
  if (comp === "radial") {
    const centre = count % 2 === 1 || count < 5;
    // Reparto en anillos: capacidad proporcional al radio.
    const rings: number[] = [];
    let left = count - (centre ? 1 : 0);
    for (let ring = 1; left > 0; ring++) {
      const n = Math.min(ring * 6 + (centre ? 0 : 2), left);
      rings.push(n);
      left -= n;
    }
    // Si el último anillo queda casi vacío, se redistribuye.
    if (rings.length > 1 && rings[rings.length - 1]! < 3) {
      const extra = rings.pop()!;
      rings[rings.length - 1]! += extra;
    }
    const total = rings.length;
    const step = (minSide * 0.4) / (total + (centre ? 0.35 : 0));
    if (centre) els.push({ x: cx, y: cy, r: Math.min(step * 0.5, minSide * 0.09), rot: rand() * 360, c: 0, v: 0 });
    rings.forEach((n, idx) => {
      const ring = idx + 1;
      const rad = step * (ring + (centre ? 0.35 : 0));
      const arc = (2 * Math.PI * rad) / n;
      const r = Math.min(step * 0.42, arc * 0.4) * (1 - idx * 0.06);
      const offset = (idx % 2) * (Math.PI / n) - Math.PI / 2;
      for (let i = 0; i < n; i++) {
        const a = offset + (i / n) * Math.PI * 2;
        els.push({ x: cx + Math.cos(a) * rad * Math.max(1, (W / minSide) * 0.9), y: cy + Math.sin(a) * rad * Math.max(1, (H / minSide) * 0.9), r, rot: (a * 180) / Math.PI + 90 + (rand() - 0.5) * 10, c: ring, v: i });
      }
    });
  } else if (comp === "cascade") {
    for (let i = 0; i < count; i++) {
      const t = count === 1 ? 0.5 : i / (count - 1);
      const x = W * (0.12 + t * 0.76) + (rand() - 0.5) * W * 0.12;
      const y = H * (0.82 - t * 0.66) + Math.sin(t * Math.PI * 2.2) * H * 0.07 + (rand() - 0.5) * H * 0.08;
      const r = minSide * (0.035 + t * 0.045);
      els.push({ x, y, r, rot: -32 + (rand() - 0.5) * 18, c: i, v: i });
    }
  } else if (comp === "grid") {
    const cols = Math.max(1, Math.round(Math.sqrt((count * W) / H)));
    const rows = Math.ceil(count / cols);
    const cellW = (W * 0.8) / cols;
    const cellH = (H * 0.8) / rows;
    const r = Math.min(cellW, cellH) * 0.34;
    for (let i = 0; i < count; i++) {
      const row = Math.floor(i / cols);
      const inRow = Math.min(cols, count - row * cols);
      const col = i % cols;
      const x = W / 2 + (col - (inRow - 1) / 2) * cellW;
      const y = H * 0.1 + cellH * (row + 0.5);
      els.push({ x, y, r, rot: (rand() - 0.5) * 16, c: row + col, v: i });
    }
  } else {
    const minD = minSide * (0.42 / Math.sqrt(count + 2));
    let guard = 0;
    while (els.length < count && guard < 4000) {
      guard++;
      const x = W * (0.1 + rand() * 0.8);
      const y = H * (0.1 + rand() * 0.8);
      if (els.some((e) => Math.hypot(e.x - x, e.y - y) < minD * 2.1)) continue;
      const r = minD * (0.55 + rand() * 0.45);
      els.push({ x, y, r, rot: rand() * 360, c: Math.floor(rand() * 5), v: els.length });
    }
  }
  return els;
}

function Motif({ kind, e, colors, filter }: { kind: MotifKind; e: El; colors: string[]; filter: string }) {
  const col = colors[(e.c + e.v) % colors.length]!;
  const light = shade(col, 0.28);
  const dark = shade(col, -0.18);
  const { r } = e;
  const t = `translate(${e.x.toFixed(1)} ${e.y.toFixed(1)}) rotate(${e.rot.toFixed(1)})`;
  if (kind === "circles") {
    return (
      <g transform={t} filter={filter}>
        <circle r={r} fill={col} />
        <path d={`M ${-r} 0 A ${r} ${r} 0 0 0 ${r} 0 Z`} fill={dark} opacity={0.55} />
        <line x1={-r} y1={0} x2={r} y2={0} stroke={light} strokeWidth={r * 0.04} opacity={0.8} />
      </g>
    );
  }
  if (kind === "planes") {
    const p = (x: number, y: number) => `${(x * r).toFixed(1)},${(y * r).toFixed(1)}`;
    return (
      <g transform={t} filter={filter}>
        <polygon points={`${p(1.2, 0)} ${p(-1, -0.62)} ${p(-0.55, 0)}`} fill={light} />
        <polygon points={`${p(1.2, 0)} ${p(-0.55, 0)} ${p(-1, 0.62)}`} fill={col} />
        <polygon points={`${p(1.2, 0)} ${p(-0.55, 0)} ${p(-0.75, 0.16)}`} fill={dark} opacity={0.7} />
      </g>
    );
  }
  if (kind === "books") {
    const page = shade(colors[colors.length - 1] === "#FBFAF7" ? "#F4EFE6" : "#F6F2EA", 0);
    return (
      <g transform={t} filter={filter}>
        <path d={`M0 ${-0.42 * r} Q ${-0.55 * r} ${-0.72 * r} ${-1.08 * r} ${-0.5 * r} L ${-1.08 * r} ${0.56 * r} Q ${-0.55 * r} ${0.36 * r} 0 ${0.64 * r} Q ${0.55 * r} ${0.36 * r} ${1.08 * r} ${0.56 * r} L ${1.08 * r} ${-0.5 * r} Q ${0.55 * r} ${-0.72 * r} 0 ${-0.42 * r} Z`} fill={col} />
        <path d={`M0 ${-0.34 * r} Q ${-0.5 * r} ${-0.62 * r} ${-0.98 * r} ${-0.42 * r} L ${-0.98 * r} ${0.46 * r} Q ${-0.5 * r} ${0.28 * r} 0 ${0.52 * r} Z`} fill={page} />
        <path d={`M0 ${-0.34 * r} Q ${0.5 * r} ${-0.62 * r} ${0.98 * r} ${-0.42 * r} L ${0.98 * r} ${0.46 * r} Q ${0.5 * r} ${0.28 * r} 0 ${0.52 * r} Z`} fill={shade(page, -0.05)} />
        {[-0.15, 0.05, 0.25].map((y) => (
          <g key={y} stroke={dark} strokeWidth={r * 0.025} opacity={0.35}>
            <line x1={-0.8 * r} y1={y * r} x2={-0.2 * r} y2={(y + 0.06) * r} />
            <line x1={0.2 * r} y1={(y + 0.06) * r} x2={0.8 * r} y2={y * r} />
          </g>
        ))}
      </g>
    );
  }
  const shapes = [
    <path key="q" d={`M ${-r} ${r} L ${-r} ${-r} A ${2 * r} ${2 * r} 0 0 1 ${r} ${r} Z`} fill={col} />,
    <polygon key="t" points={`0,${-r * 1.05} ${r},${r * 0.8} ${-r},${r * 0.8}`} fill={col} />,
    <path key="a" d={`M ${-r * 0.8} ${r} L ${-r * 0.8} 0 A ${r * 0.8} ${r * 0.8} 0 0 1 ${r * 0.8} 0 L ${r * 0.8} ${r} Z`} fill={col} />,
    <path key="h" d={`M ${-r} 0 A ${r} ${r} 0 0 1 ${r} 0 Z`} fill={col} />,
  ];
  return (
    <g transform={`translate(${e.x.toFixed(1)} ${e.y.toFixed(1)}) rotate(${(Math.round(e.rot / 90) * 90).toFixed(0)})`} filter={filter}>
      {shapes[e.v % 4]}
      <line x1={-r * 0.8} y1={r * 0.98} x2={r * 0.8} y2={r * 0.98} stroke={dark} strokeWidth={r * 0.05} opacity={0.4} />
    </g>
  );
}

export function Artwork({ design, className, title }: { design: DesignConfig; className?: string; title?: string }) {
  const uid = useId().replace(/:/g, "");
  const size = sizeById(design.size);
  const palette = paletteById(design.palette);
  const frame = frameById(design.frame);
  const framed = design.frame !== "none";
  const unit = 10;
  const fw = framed ? 2.4 * unit : 0;
  const mat = 3.2 * unit;
  const W = size.w * unit;
  const H = size.h * unit;
  const hasText = !!(design.personalName.trim() || design.dedication.trim());
  const textBand = hasText ? Math.min(H * 0.17, 9 * unit) : 0;
  const innerW = W - 2 * fw - 2 * mat;
  const innerH = H - 2 * fw - 2 * mat - textBand;

  const els = useMemo(() => layout(design.composition, design.count, innerW, innerH, design.seed), [design.composition, design.count, innerW, innerH, design.seed]);
  const washes = useMemo(() => {
    const rand = rng(design.seed * 7 + 3);
    return Array.from({ length: 5 }, (_, i) => ({
      cx: innerW * (0.15 + rand() * 0.7),
      cy: innerH * (0.15 + rand() * 0.7),
      rx: innerW * (0.25 + rand() * 0.3),
      ry: innerH * (0.18 + rand() * 0.25),
      c: palette.wash[i % palette.wash.length]!,
    }));
  }, [design.seed, innerW, innerH, palette.wash]);

  const nameSize = Math.min(textBand * 0.45, innerW / Math.max(6, design.personalName.length * 0.55));

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className={cn("block h-auto w-full", className)} role="img" aria-label={title ?? "Representación conceptual de la obra"}>
      <defs>
        <filter id={`lift-${uid}`} x="-30%" y="-30%" width="160%" height="160%">
          <feDropShadow dx={unit * 0.25} dy={unit * 0.4} stdDeviation={unit * 0.35} floodColor="#292824" floodOpacity="0.28" />
        </filter>
        <filter id={`wash-${uid}`} x="-20%" y="-20%" width="140%" height="140%">
          <feTurbulence type="fractalNoise" baseFrequency="0.012" numOctaves="3" seed={design.seed} />
          <feDisplacementMap in="SourceGraphic" scale={unit * 6} />
          <feGaussianBlur stdDeviation={unit * 1.4} />
        </filter>
        <filter id={`grain-${uid}`}>
          <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="4" />
          <feColorMatrix values="0 0 0 0 0.16  0 0 0 0 0.15  0 0 0 0 0.14  0 0 0 0.05 0" />
        </filter>
        <clipPath id={`clip-${uid}`}>
          <rect width={innerW} height={innerH} />
        </clipPath>
      </defs>

      {framed ? (
        <>
          <rect width={W} height={H} fill={frame.color} />
          <rect x={fw * 0.12} y={fw * 0.12} width={W - fw * 0.24} height={H - fw * 0.24} fill="none" stroke={shade(frame.color === "transparent" ? "#cccccc" : frame.color, 0.18)} strokeWidth={unit * 0.15} />
          <rect x={fw - unit * 0.4} y={fw - unit * 0.4} width={W - 2 * fw + unit * 0.8} height={H - 2 * fw + unit * 0.8} fill={frame.inner} />
        </>
      ) : null}
      <rect x={fw} y={fw} width={W - 2 * fw} height={H - 2 * fw} fill={palette.ground} />
      {framed ? <rect x={fw} y={fw} width={W - 2 * fw} height={unit * 0.9} fill="#292824" opacity={0.06} /> : null}

      <g transform={`translate(${fw + mat} ${fw + mat})`}>
        <g clipPath={`url(#clip-${uid})`}>
          {design.watercolorWash ? (
            <g filter={`url(#wash-${uid})`} opacity={0.75}>
              {washes.map((w, i) => (
                <ellipse key={i} cx={w.cx} cy={w.cy} rx={w.rx} ry={w.ry} fill={w.c} opacity={0.7} />
              ))}
            </g>
          ) : null}
        </g>
        {els.map((e, i) => (
          <Motif key={i} kind={design.motif} e={e} colors={palette.colors} filter={`url(#lift-${uid})`} />
        ))}
        {hasText ? (
          <g transform={`translate(${innerW / 2} ${innerH + textBand * 0.15})`} textAnchor="middle" fill="#292824">
            {design.personalName.trim() ? (
              <text y={textBand * 0.42} fontSize={nameSize} fontStyle="italic" style={{ fontFamily: "var(--font-display)" }}>
                {design.personalName.trim().slice(0, 40)}
              </text>
            ) : null}
            {design.dedication.trim() ? (
              <text y={textBand * (design.personalName.trim() ? 0.78 : 0.5)} fontSize={Math.min(unit * 1.5, textBand * 0.18)} letterSpacing={unit * 0.35} style={{ fontFamily: "var(--font-sans)", textTransform: "uppercase" }} fill="#6a675e">
                {design.dedication.trim().slice(0, 60).toUpperCase()}
              </text>
            ) : null}
          </g>
        ) : null}
      </g>
      <rect x={fw} y={fw} width={W - 2 * fw} height={H - 2 * fw} filter={`url(#grain-${uid})`} opacity={0.6} />
    </svg>
  );
}

/** Pieza "colgada" sobre un muro con sombra suave, para la vista de galería. */
export function WallPreview({ design, wall = "#ECE7DE", className }: { design: DesignConfig; wall?: string; className?: string }) {
  const size = sizeById(design.size);
  const scale = 0.42 + (size.w / 70) * 0.5;
  return (
    <div className={cn("relative flex items-center justify-center overflow-hidden", className)} style={{ background: wall }}>
      <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 h-[14%] bg-gradient-to-t from-charcoal/[0.06] to-transparent" />
      <div className="transition-[width] duration-500 ease-out" style={{ width: `${scale * 100}%`, maxWidth: `${(size.w / size.h) * 78}%`, filter: "drop-shadow(0 18px 22px rgba(41,40,36,0.22)) drop-shadow(0 3px 4px rgba(41,40,36,0.15))" }}>
        <Artwork design={design} />
      </div>
    </div>
  );
}
