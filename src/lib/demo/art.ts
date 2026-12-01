/**
 * Configuración artística y reglas de precio del Bespoke Designer.
 * Todos los precios de obra personalizada son HIPOTÉTICOS y deben validarse con la artista.
 */
import type { BomLine, Composition, DesignConfig, DesignSize, FrameId, L10n, MotifKind, PaletteId, Spec } from "./types";

export interface Palette {
  id: PaletteId;
  name: L10n;
  ground: string;
  wash: string[];
  colors: string[];
}

export const PALETTES: Palette[] = [
  { id: "ivory-petrol", name: { en: "Ivory & Petrol", es: "Marfil y petróleo" }, ground: "#F7F5F0", wash: ["#CFE0DF", "#E8E2D6"], colors: ["#23616A", "#5F8E92", "#D9CDBB", "#172B45", "#FBFAF7"] },
  { id: "olive-grove", name: { en: "Olive Grove", es: "Olivar" }, ground: "#F4F1E8", wash: ["#DCDDC6", "#EFE6D3"], colors: ["#93966E", "#6E7151", "#C7C3A1", "#D9CDBB", "#292824"] },
  { id: "clay-garden", name: { en: "Clay Garden", es: "Jardín de barro" }, ground: "#F8F2EC", wash: ["#F0D9CB", "#EADFCF"], colors: ["#D2A38A", "#B9795C", "#E9CDB9", "#93966E", "#F7F5F0"] },
  { id: "navy-night", name: { en: "Navy Night", es: "Noche azul" }, ground: "#EEF0F1", wash: ["#C9D2DC", "#DCE3E4"], colors: ["#172B45", "#2F4A6B", "#23616A", "#D9CDBB", "#D2A38A"] },
  { id: "sand-dune", name: { en: "Sand Dune", es: "Duna" }, ground: "#F7F5F0", wash: ["#EDE3D3", "#E3D8C5"], colors: ["#D9CDBB", "#BFAE93", "#A08C6E", "#F7F5F0", "#292824"] },
  { id: "wildlings", name: { en: "Wildlings", es: "Wildlings" }, ground: "#FAF6EF", wash: ["#F3DCCF", "#DCE6D7", "#D6E3E6"], colors: ["#E6B8A2", "#A9BD9B", "#9FC1C7", "#F1D7A6", "#7C8FA6"] },
];

export const paletteById = (id: PaletteId) => PALETTES.find((p) => p.id === id) ?? PALETTES[0]!;

export interface FrameOption {
  id: FrameId;
  name: L10n;
  color: string;
  inner: string;
  priceUSD: Record<DesignSize, number>;
}

export const FRAMES: FrameOption[] = [
  { id: "oak", name: { en: "Natural oak", es: "Roble natural" }, color: "#C8A97E", inner: "#A98C60", priceUSD: { S: 28, M: 38, L: 52, XL: 74 } },
  { id: "walnut", name: { en: "Walnut", es: "Nogal" }, color: "#5E4330", inner: "#4A3424", priceUSD: { S: 34, M: 46, L: 62, XL: 88 } },
  { id: "black", name: { en: "Matte black", es: "Negro mate" }, color: "#2B2A27", inner: "#151513", priceUSD: { S: 28, M: 38, L: 52, XL: 74 } },
  { id: "white", name: { en: "Gallery white", es: "Blanco galería" }, color: "#F2F0EA", inner: "#D6D1C6", priceUSD: { S: 28, M: 38, L: 52, XL: 74 } },
  { id: "none", name: { en: "Unframed", es: "Sin marco" }, color: "transparent", inner: "transparent", priceUSD: { S: 0, M: 0, L: 0, XL: 0 } },
];

export const frameById = (id: FrameId) => FRAMES.find((f) => f.id === id) ?? FRAMES[0]!;

export interface SizeOption {
  id: DesignSize;
  w: number;
  h: number;
  baseUSD: number;
  includedElements: number;
  minElements: number;
  maxElements: number;
  baseHours: number;
}

export const SIZES: SizeOption[] = [
  { id: "S", w: 30, h: 30, baseUSD: 95, includedElements: 6, minElements: 3, maxElements: 12, baseHours: 3 },
  { id: "M", w: 40, h: 40, baseUSD: 140, includedElements: 9, minElements: 3, maxElements: 20, baseHours: 4.5 },
  { id: "L", w: 50, h: 60, baseUSD: 195, includedElements: 12, minElements: 5, maxElements: 28, baseHours: 6 },
  { id: "XL", w: 70, h: 90, baseUSD: 290, includedElements: 16, minElements: 7, maxElements: 36, baseHours: 8.5 },
];

export const sizeById = (id: DesignSize) => SIZES.find((s) => s.id === id) ?? SIZES[1]!;

export const COMPOSITIONS: { id: Composition; name: L10n; hint: L10n }[] = [
  { id: "radial", name: { en: "Radial bloom", es: "Floración radial" }, hint: { en: "Concentric rings around a quiet centre", es: "Anillos concéntricos alrededor de un centro" } },
  { id: "cascade", name: { en: "Cascade", es: "Cascada" }, hint: { en: "A diagonal flight across the piece", es: "Un vuelo diagonal sobre la obra" } },
  { id: "grid", name: { en: "Gallery grid", es: "Retícula" }, hint: { en: "Ordered rows with gentle rotation", es: "Filas ordenadas con ligera rotación" } },
  { id: "constellation", name: { en: "Constellation", es: "Constelación" }, hint: { en: "Organic, scattered placement", es: "Disposición orgánica y dispersa" } },
];

