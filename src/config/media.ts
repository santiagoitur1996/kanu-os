/**
 * Registro central de imágenes.
 *
 * No se incluyen fotografías de Iturbide Herrera Studio porque el repositorio no contiene archivos autorizados.
 * Para sustituir un placeholder:
 *   1. Copia la fotografía original en /public/media (por ejemplo /public/media/dimensional-01.jpg).
 *   2. Asigna `src: "/media/dimensional-01.jpg"` a la clave correspondiente.
 * Nunca uses imágenes de otros artistas como si fueran obra del estudio.
 */
import type { L10n } from "@/lib/demo/types";

export interface MediaEntry {
  src?: string;
  alt: L10n;
  /** Proporción del placeholder (ancho / alto). */
  ratio?: number;
}

const ph = (en: string, es: string, ratio = 4 / 5): MediaEntry => ({ alt: { en, es }, ratio });

export const MEDIA: Record<string, MediaEntry> = {
  "hero-studio": ph("Studio photograph: dimensional paper piece on a gallery wall", "Fotografía del estudio: pieza dimensional en muro de galería", 16 / 10),
  "story-artist": ph("Portrait of the artist at work (authorised photo pending)", "Retrato de la artista trabajando (foto autorizada pendiente)", 4 / 5),
  "story-hands": ph("Detail: hands folding paper circles", "Detalle: manos plegando círculos de papel", 1),
  "detail-01": ph("Close-up of folded paper relief", "Acercamiento al relieve de papel plegado", 1),
  "dimensional-01": ph("Radiant Circles · studio photograph", "Círculos radiantes · fotografía del estudio"),
  "dimensional-02": ph("Flight of Paper Planes · studio photograph", "Vuelo de aviones de papel · fotografía del estudio"),
  "dimensional-03": ph("The Little Library · studio photograph", "La pequeña biblioteca · fotografía del estudio"),
  "dimensional-04": ph("Quiet Geometry · studio photograph", "Geometría serena · fotografía del estudio"),
  "watercolor-01": ph("Coastline Wash · studio photograph", "Aguada de costa · fotografía del estudio"),
  "watercolor-02": ph("Olive Botanicals · studio photograph", "Botánica de olivo · fotografía del estudio"),
  "watercolor-03": ph("Desert Light · studio photograph", "Luz de desierto · fotografía del estudio"),
  "faith-01": ph("Blessing · studio photograph", "Bendición · fotografía del estudio"),
  "faith-02": ph("Psalm Study · studio photograph", "Estudio del Salmo · fotografía del estudio"),
  "faith-03": ph("Ave in Clay · studio photograph", "Ave en barro · fotografía del estudio"),
  "wildlings-01": ph("Wildlings Meadow · studio photograph", "Pradera Wildlings · fotografía del estudio"),
  "wildlings-02": ph("Little Explorer · studio photograph", "Pequeño explorador · fotografía del estudio"),
  "wildlings-03": ph("Name Piece · studio photograph", "Pieza con nombre · fotografía del estudio"),
  "bespoke-01": ph("Bespoke commission · studio photograph", "Encargo personalizado · fotografía del estudio"),
  "journal-01": ph("Journal: paper and light", "Journal: papel y luz", 3 / 2),
  "journal-02": ph("Journal: choosing a palette", "Journal: elegir una paleta", 3 / 2),
  "journal-03": ph("Journal: caring for paper art", "Journal: cuidado del arte en papel", 3 / 2),
  "trade-01": ph("Pieces displayed in a boutique (photo pending)", "Piezas exhibidas en boutique (foto pendiente)", 3 / 2),
};
