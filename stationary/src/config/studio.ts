/**
 * Configuración del estudio para la demostración.
 *
 * IMPORTANTE: los servicios, precios, categorías y nombres de este archivo son
 * EJEMPLOS FICTICIOS. Deben sustituirse por la información validada con Stationary.
 */
import type { AddOn, Catalog, Package, Product, Service, Settings, Space, Staff } from "@/lib/demo/types";

export const BRAND = {
  name: "Stationary",
  fullName: "Stationary Photography",
  instagram: "@stationary_photography",
  instagramUrl: "https://www.instagram.com/stationary_photography/",
  /** Texto provisional. No es una frase oficial de la marca. */
  tagline: "Fotografía con pausa, luz y oficio.",
  city: "Ciudad por confirmar",
  email: "hola@ejemplo-stationary.mx",
  phone: "+52 00 0000 0000",
  pendingValidation: true,
} as const;

export const DEMO_DISCLAIMER =
  "Prototipo conceptual con datos ficticios. Servicios, precios, nombres e imágenes son de ejemplo y están pendientes de validación con Stationary. No se procesan pagos ni se envían mensajes reales.";

/** Categorías de portafolio ficticias y configurables. */
export const CATEGORIES = [
  { id: "retrato", name: "Retrato editorial", blurb: "Retratos sobrios, con luz natural y dirección cuidada." },
  { id: "parejas", name: "Parejas", blurb: "Historias compartidas, sin poses forzadas." },
  { id: "familia", name: "Familia", blurb: "Lo cotidiano convertido en memoria." },
  { id: "maternidad", name: "Maternidad", blurb: "Una espera contada con calma." },
  { id: "marca", name: "Marca personal", blurb: "Imagen profesional con intención editorial." },
  { id: "bodas", name: "Bodas íntimas", blurb: "Ceremonias pequeñas, documentadas de principio a fin." },
] as const;

export type CategoryId = (typeof CATEGORIES)[number]["id"];

/** Horario de atención por día de la semana (0 = domingo). null = cerrado. */
export const STUDIO_HOURS: Record<number, { open: string; close: string } | null> = {
  0: { open: "10:00", close: "14:00" },
  1: null,
  2: { open: "09:00", close: "19:00" },
  3: { open: "09:00", close: "19:00" },
  4: { open: "09:00", close: "19:00" },
  5: { open: "09:00", close: "19:00" },
  6: { open: "09:00", close: "18:00" },
};

export const SPACES: Space[] = [
  { id: "sp-a", name: "Estudio A · luz natural", kind: "estudio" },
  { id: "sp-b", name: "Estudio B · ciclorama", kind: "estudio" },
  { id: "sp-ext", name: "Locación exterior", kind: "exterior" },
];

/** Equipo ficticio. */
export const STAFF: Staff[] = [
  { id: "st-lead", name: "Fotógrafa titular", role: "Dirección creativa" },
  { id: "st-assoc", name: "Andrea M. (ficticio)", role: "Fotógrafa asociada" },
  { id: "st-edit", name: "Pablo R. (ficticio)", role: "Edición y entrega" },
];

/** Fotógrafas que pueden cubrir sesiones. */
export const SHOOTERS = ["st-lead", "st-assoc"];

