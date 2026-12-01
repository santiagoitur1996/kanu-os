/**
 * Contenido editorial de la tienda. Textos provisionales: deben validarse y reescribirse con la artista.
 * No contienen datos biográficos inventados.
 */
import type { L10n, MotifKind, Tone } from "@/lib/demo/types";

const L = (en: string, es: string): L10n => ({ en, es });

export interface JournalEntry {
  id: string;
  kicker: L10n;
  title: L10n;
  excerpt: L10n;
  body: L10n[];
  media: string;
  tone: Tone;
  motif: MotifKind;
}

export const JOURNAL: JournalEntry[] = [
  {
    id: "paper-and-light",
    kicker: L("Process", "Proceso"),
    title: L("Paper, light and the shadow in between", "Papel, luz y la sombra intermedia"),
    excerpt: L("Why dimensional pieces look different every hour of the day.", "Por qué las piezas dimensionales se ven distintas a cada hora."),
    body: [
      L("A folded edge catches light on one side and casts a soft shadow on the other. In a dimensional piece, that shadow is part of the composition.", "Un borde plegado atrapa la luz de un lado y proyecta una sombra suave del otro. En una pieza dimensional, esa sombra es parte de la composición."),
      L("Morning light from the side draws long, graphic shadows; overhead light at noon flattens the relief; warm lamps in the evening make the paper glow.", "La luz lateral de la mañana dibuja sombras largas y gráficas; la luz cenital del mediodía aplana el relieve; las lámparas cálidas de la noche hacen que el papel brille."),
      L("When choosing a wall, think about the time of day you will spend most with the piece.", "Al elegir un muro, piensa en el momento del día en que más convivirás con la pieza."),
    ],
    media: "journal-01",
    tone: "petrol",
    motif: "circles",
  },
  {
    id: "choosing-a-palette",
    kicker: L("Guide", "Guía"),
    title: L("Choosing a palette for a bespoke piece", "Cómo elegir la paleta de una obra personalizada"),
    excerpt: L("Start from the room, not from the swatch.", "Empieza por el espacio, no por la muestra."),
    body: [
      L("Look at the fixed elements of the room first: wood tones, textiles, the colour of the wall. A palette that echoes one of them will feel at home.", "Observa primero los elementos fijos del espacio: maderas, textiles, el color del muro. Una paleta que dialogue con alguno de ellos se sentirá en casa."),
      L("For nurseries, softer contrasts age better than bright primaries. For living rooms, one deeper accent gives the composition weight.", "Para habitaciones infantiles, los contrastes suaves envejecen mejor que los primarios brillantes. En salas, un acento profundo da peso a la composición."),
      L("In the Bespoke Designer you can switch palettes instantly — and the artist will refine the final tones with you during the proof.", "En el Bespoke Designer puedes cambiar de paleta al instante, y la artista afinará los tonos finales contigo durante la prueba."),
    ],
    media: "journal-02",
    tone: "clay",
    motif: "abstract",
  },
  {
    id: "caring-for-paper-art",
    kicker: L("Care", "Cuidado"),
    title: L("Caring for paper and watercolour art", "Cuidado del arte en papel y acuarela"),
    excerpt: L("Simple habits that keep a piece beautiful for decades.", "Hábitos sencillos para conservar una pieza por décadas."),
    body: [
      L("Avoid direct sunlight and humid walls such as bathrooms or kitchens close to steam.", "Evita la luz solar directa y los muros húmedos, como baños o cocinas cercanas al vapor."),
      L("Dust the frame, never the paper. If the glass needs cleaning, spray the cloth, not the glass.", "Limpia el polvo del marco, nunca del papel. Si el vidrio requiere limpieza, rocía el paño y no el vidrio."),
      L("Every piece ships with an authenticity card and care notes (simulated in this demo).", "Cada pieza se envía con tarjeta de autenticidad e instrucciones de cuidado (simulado en esta demo)."),
    ],
    media: "journal-03",
    tone: "olive",
    motif: "books",
  },
];

export interface Stockist {
  id: string;
  name: string;
  city: string;
  kind: L10n;
  note: L10n;
  reference?: boolean;
}

/**
 * Casa Amariz se incluye ÚNICAMENTE como referencia de presencia comercial anunciada por la marca.
 * No se publican condiciones comerciales ni logotipos.
 */
export const STOCKISTS: Stockist[] = [
  {
    id: "casa-amariz",
    name: "Casa Amariz",
    city: "—",
    kind: L("Announced retail presence", "Presencia comercial anunciada"),
    note: L("Referenced as announced by the brand. Availability and conditions to be confirmed with the studio.", "Referencia de presencia comercial anunciada por la marca. Disponibilidad y condiciones por confirmar con el estudio."),
    reference: true,
  },
];
