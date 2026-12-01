/**
 * Biblioteca de imágenes.
 *
 * Mientras no haya fotografías autorizadas de Stationary, cada entrada se dibuja
 * como un placeholder fotográfico IDENTIFICADO (composición abstracta con la paleta
 * de marca y una etiqueta visible).
 *
 * Para usar una fotografía real:
 *   1. Copia el archivo a /public/media (por ejemplo /public/media/hero.jpg).
 *   2. Escribe su ruta en `src`: { ..., src: "/media/hero.jpg" }.
 * No hace falta tocar ningún componente.
 */

export type Scene = "portrait" | "couple" | "family" | "maternity" | "brand" | "wedding" | "still" | "window" | "landscape" | "hands";
export type Tone = "linen" | "olive" | "dusk" | "stone" | "charcoal" | "sand";

export interface MediaItem {
  id: string;
  src: string | null;
  alt: string;
  scene: Scene;
  tone: Tone;
  /** Ancho / alto. */
  ratio: number;
  category?: string;
}

const P = 4 / 5;
const L = 3 / 2;
const S = 1;

const lib: MediaItem[] = [
  { id: "hero", src: null, alt: "Retrato editorial con luz de ventana", scene: "window", tone: "linen", ratio: L },
  { id: "hero-portrait", src: null, alt: "Retrato en estudio", scene: "portrait", tone: "stone", ratio: P },
  { id: "studio", src: null, alt: "Interior del estudio", scene: "window", tone: "sand", ratio: L },
  { id: "detail", src: null, alt: "Detalle de manos", scene: "hands", tone: "linen", ratio: P },
  { id: "about", src: null, alt: "Fotógrafa trabajando", scene: "portrait", tone: "olive", ratio: P },
  { id: "proposal-cover", src: null, alt: "Composición editorial", scene: "still", tone: "linen", ratio: P },
  { id: "proposal-wide", src: null, alt: "Paisaje en calma", scene: "landscape", tone: "dusk", ratio: 16 / 9 },

  // Portafolio
  { id: "ret-1", src: null, alt: "Retrato editorial", scene: "portrait", tone: "linen", ratio: P, category: "retrato" },
  { id: "ret-2", src: null, alt: "Retrato con luz lateral", scene: "portrait", tone: "charcoal", ratio: P, category: "retrato" },
  { id: "ret-3", src: null, alt: "Retrato junto a ventana", scene: "window", tone: "stone", ratio: L, category: "retrato" },
  { id: "ret-4", src: null, alt: "Retrato en exterior", scene: "portrait", tone: "olive", ratio: P, category: "retrato" },
  { id: "par-1", src: null, alt: "Pareja al atardecer", scene: "couple", tone: "dusk", ratio: L, category: "parejas" },
  { id: "par-2", src: null, alt: "Pareja en estudio", scene: "couple", tone: "linen", ratio: P, category: "parejas" },
  { id: "par-3", src: null, alt: "Manos entrelazadas", scene: "hands", tone: "sand", ratio: P, category: "parejas" },
  { id: "fam-1", src: null, alt: "Familia en casa", scene: "family", tone: "sand", ratio: L, category: "familia" },
  { id: "fam-2", src: null, alt: "Familia en exterior", scene: "family", tone: "olive", ratio: P, category: "familia" },
  { id: "fam-3", src: null, alt: "Juego en el jardín", scene: "landscape", tone: "olive", ratio: L, category: "familia" },
  { id: "mat-1", src: null, alt: "Retrato de maternidad", scene: "maternity", tone: "linen", ratio: P, category: "maternidad" },
  { id: "mat-2", src: null, alt: "Maternidad con luz suave", scene: "maternity", tone: "stone", ratio: P, category: "maternidad" },
  { id: "mat-3", src: null, alt: "Detalle de maternidad", scene: "hands", tone: "linen", ratio: L, category: "maternidad" },
  { id: "mar-1", src: null, alt: "Retrato de marca personal", scene: "brand", tone: "charcoal", ratio: P, category: "marca" },
  { id: "mar-2", src: null, alt: "Espacio de trabajo", scene: "still", tone: "sand", ratio: L, category: "marca" },
  { id: "mar-3", src: null, alt: "Retrato profesional", scene: "brand", tone: "stone", ratio: P, category: "marca" },
  { id: "bod-1", src: null, alt: "Ceremonia íntima", scene: "wedding", tone: "linen", ratio: L, category: "bodas" },
  { id: "bod-2", src: null, alt: "Pareja de recién casados", scene: "couple", tone: "stone", ratio: P, category: "bodas" },
  { id: "bod-3", src: null, alt: "Detalle de ceremonia", scene: "still", tone: "dusk", ratio: P, category: "bodas" },
];

export const MEDIA: Record<string, MediaItem> = Object.fromEntries(lib.map((m) => [m.id, m]));

export const PORTFOLIO = lib.filter((m) => m.category);

const SCENES: Scene[] = ["portrait", "couple", "hands", "window", "family", "still", "landscape", "maternity", "brand"];
const TONES: Tone[] = ["linen", "stone", "sand", "olive", "dusk", "charcoal"];

/**
 * Resuelve cualquier id de imagen. Los ids "gal:<escena>:<n>" corresponden a
 * fotografías de galerías de demostración y se generan como placeholders.
 */
export function resolveMedia(id: string): MediaItem {
  const known = MEDIA[id];
  if (known) return known;
  const [, sceneRaw, nRaw] = id.split(":");
  const n = Number(nRaw) || 0;
  const scene = (SCENES.includes(sceneRaw as Scene) ? sceneRaw : SCENES[n % SCENES.length]) as Scene;
  return {
    id,
    src: null,
    alt: "Fotografía de galería de demostración",
    scene,
    tone: TONES[(n * 7 + scene.length) % TONES.length]!,
    ratio: n % 3 === 0 ? L : P,
  };
}

/** Genera los ids de una galería de demostración. */
export function galleryMediaIds(primary: Scene, count: number, seed = 0): string[] {
  const mix: Scene[] = [primary, primary, "hands", primary, "window", primary, "still", primary, "landscape"];
  return Array.from({ length: count }, (_, i) => `gal:${mix[(i + seed) % mix.length]}:${i + seed * 13}`);
}