const services: Service[] = [
  {
    id: "sv-retrato",
    name: "Retrato editorial",
    categoryId: "retrato",
    description: "Sesión individual en estudio con dirección de pose, luz natural y edición fina.",
    spaceIds: ["sp-a", "sp-b"],
    directCost: 900,
    preparation: [
      "Trae dos o tres cambios en tonos neutros y lisos; evita logotipos y estampados pequeños.",
      "Descansa bien la noche anterior e hidrátate.",
      "Si contrataste maquillaje, llega 45 minutos antes con el rostro limpio.",
      "Comparte referencias visuales en el portal hasta 48 h antes.",
    ],
    active: true,
  },
  {
    id: "sv-pareja",
    name: "Sesión de pareja",
    categoryId: "parejas",
    description: "Retrato de pareja en estudio o exterior a la hora dorada.",
    spaceIds: ["sp-a", "sp-ext"],
    directCost: 1200,
    preparation: [
      "Coordinen paleta de color, no atuendos idénticos.",
      "Elijan una actividad sencilla para compartir durante la sesión.",
      "En exterior, consideren calzado cómodo para caminar.",
    ],
    active: true,
  },
  {
    id: "sv-familia",
    name: "Familia",
    categoryId: "familia",
    description: "Sesión familiar relajada, pensada para niñas, niños y mascotas.",
    spaceIds: ["sp-a", "sp-ext"],
    directCost: 1100,
    preparation: [
      "Agenda en un horario en que los peques estén descansados.",
      "Lleva un refrigerio y algún objeto o juguete favorito.",
      "Vistan texturas suaves en tonos tierra o neutros.",
    ],
    active: true,
  },
  {
    id: "sv-maternidad",
    name: "Maternidad",
    categoryId: "maternidad",
    description: "Sesión íntima en estudio, ideal entre las semanas 28 y 34.",
    spaceIds: ["sp-a"],
    directCost: 1000,
    preparation: [
      "Ideal entre la semana 28 y 34 de embarazo.",
      "El estudio cuenta con vestidos de cortesía; indica tu talla en el portal.",
      "Evita ropa ajustada antes de la sesión para que no queden marcas.",
    ],
    active: true,
  },
  {
    id: "sv-marca",
    name: "Marca personal",
    categoryId: "marca",
    description: "Imagen profesional para sitio web, prensa y redes con dirección de arte.",
    spaceIds: ["sp-a", "sp-b", "sp-ext"],
    directCost: 1800,
    preparation: [
      "Completa el brief de marca en el portal (paleta, tono, usos).",
      "Trae objetos o herramientas que representen tu oficio.",
      "Define los formatos que necesitas: vertical, horizontal, espacio para texto.",
    ],
    active: true,
  },
  {
    id: "sv-boda",
    name: "Boda íntima",
    categoryId: "bodas",
    description: "Cobertura documental de ceremonias civiles y celebraciones pequeñas.",
    spaceIds: ["sp-ext"],
    directCost: 4500,
    preparation: [
      "Comparte el cronograma del día y la lista de retratos familiares.",
      "Designa a una persona de contacto para el día del evento.",
      "Confirma permisos de la locación para fotografía.",
    ],
    active: true,
  },
];

const packages: Package[] = [
  { id: "pk-ret-1", serviceId: "sv-retrato", name: "Esencial", price: 3900, durationMin: 60, includedPhotos: 10, looks: 1, highlights: ["1 cambio de vestuario", "10 fotografías editadas", "Galería privada 30 días"], active: true },
  { id: "pk-ret-2", serviceId: "sv-retrato", name: "Editorial", price: 6500, durationMin: 90, includedPhotos: 20, looks: 2, highlights: ["2 cambios de vestuario", "20 fotografías editadas", "Dirección de pose", "Galería privada 30 días"], featured: true, active: true },
  { id: "pk-ret-3", serviceId: "sv-retrato", name: "Portafolio", price: 9800, durationMin: 150, includedPhotos: 35, looks: 4, highlights: ["4 cambios de vestuario", "35 fotografías editadas", "Dos fondos de estudio", "Impresión fine art de cortesía"], active: true },
  { id: "pk-par-1", serviceId: "sv-pareja", name: "Atardecer", price: 5200, durationMin: 90, includedPhotos: 25, looks: 1, highlights: ["Hora dorada", "25 fotografías editadas", "Galería privada 30 días"], featured: true, active: true },
  { id: "pk-par-2", serviceId: "sv-pareja", name: "Historia", price: 8400, durationMin: 150, includedPhotos: 45, looks: 2, highlights: ["Estudio + exterior", "45 fotografías editadas", "Mini álbum digital"], active: true },
  { id: "pk-fam-1", serviceId: "sv-familia", name: "Esencial", price: 4800, durationMin: 60, includedPhotos: 20, looks: 1, highlights: ["Hasta 5 personas", "20 fotografías editadas", "Galería privada 30 días"], active: true },
  { id: "pk-fam-2", serviceId: "sv-familia", name: "Completa", price: 7200, durationMin: 120, includedPhotos: 40, looks: 2, highlights: ["Hasta 8 personas y mascotas", "40 fotografías editadas", "Caja de 10 impresiones"], featured: true, active: true },
  { id: "pk-mat-1", serviceId: "sv-maternidad", name: "Íntima", price: 4500, durationMin: 75, includedPhotos: 15, looks: 1, highlights: ["Vestido de cortesía", "15 fotografías editadas"], active: true },
  { id: "pk-mat-2", serviceId: "sv-maternidad", name: "Editorial", price: 6900, durationMin: 120, includedPhotos: 30, looks: 2, highlights: ["2 vestidos de cortesía", "30 fotografías editadas", "Retratos con pareja"], featured: true, active: true },
  { id: "pk-mar-1", serviceId: "sv-marca", name: "Lanzamiento", price: 8500, durationMin: 120, includedPhotos: 30, looks: 2, highlights: ["Brief de marca", "30 fotografías editadas", "Formatos para web y redes"], featured: true, active: true },
  { id: "pk-mar-2", serviceId: "sv-marca", name: "Contenido trimestral", price: 14500, durationMin: 240, includedPhotos: 60, looks: 4, highlights: ["Dirección de arte", "60 fotografías editadas", "Retrato + detalle + espacio"], active: true },
  { id: "pk-bod-1", serviceId: "sv-boda", name: "Ceremonia íntima", price: 18000, durationMin: 240, includedPhotos: 150, looks: 1, highlights: ["Hasta 4 horas", "150 fotografías editadas", "Galería para invitados"], featured: true, active: true },
];

