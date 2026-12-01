/**
 * Datos ficticios centralizados de la demostración.
 *
 * - Nombres de clientes, distribuidores, correos y direcciones son INVENTADOS (dominio example.com).
 * - Los títulos de piezas están inspirados en las categorías publicadas por la marca; no son listados reales.
 * - priceSource "etsy-reference": precio dentro del rango publicado en Etsy (≈ $70–120 USD), por validar.
 * - priceSource "hypothetical" o variant.hypothetical: configuración de ejemplo para la demo.
 * - El historial de pedidos se genera con el mismo motor (engine.ts) para que todo sea coherente.
 */
import { advanceJob, approveDesign, createOrder, createSettlement, payPending, placeConsignment, reportConsignmentSale, requestQuote, type DraftLine } from "./engine";
import { lineUnitUSD, shippingFor } from "./commerce";
import type { Address, Channel, Customer, DemoState, DesignConfig, Distributor, FrameId, Material, Product, Stage } from "./types";
import { rng } from "../utils";

export const DATA_VERSION = 3;

const L = (en: string, es: string) => ({ en, es });

export const COLLECTIONS: DemoState["collections"] = [
  { id: "dimensional", name: L("Dimensional Paper Art", "Arte dimensional en papel"), description: L("Hand-cut, hand-folded geometry that lifts off the wall and changes with the light.", "Geometría cortada y plegada a mano que se despega del muro y cambia con la luz."), tone: "petrol", order: 1, active: true },
  { id: "watercolor", name: L("Watercolor", "Acuarela"), description: L("Quiet washes on cotton paper: landscapes, botanicals and light.", "Aguadas serenas sobre papel de algodón: paisajes, botánica y luz."), tone: "olive", order: 2, active: true },
  { id: "faith", name: L("Faith Collection", "Colección Fe"), description: L("Pieces inspired by faith, blessing and the words families keep close.", "Piezas inspiradas en la fe, la bendición y las palabras que las familias guardan cerca."), tone: "sand", order: 3, active: true },
  { id: "wildlings", name: L("Wildlings Collection", "Colección Wildlings"), description: L("Soft-toned pieces for children's rooms, made to grow with them.", "Piezas en tonos suaves para habitaciones infantiles, hechas para crecer con ellos."), tone: "clay", order: 4, active: true },
  { id: "bespoke", name: L("Bespoke Art", "Obra personalizada"), description: L("Commissions designed with you: names, dates, palettes and meaning.", "Encargos diseñados contigo: nombres, fechas, paletas y significado."), tone: "navy", order: 5, active: true },
];

const PKG_M = [
  { materialId: "m-box-m", qty: 1 },
  { materialId: "m-tissue", qty: 2 },
  { materialId: "m-card", qty: 1 },
];
const PKG_L = [
  { materialId: "m-box-l", qty: 1 },
  { materialId: "m-tissue", qty: 3 },
  { materialId: "m-card", qty: 1 },
];
const DIM = (sheets: number, color: number, big = false) => [
  { materialId: "m-paper-300", qty: sheets },
  { materialId: "m-paper-color", qty: color },
  { materialId: big ? "m-cotton-56" : "m-cotton-38", qty: 1 },
  { materialId: "m-foam", qty: 1 },
  { materialId: "m-glue", qty: 0.1 },
  ...(big ? PKG_L : PKG_M),
];
const WC = (tubes: number, big = false) => [
  { materialId: big ? "m-cotton-56" : "m-cotton-38", qty: 1 },
  { materialId: "m-wc-set", qty: tubes },
  ...(big ? PKG_L : PKG_M),
];

type V = Product["variants"][number];
const v = (id: string, en: string, es: string, w: number, h: number, d: number, price: number, stock: number, lead: number, hypothetical = false): V => ({
  id,
  label: L(en, es),
  widthCm: w,
  heightCm: h,
  depthCm: d,
  priceUSD: price,
  stock,
  leadDays: lead,
  hypothetical: hypothetical || undefined,
});