export const MOTIFS: { id: MotifKind; name: L10n; surchargeUSD: number; hoursPer: number }[] = [
  { id: "circles", name: { en: "Circles", es: "Círculos" }, surchargeUSD: 0, hoursPer: 0.3 },
  { id: "planes", name: { en: "Paper planes", es: "Aviones de papel" }, surchargeUSD: 0, hoursPer: 0.35 },
  { id: "books", name: { en: "Books", es: "Libros" }, surchargeUSD: 15, hoursPer: 0.45 },
  { id: "abstract", name: { en: "Abstract forms", es: "Formas abstractas" }, surchargeUSD: 10, hoursPer: 0.4 },
];

export const PER_EXTRA_ELEMENT_USD = 6;
export const LETTERING_USD = 12;
export const WASH_USD = 18;

export interface DesignQuote {
  lines: { label: L10n; usd: number }[];
  totalUSD: number;
  hours: number;
  leadDays: number;
}

export function quoteDesign(d: DesignConfig): DesignQuote {
  const size = sizeById(d.size);
  const motif = MOTIFS.find((m) => m.id === d.motif) ?? MOTIFS[0]!;
  const extra = Math.max(0, d.count - size.includedElements);
  const lines: DesignQuote["lines"] = [{ label: { en: `Original piece · ${size.w}×${size.h} cm`, es: `Obra original · ${size.w}×${size.h} cm` }, usd: size.baseUSD }];
  if (extra > 0) lines.push({ label: { en: `${extra} additional elements`, es: `${extra} elementos adicionales` }, usd: extra * PER_EXTRA_ELEMENT_USD });
  if (motif.surchargeUSD) lines.push({ label: { en: `${motif.name.en} · detailed folds`, es: `${motif.name.es} · pliegues detallados` }, usd: motif.surchargeUSD });
  if (d.watercolorWash) lines.push({ label: { en: "Hand-painted watercolour ground", es: "Fondo pintado en acuarela" }, usd: WASH_USD });
  const frame = frameById(d.frame);
  if (frame.priceUSD[d.size]) lines.push({ label: { en: `Frame · ${frame.name.en}`, es: `Marco · ${frame.name.es}` }, usd: frame.priceUSD[d.size] });
  const lettering = (d.personalName.trim() ? 1 : 0) + (d.dedication.trim() ? 1 : 0);
  if (lettering) lines.push({ label: { en: "Hand lettering", es: "Caligrafía a mano" }, usd: lettering * LETTERING_USD });
  const hours = Math.round((size.baseHours + d.count * motif.hoursPer + (d.watercolorWash ? 1.5 : 0) + lettering * 0.5) * 10) / 10;
  return { lines, totalUSD: lines.reduce((s, l) => s + l.usd, 0), hours, leadDays: 12 + Math.ceil(hours / 2) };
}

/** Materiales por obra personalizada (lista de materiales calculada a partir de la configuración). */
export function designBom(d: DesignConfig): BomLine[] {
  const big = d.size === "L" || d.size === "XL";
  const bom: BomLine[] = [
    { materialId: "m-paper-300", qty: Math.ceil(d.count / 5) + 1 },
    { materialId: big ? "m-cotton-56" : "m-cotton-38", qty: 1 },
    { materialId: "m-foam", qty: Math.ceil(d.count / 10) },
    { materialId: big ? "m-box-l" : "m-box-m", qty: 1 },
    { materialId: "m-tissue", qty: 2 },
  ];
  if (d.watercolorWash) bom.push({ materialId: "m-wc-set", qty: big ? 2 : 1 });
  if (d.frame !== "none") bom.push({ materialId: `m-frame-${d.frame}-${big ? "l" : "m"}`, qty: 1 });
  return bom;
}

export function designSpecs(d: DesignConfig, lang: "en" | "es" = "es"): Spec[] {
  const size = sizeById(d.size);
  const es = lang === "es";
  return [
    { label: es ? "Composición" : "Composition", value: COMPOSITIONS.find((c) => c.id === d.composition)!.name[lang] },
    { label: es ? "Motivo" : "Motif", value: MOTIFS.find((m) => m.id === d.motif)!.name[lang] },
    { label: es ? "Elementos" : "Elements", value: String(d.count) },
    { label: es ? "Paleta" : "Palette", value: paletteById(d.palette).name[lang] },
    { label: es ? "Dimensiones" : "Dimensions", value: `${size.w} × ${size.h} cm` },
    { label: es ? "Marco" : "Frame", value: frameById(d.frame).name[lang] },
    { label: es ? "Fondo" : "Ground", value: d.watercolorWash ? (es ? "Aguada de acuarela" : "Watercolour wash") : es ? "Papel de algodón natural" : "Natural cotton paper" },
    { label: es ? "Nombre" : "Name", value: d.personalName.trim() || "—" },
    { label: es ? "Dedicatoria" : "Dedication", value: d.dedication.trim() || "—" },
    { label: es ? "Semilla de composición" : "Composition seed", value: String(d.seed) },
  ];
}

export function defaultDesign(): DesignConfig {
  return {
    id: "draft",
    name: "",
    composition: "radial",
    motif: "circles",
    palette: "ivory-petrol",
    count: 12,
    size: "M",
    frame: "oak",
    dedication: "",
    personalName: "",
    watercolorWash: true,
    seed: 7,
  };
}