const addOns: AddOn[] = [
  { id: "ad-mua", name: "Maquillaje y peinado", description: "Profesional en estudio antes de la sesión.", price: 1800, extraMin: 45, active: true },
  { id: "ad-look", name: "Look adicional", description: "Un cambio de vestuario y set extra.", price: 900, extraMin: 30, active: true },
  { id: "ad-express", name: "Entrega express", description: "Galería publicada en 72 horas.", price: 1200, extraMin: 0, active: true },
  { id: "ad-style", name: "Curaduría de vestuario", description: "Asesoría previa de estilo y paleta.", price: 1500, extraMin: 0, active: true },
  { id: "ad-bts", name: "Video detrás de cámara", description: "Clip vertical de 30–45 segundos.", price: 2400, extraMin: 0, active: true },
];

const products: Product[] = [
  { id: "pr-album-lino", kind: "album", name: "Álbum de lino 20 × 20", description: "20 páginas, tapa de lino natural.", price: 4800 },
  { id: "pr-album-fa", kind: "album", name: "Álbum fine art 30 × 30", description: "30 páginas, papel de algodón, estuche.", price: 8900 },
  { id: "pr-print", kind: "print", name: "Impresión fine art 20 × 25", description: "Papel de algodón 310 g.", price: 650 },
  { id: "pr-box", kind: "print", name: "Caja de 15 impresiones 13 × 18", description: "Caja de lino con impresiones mate.", price: 2400 },
  { id: "pr-frame", kind: "print", name: "Impresión enmarcada 40 × 50", description: "Marco de madera natural y paspartú.", price: 2900 },
];

export const DEFAULT_SETTINGS: Settings = {
  depositPct: 30,
  bufferMin: 30,
  extraPhotoPrice: 350,
  slotStepMin: 30,
  cancellation: [
    { minDays: 14, refundPct: 100, label: "14 días o más antes" },
    { minDays: 7, refundPct: 50, label: "Entre 7 y 13 días antes" },
    { minDays: 0, refundPct: 0, label: "Menos de 7 días" },
  ],
  rescheduleMinHours: 72,
  galleryDays: 30,
};

export function defaultCatalog(): Catalog {
  return structuredClone({ services, packages, addOns, products, settings: DEFAULT_SETTINGS });
}

export const PROJECT_STAGES = [
  { id: "booked", label: "Reservado" },
  { id: "shot", label: "Sesión realizada" },
  { id: "culling", label: "Selección inicial" },
  { id: "editing", label: "Edición" },
  { id: "published", label: "Galería publicada" },
  { id: "selection", label: "Selección del cliente" },
  { id: "delivered", label: "Entrega final" },
] as const;

export const LEAD_STAGES = [
  { id: "new", label: "Nuevo prospecto" },
  { id: "contacted", label: "Contactado" },
  { id: "quoted", label: "Cotización enviada" },
  { id: "booked", label: "Reservación confirmada" },
  { id: "recurring", label: "Cliente recurrente" },
  { id: "lost", label: "Perdido" },
] as const;

export const FAQ = [
  { q: "¿Cómo aparto mi fecha?", a: "Eliges servicio, paquete y horario en el portal de clientes y cubres un anticipo. El horario se bloquea de inmediato y recibes tu contrato y confirmación." },
  { q: "¿Qué pasa si necesito cambiar la fecha?", a: "Puedes reprogramar desde el portal con al menos 72 horas de anticipación, sujeto a disponibilidad. (Política de ejemplo, configurable.)" },
  { q: "¿Cuál es la política de cancelación?", a: "La devolución depende de la anticipación: 100% con 14 días o más, 50% entre 7 y 13 días, y sin devolución con menos de 7 días. (Política de ejemplo, configurable.)" },
  { q: "¿Cuándo recibo mis fotografías?", a: "Publicamos una galería privada para que elijas tus favoritas. Después de confirmar tu selección, editamos y entregamos los archivos finales en alta resolución." },
  { q: "¿Puedo comprar fotografías adicionales?", a: "Sí. Si eliges más fotografías de las incluidas en tu paquete, el portal calcula el cargo adicional y puedes pagarlo en línea." },
  { q: "¿Ofrecen álbumes e impresiones?", a: "Sí. Desde tu galería puedes pedir álbumes de lino o fine art e impresiones en papel de algodón." },
];