export const PRODUCTS: Product[] = [
  {
    id: "p-radiant", slug: "radiant-circles", collectionId: "dimensional", name: L("Radiant Circles", "Círculos radiantes"),
    description: L("Dozens of folded paper circles arranged in a slow radial bloom. Each disc is scored and lifted by hand so shadows move through the day.", "Decenas de círculos de papel plegado en una floración radial. Cada disco se marca y se eleva a mano para que las sombras cambien durante el día."),
    priceSource: "etsy-reference", madeToOrder: true, frames: ["oak", "white", "black", "walnut"], laborHours: 3.0, bom: DIM(4, 2), motif: "circles", paletteId: "ivory-petrol",
    media: ["dimensional-01", "detail-01"], published: true, featured: true, wholesale: true,
    variants: [v("m", "30 × 30 cm", "30 × 30 cm", 30, 30, 4, 98, 3, 14), v("l", "50 × 50 cm", "50 × 50 cm", 50, 50, 5, 185, 0, 21, true)],
  },
  {
    id: "p-planes", slug: "flight-paper-planes", collectionId: "dimensional", name: L("Flight of Paper Planes", "Vuelo de aviones de papel"),
    description: L("A diagonal flight of folded planes — a piece about leaving, returning and the people who wait.", "Un vuelo diagonal de aviones plegados: una pieza sobre partir, volver y quienes esperan."),
    priceSource: "etsy-reference", madeToOrder: true, frames: ["white", "oak", "black"], laborHours: 3.0, bom: DIM(3, 2), motif: "planes", paletteId: "navy-night",
    media: ["dimensional-02"], published: true, featured: true, wholesale: true,
    variants: [v("m", "30 × 40 cm", "30 × 40 cm", 30, 40, 4, 110, 2, 14), v("l", "50 × 60 cm", "50 × 60 cm", 50, 60, 5, 198, 0, 21, true)],
  },
  {
    id: "p-library", slug: "little-library", collectionId: "dimensional", name: L("The Little Library", "La pequeña biblioteca"),
    description: L("Miniature open books folded from cotton paper, for readers, teachers and first libraries.", "Libros abiertos en miniatura plegados en papel de algodón, para lectores, maestras y primeras bibliotecas."),
    priceSource: "etsy-reference", madeToOrder: true, frames: ["oak", "walnut", "white"], laborHours: 4.0, bom: DIM(4, 1), motif: "books", paletteId: "sand-dune",
    media: ["dimensional-03"], published: true, featured: false, wholesale: true,
    variants: [v("m", "30 × 30 cm", "30 × 30 cm", 30, 30, 4, 120, 1, 16)],
  },
  {
    id: "p-geometry", slug: "quiet-geometry", collectionId: "dimensional", name: L("Quiet Geometry", "Geometría serena"),
    description: L("Arches, quarter circles and triangles in a calm grid — architecture translated to paper.", "Arcos, cuartos de círculo y triángulos en una retícula serena: arquitectura traducida al papel."),
    priceSource: "etsy-reference", madeToOrder: true, frames: ["black", "oak", "white"], laborHours: 2.5, bom: DIM(3, 3), motif: "abstract", paletteId: "olive-grove",
    media: ["dimensional-04"], published: true, featured: true, wholesale: true,
    variants: [v("m", "30 × 30 cm", "30 × 30 cm", 30, 30, 3, 95, 4, 12), v("xl", "70 × 70 cm", "70 × 70 cm", 70, 70, 5, 260, 0, 28, true)],
  },
  {
    id: "p-coast", slug: "coastline-wash", collectionId: "watercolor", name: L("Coastline Wash", "Aguada de costa"),
    description: L("An original watercolour of tide and horizon in layered transparent washes.", "Acuarela original de marea y horizonte en capas de aguadas transparentes."),
    priceSource: "etsy-reference", madeToOrder: false, frames: ["white", "oak"], laborHours: 2.0, bom: WC(0.5), motif: "abstract", paletteId: "ivory-petrol",
    media: ["watercolor-01"], published: true, featured: true, wholesale: true,
    variants: [v("m", "28 × 35 cm", "28 × 35 cm", 28, 35, 2, 85, 3, 3)],
  },
  {
    id: "p-olive", slug: "olive-botanicals", collectionId: "watercolor", name: L("Olive Botanicals", "Botánica de olivo"),
    description: L("Olive branches studied in soft greens — a quiet piece for kitchens and dining rooms.", "Ramas de olivo estudiadas en verdes suaves: una pieza serena para cocinas y comedores."),
    priceSource: "etsy-reference", madeToOrder: true, frames: ["oak", "white"], laborHours: 1.5, bom: WC(0.5), motif: "abstract", paletteId: "olive-grove",
    media: ["watercolor-02"], published: true, featured: false, wholesale: true,
    variants: [v("m", "28 × 35 cm", "28 × 35 cm", 28, 35, 2, 78, 2, 10), v("l", "45 × 60 cm", "45 × 60 cm", 45, 60, 2, 150, 0, 14, true)],
  },
  {
    id: "p-desert", slug: "desert-light", collectionId: "watercolor", name: L("Desert Light", "Luz de desierto"),
    description: L("Sand, clay and evening light from the northern Mexican landscape.", "Arena, barro y luz de tarde del paisaje del norte de México."),
    priceSource: "etsy-reference", madeToOrder: false, frames: ["oak", "white"], laborHours: 2.0, bom: WC(0.75), motif: "abstract", paletteId: "clay-garden",
    media: ["watercolor-03"], published: true, featured: false, wholesale: true,
    variants: [v("m", "28 × 35 cm", "28 × 35 cm", 28, 35, 2, 72, 1, 3)],
  },
  {
    id: "p-blessing", slug: "blessing", collectionId: "faith", name: L("Blessing", "Bendición"),
    description: L("A dimensional cross formed by folded circles, for baptisms, first communions and homes.", "Una cruz dimensional formada por círculos plegados, para bautizos, primeras comuniones y hogares."),
    priceSource: "etsy-reference", madeToOrder: true, frames: ["white", "oak", "walnut"], laborHours: 3.0, bom: DIM(3, 1), motif: "circles", paletteId: "sand-dune",
    media: ["faith-01"], published: true, featured: true, wholesale: true,
    variants: [v("m", "30 × 40 cm", "30 × 40 cm", 30, 40, 4, 115, 2, 14)],
  },
  {
    id: "p-psalm", slug: "psalm-study", collectionId: "faith", name: L("Psalm Study", "Estudio del Salmo"),
    description: L("Hand-lettered verse framed by paper rays — personalise the verse at checkout notes.", "Versículo caligrafiado y enmarcado por rayos de papel; personaliza el versículo en las notas."),
    priceSource: "etsy-reference", madeToOrder: true, frames: ["oak", "white"], laborHours: 2.5, bom: DIM(2, 1), motif: "abstract", paletteId: "ivory-petrol",
    media: ["faith-02"], published: true, featured: false, wholesale: true,
    variants: [v("m", "30 × 30 cm", "30 × 30 cm", 30, 30, 3, 92, 0, 12)],
  },
  {
    id: "p-ave", slug: "ave-in-clay", collectionId: "faith", name: L("Ave in Clay", "Ave en barro"),
    description: L("Clay and ivory papers layered into a soft halo.", "Papeles barro y marfil superpuestos en un halo suave."),
    priceSource: "etsy-reference", madeToOrder: true, frames: ["walnut", "oak"], laborHours: 2.5, bom: DIM(3, 2), motif: "circles", paletteId: "clay-garden",
    media: ["faith-03"], published: true, featured: false, wholesale: false,
    variants: [v("m", "30 × 30 cm", "30 × 30 cm", 30, 30, 4, 105, 1, 14)],
  },
  {
    id: "p-fox", slug: "wildlings-meadow", collectionId: "wildlings", name: L("Wildlings Meadow", "Pradera Wildlings"),
    description: L("Pastel paper forms for nurseries — gentle shapes, no hard contrasts.", "Formas de papel en pastel para habitaciones infantiles: figuras suaves, sin contrastes duros."),
    priceSource: "etsy-reference", madeToOrder: true, frames: ["white", "oak"], laborHours: 2.5, bom: DIM(3, 3), motif: "abstract", paletteId: "wildlings",
    media: ["wildlings-01"], published: true, featured: true, wholesale: true,
    variants: [v("m", "30 × 30 cm", "30 × 30 cm", 30, 30, 4, 88, 3, 12)],
  },
  {
    id: "p-explorer", slug: "little-explorer", collectionId: "wildlings", name: L("Little Explorer", "Pequeño explorador"),
    description: L("Paper planes in soft blues and clay for first adventures.", "Aviones de papel en azules suaves y barro para primeras aventuras."),
    priceSource: "etsy-reference", madeToOrder: true, frames: ["white", "oak"], laborHours: 2.5, bom: DIM(3, 2), motif: "planes", paletteId: "wildlings",
    media: ["wildlings-02"], published: true, featured: false, wholesale: true,
    variants: [v("m", "30 × 40 cm", "30 × 40 cm", 30, 40, 4, 96, 2, 12)],
  },
  {
    id: "p-name", slug: "wildlings-name-piece", collectionId: "wildlings", name: L("Name Piece", "Pieza con nombre"),
    description: L("A child's name hand-lettered within a ring of paper circles. Name confirmed with the studio.", "El nombre de un niño o niña caligrafiado dentro de un anillo de círculos. Nombre confirmado con el estudio."),
    priceSource: "etsy-reference", madeToOrder: true, frames: ["white", "oak"], laborHours: 3.0, bom: DIM(3, 2), motif: "circles", paletteId: "wildlings",
    media: ["wildlings-03"], published: true, featured: false, wholesale: false,
    variants: [v("m", "30 × 30 cm", "30 × 30 cm", 30, 30, 4, 102, 0, 14)],
  },
  {
    id: "p-commission", slug: "bespoke-commission", collectionId: "bespoke", name: L("Bespoke Commission", "Encargo personalizado"),
    description: L("Design your own piece in the Bespoke Designer. Final artwork is approved with the artist before production.", "Diseña tu propia pieza en el Bespoke Designer. La obra final se aprueba con la artista antes de producir."),
    priceSource: "hypothetical", madeToOrder: true, frames: ["oak", "white", "black", "walnut", "none"], laborHours: 4.0, bom: DIM(4, 2), motif: "circles", paletteId: "clay-garden",
    media: ["bespoke-01"], published: true, featured: true, wholesale: false,
    variants: [v("m", "From 30 × 30 cm", "Desde 30 × 30 cm", 30, 30, 4, 95, 0, 18, true)],
  },
];

