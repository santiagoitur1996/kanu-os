/**
 * Fotografías del sitio. Mientras no haya material autorizado de Kanu,
 * se muestran ilustraciones de referencia claramente identificadas.
 * Para usar una foto real: coloca el archivo en /public/media y escribe su ruta aquí,
 * por ejemplo: hero: "/media/hero.jpg".
 */
export const media: Record<MediaKey, string | null> = {
  hero: null,
  salaBosque: null,
  salaArena: null,
  salaSol: null,
  recepcion: null,
};

export type MediaKey = "hero" | "salaBosque" | "salaArena" | "salaSol" | "recepcion";