const M = (id: string, name: string, category: Material["category"], unit: string, cost: number, reorder: number, supplier: string): Material => ({
  id, name, category, unit, onHand: 5000, reserved: 0, unitCostUSD: cost, reorderPoint: reorder, supplier,
});

export const MATERIALS: Material[] = [
  M("m-paper-300", "Cartulina libre de ácido 300 g", "paper", "pliego", 0.9, 40, "Papelera (por definir)"),
  M("m-paper-color", "Papel de color 216 g", "paper", "pliego", 0.6, 40, "Papelera (por definir)"),
  M("m-cotton-38", "Papel de algodón 38 × 56 cm", "paper", "hoja", 3.2, 12, "Bellas artes (por definir)"),
  M("m-cotton-56", "Papel de algodón 56 × 76 cm", "paper", "hoja", 5.8, 8, "Bellas artes (por definir)"),
  M("m-wc-set", "Acuarela profesional 15 ml", "watercolor", "tubo", 9.5, 8, "Bellas artes (por definir)"),
  M("m-foam", "Separadores de espuma", "supplies", "paquete", 2.2, 10, "Mercería (por definir)"),
  M("m-glue", "Adhesivo libre de ácido", "supplies", "frasco", 6, 2, "Mercería (por definir)"),
  M("m-frame-oak-m", "Marco roble · mediano", "frame", "pieza", 14, 4, "Enmarcador (por definir)"),
  M("m-frame-oak-l", "Marco roble · grande", "frame", "pieza", 22, 2, "Enmarcador (por definir)"),
  M("m-frame-walnut-m", "Marco nogal · mediano", "frame", "pieza", 18, 3, "Enmarcador (por definir)"),
  M("m-frame-walnut-l", "Marco nogal · grande", "frame", "pieza", 28, 2, "Enmarcador (por definir)"),
  M("m-frame-black-m", "Marco negro mate · mediano", "frame", "pieza", 14, 4, "Enmarcador (por definir)"),
  M("m-frame-black-l", "Marco negro mate · grande", "frame", "pieza", 22, 2, "Enmarcador (por definir)"),
  M("m-frame-white-m", "Marco blanco galería · mediano", "frame", "pieza", 14, 4, "Enmarcador (por definir)"),
  M("m-frame-white-l", "Marco blanco galería · grande", "frame", "pieza", 22, 2, "Enmarcador (por definir)"),
  M("m-box-m", "Caja rígida · mediana", "packaging", "pieza", 4.5, 10, "Empaques (por definir)"),
  M("m-box-l", "Caja rígida · grande", "packaging", "pieza", 7, 6, "Empaques (por definir)"),
  M("m-tissue", "Papel seda libre de ácido", "packaging", "hoja", 0.3, 40, "Empaques (por definir)"),
  M("m-card", "Certificado de autenticidad", "packaging", "pieza", 0.5, 30, "Imprenta (por definir)"),
];

/** Existencias disponibles (sin contar reservas) tras el historial simulado. Algunas por debajo del punto de reorden a propósito. */
const TARGET_AVAILABLE: Record<string, number> = {
  "m-paper-300": 96, "m-paper-color": 64, "m-cotton-38": 14, "m-cotton-56": 3, "m-wc-set": 11, "m-foam": 18, "m-glue": 3,
  "m-frame-oak-m": 7, "m-frame-oak-l": 1, "m-frame-walnut-m": 3, "m-frame-walnut-l": 1, "m-frame-black-m": 5, "m-frame-black-l": 2,
  "m-frame-white-m": 8, "m-frame-white-l": 2, "m-box-m": 16, "m-box-l": 4, "m-tissue": 120, "m-card": 64,
};

const C = (id: string, name: string, type: Customer["type"], city: string, country: string, source: string, stage: Customer["stage"] = "client", company?: string, notes = ""): Customer => ({
  id, name, type, city, country, company, source, stage, notes,
  email: `${name.toLowerCase().normalize("NFD").replace(/[^a-z ]/g, "").split(" ").join(".")}@example.com`,
  createdAt: "2026-01-10T12:00:00.000Z",
});

export const CUSTOMERS: Customer[] = [
  C("c-demo", "Lucía Ferrer", "individual", "San Antonio", "US", "Instagram", "client", undefined, "Cliente de la demo (portal de clientes). Datos ficticios."),
  C("c-02", "Daniela Ortega", "individual", "Monterrey", "MX", "Instagram"),
  C("c-03", "Sofía Garza", "individual", "Austin", "US", "Etsy"),
  C("c-04", "Mariana Treviño", "individual", "Ciudad de México", "MX", "Tienda en línea"),
  C("c-05", "Emily Carter", "individual", "Houston", "US", "Etsy"),
  C("c-06", "Valeria Cantú", "individual", "Monterrey", "MX", "Referencia"),
  C("c-07", "Hannah Brooks", "individual", "Dallas", "US", "Etsy"),
  C("c-08", "Paula Ríos", "individual", "Guadalajara", "MX", "Instagram"),
  C("c-09", "Claire Dubois", "individual", "Montréal", "CA", "Tienda en línea"),
  C("c-10", "Lorena Méndez", "individual", "Querétaro", "MX", "Instagram"),
  C("c-11", "Grace Miller", "individual", "San Antonio", "US", "Etsy"),
  C("c-12", "Inés Navarro", "individual", "Madrid", "ES", "Tienda en línea"),
  C("c-13", "Andrea Salinas", "individual", "Saltillo", "MX", "Instagram"),
  C("c-14", "Olivia Bennett", "individual", "Austin", "US", "Instagram"),
  C("c-15", "Estudio Lino", "designer", "Monterrey", "MX", "Referencia", "proposal", "Estudio Lino Interiorismo", "Interés en 8 piezas para proyecto residencial."),
  C("c-16", "Harper & Field Interiors", "designer", "Houston", "US", "Feria (simulada)", "contacted", "Harper & Field Interiors", "Pidió catálogo mayorista."),
  C("c-17", "Renata Villarreal", "prospect", "San Pedro Garza García", "MX", "Instagram", "lead", undefined, "Preguntó por obra para bautizo."),
  C("c-18", "Jessica Park", "prospect", "Dallas", "US", "Tienda en línea", "lead", undefined, "Carrito abandonado (simulado)."),
  C("c-19", "Galería Umbral", "distributor", "Monterrey", "MX", "Trade Program", "client", "Galería Umbral"),
  C("c-20", "Olmo Interiorismo", "distributor", "Ciudad de México", "MX", "Trade Program", "client", "Olmo Interiorismo"),
  C("c-21", "Nido Kids Boutique", "distributor", "San Antonio", "US", "Trade Program", "client", "Nido Kids Boutique"),
  C("c-22", "Maison Brisa", "boutique", "Austin", "US", "Trade Program", "lead", "Maison Brisa", "Solicitud al Trade Program pendiente de revisión."),
  C("c-23", "Casa Tierra Galería", "gallery", "Oaxaca", "MX", "Referencia", "contacted", "Casa Tierra Galería", "Prospecto ficticio de galería."),
];

const D = (id: string, customerId: string, name: string, kind: Distributor["kind"], city: string, country: string, status: Distributor["status"], discountPct: number, commission: number): Distributor => ({
  id, customerId, name, kind, city, country, status, discountPct, consignmentCommissionPct: commission, minUnits: 6, minOrderUSD: 450, since: "2026-03-02T12:00:00.000Z",
});

export const DISTRIBUTORS: Distributor[] = [
  D("d-umbral", "c-19", "Galería Umbral", "gallery", "Monterrey", "MX", "active", 45, 35),
  D("d-olmo", "c-20", "Olmo Interiorismo", "interior", "Ciudad de México", "MX", "active", 40, 30),
  D("d-nido", "c-21", "Nido Kids Boutique", "boutique", "San Antonio", "US", "active", 42, 32),
  { ...D("d-brisa", "c-22", "Maison Brisa", "concept", "Austin", "US", "applied", 40, 30), message: "Concept store de diseño local; interés en Wildlings y Dimensional." },
];

const addr = (name: string, city: string, region: string, country: string, line1 = "Calle Ficticia 123"): Address => ({ name, line1, city, region, postal: "00000", country });

function design(partial: Partial<DesignConfig>): DesignConfig {
  return { id: `dsg-seed-${partial.seed ?? 1}`, name: "", composition: "radial", motif: "circles", palette: "ivory-petrol", count: 12, size: "M", frame: "oak", dedication: "", personalName: "", watercolorWash: true, seed: 5, ...partial };
}

export function createSeed(now = new Date()): DemoState {
  const base: DemoState = {
    version: DATA_VERSION,
    seededAt: now.toISOString(),
    prefs: { lang: "en", currency: "USD", country: "US" },
    settings: {
      fxMXN: 18.5,
      hourlyRateUSD: 9,
      cardFeePct: 0.036,
      etsyFeePct: 0.095,
      paypalFeePct: 0.044,
      shippingCostRatio: 0.9,
      depositPct: 0.5,
      volumeTiers: [
        { minUnits: 12, extraPct: 5 },
        { minUnits: 24, extraPct: 8 },
      ],
    },
    collections: structuredClone(COLLECTIONS),
    products: structuredClone(PRODUCTS),
    materials: structuredClone(MATERIALS),
    customers: structuredClone(CUSTOMERS),
    distributors: structuredClone(DISTRIBUTORS),
    orders: [],
    payments: [],
    jobs: [],
    quotes: [],
    consignments: [],
    settlements: [],
    promoCodes: [
      { code: "WELCOME10", kind: "percent", value: 10, minUSD: 0, description: L("10% off your first piece", "10% en tu primera pieza"), active: true },
      { code: "BESPOKE15", kind: "percent", value: 15, minUSD: 150, description: L("15% off orders with a bespoke commission", "15% en pedidos con obra personalizada"), active: true },
      { code: "FREESHIP", kind: "shipping", value: 0, minUSD: 120, description: L("Complimentary shipping", "Envío sin costo"), active: true },
      { code: "TEXAS20", kind: "fixed", value: 20, minUSD: 200, description: L("$20 off · Texas pop-up (example)", "$20 de descuento · pop-up Texas (ejemplo)"), active: false },
    ],
    giftCards: [
      { code: "IH-GIFT-100", initialUSD: 100, balanceUSD: 100, issuedAt: "2026-06-01T12:00:00.000Z" },
      { code: "IH-GIFT-050", initialUSD: 50, balanceUSD: 20, issuedAt: "2026-04-01T12:00:00.000Z" },
    ],
    expenses: [
      { id: "e-studio", label: "Estudio, servicios y mantenimiento", category: "estudio", monthlyUSD: 420 },
      { id: "e-infra", label: "Infraestructura y licencias (estimado)", category: "tecnología", monthlyUSD: 60 },
      { id: "e-mkt", label: "Fotografía, contenido y pauta", category: "marketing", monthlyUSD: 300 },
      { id: "e-admin", label: "Contabilidad y administración", category: "administración", monthlyUSD: 160 },
    ],
    cart: [],
    savedDesigns: [],
    activity: [],
    demoCustomerId: "c-demo",
    demoDistributorId: "d-umbral",
    counters: { order: 1000, quote: 200, settlement: 10, receipt: 0 },
  };

  let s = base;
  const r = rng(20261130);
  const day = 864e5;
  const ago = (d: number, h = 11) => new Date(now.getTime() - d * day + h * 36e5 - 12 * 36e5).toISOString();
  const pick = <T,>(arr: T[]) => arr[Math.floor(r() * arr.length)]!;

  const advanceTo = (orderId: string, target: Stage, startAt: number) => {
    let t = startAt;
    for (let guard = 0; guard < 40; guard++) {
      const job = s.jobs
        .filter((j) => j.orderId === orderId && STAGE_ORDER(j.stage) < STAGE_ORDER(target))
        .sort((a, b) => STAGE_ORDER(a.stage) - STAGE_ORDER(b.stage))[0];
      if (!job) return;
      const order = s.orders.find((o) => o.id === orderId)!;
      if (job.stage === "approval" && order.approval === "awaiting_customer") {
        const a = approveDesign(s, orderId, ago(t));
        s = a.state;
        t = Math.max(0.2, t - 1);
        continue;
      }
      // Liquidar saldo antes de enviar (historial).
      if (target === "shipped" || target === "delivered") {
        for (const p of s.payments.filter((p) => p.orderId === orderId && p.status === "pending" && p.method !== "net30")) s = payPending(s, p.id, "studio", ago(t)).state;
      }
      const res = advanceJob(s, job.id, ago(t));
      if (!res.result.ok) {
        if (target === "delivered" || target === "shipped") {
          for (const p of s.payments.filter((p) => p.orderId === orderId && p.status === "pending")) s = payPending(s, p.id, "studio", ago(t)).state;
          const again = advanceJob(s, job.id, ago(t));
          if (!again.result.ok) return;
          s = again.state;
        } else return;
      } else s = res.state;
      t = Math.max(0.2, t - (0.6 + r() * 1.6));
    }
  };
  const STAGE_ORDER = (st: Stage) => ["received", "design", "approval", "making", "framing", "packing", "shipped", "delivered"].indexOf(st);

  const productLine = (pid: string, vid = "m", frame?: FrameId, qty = 1): DraftLine => {
    const p = s.products.find((x) => x.id === pid)!;
    const f = frame ?? p.frames[0]!;
    return { kind: "product", productId: pid, variantId: vid, frame: f, qty, unitUSD: lineUnitUSD(s, { id: "x", kind: "product", productId: pid, variantId: vid, frame: f, qty }) };
  };

  const place = (
    daysAgo: number,
    channel: Channel,
    customerId: string,
    lines: DraftLine[],
    opts: { target?: Stage; plan?: "full" | "deposit" | "net30"; method?: "card" | "transfer" | "etsy" | "paypal" | "net30"; currency?: "USD" | "MXN"; distributorId?: string; key?: string } = {},
  ) => {
    const c = s.customers.find((x) => x.id === customerId)!;
    const country = c.country;
    const pieces = lines.reduce((t, l) => t + l.qty, 0);
    const merch = lines.reduce((t, l) => t + l.unitUSD * l.qty, 0);
    const res = createOrder(
      s,
      {
        channel,
        customerId,
        distributorId: opts.distributorId,
        lines,
        currency: opts.currency ?? (country === "MX" ? "MXN" : "USD"),
        shipTo: c.address ?? addr(c.company ?? c.name, c.city, "", country),
        discountUSD: 0,
        giftCardUSD: 0,
        shippingUSD: channel === "trade" ? Math.round(shippingFor(country, pieces, 0) * 0.6) : shippingFor(country, pieces, merch),
        plan: opts.plan ?? "full",
        method: opts.method ?? (channel === "etsy" ? "etsy" : channel === "trade" ? "net30" : "card"),
        idempotencyKey: opts.key,
      },
      ago(daysAgo, 10),
    );
    if (!res.result.ok) return null;
    s = res.state;
    const order = res.result.data;
    if (opts.target && opts.target !== "received") advanceTo(order.id, opts.target, daysAgo - 0.5);
    return order;
  };

  // Historial de 6 meses: pedidos entregados.
  const retail = ["p-radiant", "p-planes", "p-library", "p-geometry", "p-coast", "p-olive", "p-blessing", "p-psalm", "p-ave", "p-fox", "p-explorer", "p-name", "p-desert"];
  const buyers = ["c-02", "c-03", "c-04", "c-05", "c-06", "c-07", "c-08", "c-09", "c-10", "c-11", "c-12", "c-13", "c-14"];
  const channels: Channel[] = ["etsy", "etsy", "etsy", "instagram", "instagram", "web", "web", "manual"];
  for (let i = 0; i < 72; i++) {
    const d = 178 - i * 2.35 - r() * 1.5;
    const pid = pick(retail);
    const p = s.products.find((x) => x.id === pid)!;
    const variant = p.variants.find((x) => !x.hypothetical) ?? p.variants[0]!;
    const ch = pick(channels);
    // Preservar inventario de piezas terminadas para la tienda: el historial se produjo bajo pedido.
    const keep = variant.stock;
    variant.stock = 0;
    if (!p.madeToOrder) p.madeToOrder = true;
    place(d, ch, pick(buyers), [productLine(pid, variant.id, undefined, r() < 0.15 ? 2 : 1)], { target: d > 22 ? "delivered" : d > 14 ? "shipped" : "making" });
    s.products.find((x) => x.id === pid)!.variants.find((x) => x.id === variant.id)!.stock = keep;
    s.products.find((x) => x.id === pid)!.madeToOrder = PRODUCTS.find((x) => x.id === pid)!.madeToOrder;
  }

  // Obras personalizadas históricas (precio hipotético).
  const bespokeBuyers = ["c-04", "c-06", "c-09", "c-14", "c-02"];
  const designs: Partial<DesignConfig>[] = [
    { composition: "cascade", motif: "planes", palette: "navy-night", count: 14, size: "L", personalName: "Mateo", seed: 21 },
    { composition: "radial", motif: "circles", palette: "sand-dune", count: 18, size: "M", dedication: "Para siempre", seed: 22 },
    { composition: "grid", motif: "books", palette: "olive-grove", count: 12, size: "M", personalName: "Biblioteca Cantú", seed: 23 },
    { composition: "constellation", motif: "abstract", palette: "clay-garden", count: 20, size: "XL", seed: 24 },
    { composition: "radial", motif: "circles", palette: "wildlings", count: 10, size: "S", personalName: "Ana", seed: 25 },
  ];
  designs.forEach((dz, i) => {
    const dd = design(dz);
    const line: DraftLine = { kind: "bespoke", design: dd, frame: dd.frame, qty: 1, unitUSD: lineUnitUSD(s, { id: "x", kind: "bespoke", design: dd, frame: dd.frame, qty: 1 }) };
    const daysAgo = [150, 118, 84, 52, 30][i]!;
    place(daysAgo, i % 2 ? "web" : "instagram", bespokeBuyers[i]!, [line], { plan: "deposit", target: "delivered" });
  });

  // Pedidos mayoristas (Trade Program).
  const umbral = s.distributors.find((d) => d.id === "d-umbral")!;
  const nido = s.distributors.find((d) => d.id === "d-nido")!;
  const olmo = s.distributors.find((d) => d.id === "d-olmo")!;
  const tradeLine = (dist: Distributor, pid: string, qty: number, units: number): DraftLine => {
    const p = s.products.find((x) => x.id === pid)!;
    const vv = p.variants[0]!;
    const tier = [...s.settings.volumeTiers].sort((a, b) => b.minUnits - a.minUnits).find((t) => units >= t.minUnits);
    return { kind: "product", productId: pid, variantId: vv.id, frame: p.frames[0]!, qty, unitUSD: Math.round(vv.priceUSD * (1 - (dist.discountPct + (tier?.extraPct ?? 0)) / 100) * 100) / 100, retailUSD: vv.priceUSD };
  };
  const t1 = place(120, "trade", umbral.customerId, [tradeLine(umbral, "p-radiant", 3, 8), tradeLine(umbral, "p-geometry", 3, 8), tradeLine(umbral, "p-blessing", 2, 8)], { distributorId: umbral.id, plan: "net30", method: "net30", target: "delivered" });
  if (t1) for (const p of s.payments.filter((x) => x.orderId === t1.id && x.status === "pending")) s = payPending(s, p.id, "studio", ago(90)).state;
  const t2 = place(64, "trade", nido.customerId, [tradeLine(nido, "p-fox", 4, 8), tradeLine(nido, "p-explorer", 4, 8)], { distributorId: nido.id, plan: "net30", method: "net30", target: "delivered" });
  if (t2) for (const p of s.payments.filter((x) => x.orderId === t2.id && x.status === "pending")) s = payPending(s, p.id, "studio", ago(35)).state;
  place(18, "trade", olmo.customerId, [tradeLine(olmo, "p-library", 3, 6), tradeLine(olmo, "p-geometry", 3, 6)], { distributorId: olmo.id, plan: "net30", method: "net30", target: "framing" });
  place(6, "trade", umbral.customerId, [tradeLine(umbral, "p-planes", 4, 10), tradeLine(umbral, "p-coast", 2, 10), tradeLine(umbral, "p-ave", 4, 10)], { distributorId: umbral.id, plan: "net30", method: "net30", target: "making" });

  // Consignación en Galería Umbral.
  const restock = (pid: string, n: number) => {
    const vv = s.products.find((x) => x.id === pid)!.variants[0]!;
    vv.stock += n;
  };
  restock("p-radiant", 3);
  restock("p-blessing", 2);
  s = placeConsignment(s, "d-umbral", "p-radiant", "m", 3, ago(80)).state;
  s = placeConsignment(s, "d-umbral", "p-blessing", "m", 2, ago(80)).state;
  const cons = s.consignments.filter((c) => c.distributorId === "d-umbral");
  if (cons[0]) s = reportConsignmentSale(s, cons[0].id, 2, ago(50)).state;
  if (cons[1]) s = reportConsignmentSale(s, cons[1].id, 1, ago(45)).state;
  s = createSettlement(s, "d-umbral", ago(40)).state;
  const settlementPay = s.payments.find((p) => p.kind === "settlement" && p.status === "pending");
  if (settlementPay) s = payPending(s, settlementPay.id, "studio", ago(32)).state;
  if (cons[0]) s = reportConsignmentSale(s, cons[0].id, 1, ago(9)).state;

  // Cotización emitida pendiente de respuesta.
  s = requestQuote(
    s,
    "d-umbral",
    [
      { productId: "p-radiant", variantId: "l", title: "Círculos radiantes · 50 × 50 cm", qty: 2, unitUSD: Math.round(185 * 0.55), retailUSD: 185 },
      { title: "Serie personalizada para lobby (3 piezas)", qty: 3, unitUSD: Math.round(195 * 0.6), retailUSD: 195, custom: true },
    ],
    "Proyecto de lobby para un cliente de la galería. Paleta arena y petróleo.",
    ago(3),
  ).state;

  // Pedidos de la cliente demo (portal de clientes).
  place(96, "web", "c-demo", [productLine("p-coast", "m", "white")], { target: "delivered", key: "seed-demo-1" });
  const lucia = s.customers.find((c) => c.id === "c-demo")!;
  lucia.address = addr("Lucía Ferrer", "San Antonio", "TX", "US", "1200 Example Ave");
  const emilia = design({ composition: "radial", motif: "circles", palette: "clay-garden", count: 14, size: "M", frame: "oak", personalName: "Emilia", dedication: "Bienvenida al mundo · 2026", seed: 31, name: "Para Emilia" });
  const bespokeOrder = place(9, "web", "c-demo", [{ kind: "bespoke", design: emilia, frame: "oak", qty: 1, unitUSD: lineUnitUSD(s, { id: "x", kind: "bespoke", design: emilia, frame: "oak", qty: 1 }) }], { plan: "deposit", key: "seed-demo-2" });
  if (bespokeOrder) {
    const job = s.jobs.find((j) => j.orderId === bespokeOrder.id)!;
    s = advanceJob(s, job.id, ago(7)).state; // diseño
    s = advanceJob(s, job.id, ago(2)).state; // aprobación → espera a la cliente
  }
  place(5, "web", "c-demo", [productLine("p-blessing", "m", "white")], { method: "transfer", key: "seed-demo-3" });
  const shippedDemo = place(12, "web", "c-demo", [productLine("p-geometry", "m", "black")], { target: "shipped", key: "seed-demo-4" });
  void shippedDemo;

  // Pedidos recientes en distintas etapas para el tablero de producción.
  place(4, "instagram", "c-10", [productLine("p-name", "m", "white")], { target: "received" });
  place(3, "etsy", "c-11", [productLine("p-planes", "m", "oak")], { target: "packing" });
  place(2, "etsy", "c-05", [productLine("p-fox", "m", "white")], { target: "packing" });
  place(1, "web", "c-12", [productLine("p-olive", "m", "oak")], { target: "received", currency: "USD" });
  const recentBespoke = design({ composition: "cascade", motif: "planes", palette: "ivory-petrol", count: 16, size: "L", frame: "white", personalName: "Familia Ríos", seed: 41 });
  place(3, "instagram", "c-08", [{ kind: "bespoke", design: recentBespoke, frame: "white", qty: 1, unitUSD: lineUnitUSD(s, { id: "x", kind: "bespoke", design: recentBespoke, frame: "white", qty: 1 }) }], { plan: "deposit", target: "design" });

  // Restaurar existencias de material a niveles realistas (simula compras del periodo).
  for (const m of s.materials) {
    const target = TARGET_AVAILABLE[m.id] ?? 10;
    m.onHand = Math.round((m.reserved + target) * 100) / 100;
  }

  s.activity = s.activity.slice(0, 40);
  return s;
}
