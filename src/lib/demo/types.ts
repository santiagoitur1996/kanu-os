/** Modelo de datos compartido por Tienda, Bespoke Designer, Portal de clientes, Back Office y Trade Portal. */

export type Lang = "en" | "es";
export type Currency = "USD" | "MXN";
export interface L10n {
  en: string;
  es: string;
}

export type Tone = "olive" | "petrol" | "clay" | "navy" | "sand";

export interface Collection {
  id: string;
  name: L10n;
  description: L10n;
  tone: Tone;
  order: number;
  active: boolean;
}

/**
 * etsy-reference: precio de referencia dentro del rango publicado en Etsy (≈ $70–120 USD), pendiente de validar pieza por pieza.
 * hypothetical: configuración o precio de ejemplo creado para la demostración.
 */
export type PriceSource = "etsy-reference" | "hypothetical";

export interface Variant {
  id: string;
  label: L10n;
  widthCm: number;
  heightCm: number;
  depthCm: number;
  priceUSD: number;
  /** Piezas terminadas listas para enviar. */
  stock: number;
  leadDays: number;
  /** true cuando el tamaño/precio es una configuración hipotética (no publicada en Etsy). */
  hypothetical?: boolean;
}

export interface BomLine {
  materialId: string;
  qty: number;
}

export type MotifKind = "circles" | "planes" | "books" | "abstract";

export interface Product {
  id: string;
  slug: string;
  name: L10n;
  collectionId: string;
  description: L10n;
  priceSource: PriceSource;
  madeToOrder: boolean;
  variants: Variant[];
  frames: FrameId[];
  laborHours: number;
  bom: BomLine[];
  motif: MotifKind;
  paletteId: PaletteId;
  /** Claves de src/config/media.ts. Sin fotografía autorizada se muestra un placeholder identificado. */
  media: string[];
  published: boolean;
  featured: boolean;
  wholesale: boolean;
}

export type MaterialCategory = "paper" | "watercolor" | "frame" | "packaging" | "supplies";

export interface Material {
  id: string;
  name: string;
  category: MaterialCategory;
  unit: string;
  onHand: number;
  reserved: number;
  unitCostUSD: number;
  reorderPoint: number;
  supplier: string;
}

export const STAGES = ["received", "design", "approval", "making", "framing", "packing", "shipped", "delivered"] as const;
export type Stage = (typeof STAGES)[number];

export type FrameId = "none" | "oak" | "walnut" | "black" | "white";
export type PaletteId = "ivory-petrol" | "olive-grove" | "clay-garden" | "navy-night" | "sand-dune" | "wildlings";
export type Composition = "radial" | "cascade" | "grid" | "constellation";
export type DesignSize = "S" | "M" | "L" | "XL";

export interface DesignConfig {
  id: string;
  name: string;
  composition: Composition;
  motif: MotifKind;
  palette: PaletteId;
  count: number;
  size: DesignSize;
  frame: FrameId;
  dedication: string;
  personalName: string;
  watercolorWash: boolean;
  seed: number;
  savedAt?: string;
}

export type Channel = "web" | "instagram" | "etsy" | "trade" | "manual" | "consignment";

export interface OrderLine {
  id: string;
  kind: "product" | "bespoke" | "giftcard";
  productId?: string;
  variantId?: string;
  design?: DesignConfig;
  title: L10n;
  detail: string;
  frame: FrameId;
  qty: number;
  unitUSD: number;
  /** Para pedidos B2B: precio minorista de referencia. */
  retailUSD?: number;
}

export interface Address {
  name: string;
  line1: string;
  city: string;
  region: string;
  postal: string;
  country: string;
}

export interface Message {
  id: string;
  at: string;
  from: "customer" | "studio" | "trade" | "system";
  text: string;
}

export interface ModRequest {
  id: string;
  at: string;
  text: string;
  status: "open" | "resolved";
}

export type Approval = "not_required" | "pending_proof" | "awaiting_customer" | "approved" | "changes_requested";

export interface Order {
  id: string;
  number: string;
  idempotencyKey?: string;
  channel: Channel;
  customerId: string;
  distributorId?: string;
  createdAt: string;
  currency: Currency;
  fx: number;
  lines: OrderLine[];
  subtotalUSD: number;
  discountUSD: number;
  promoCode?: string;
  giftCardUSD: number;
  giftCardCode?: string;
  shippingUSD: number;
  totalUSD: number;
  shipTo: Address;
  carrier?: string;
  tracking?: string;
  shippedAt?: string;
  deliveredAt?: string;
  deliveryConfirmedBy?: "customer" | "studio";
  approval: Approval;
  proofVersion: number;
  messages: Message[];
  requests: ModRequest[];
  paymentTerms?: "prepaid" | "deposit" | "net30";
  issuedGiftCards: string[];
}

export type PaymentMethod = "card" | "transfer" | "giftcard" | "etsy" | "paypal" | "net30";

export interface Payment {
  id: string;
  orderId?: string;
  settlementId?: string;
  createdAt: string;
  paidAt?: string;
  amountUSD: number;
  currency: Currency;
  amountLocal: number;
  method: PaymentMethod;
  kind: "full" | "deposit" | "balance" | "settlement";
  status: "paid" | "pending";
  receipt: string;
}

export interface JobMaterial {
  materialId: string;
  qty: number;
  reserved: number;
  consumed: boolean;
}

export interface Spec {
  label: string;
  value: string;
}

export interface ProductionJob {
  id: string;
  code: string;
  orderId: string;
  lineId: string;
  title: string;
  path: Stage[];
  stage: Stage;
  assignee: string;
  estHours: number;
  dueDate: string;
  createdAt: string;
  specs: Spec[];
  materials: JobMaterial[];
  history: { stage: Stage; at: string }[];
  design?: DesignConfig;
  qty: number;
}

export type CustomerType = "individual" | "prospect" | "designer" | "boutique" | "gallery" | "distributor";

export interface Customer {
  id: string;
  name: string;
  type: CustomerType;
  company?: string;
  city: string;
  country: string;
  email: string;
  source: string;
  stage: "lead" | "contacted" | "proposal" | "client";
  notes: string;
  createdAt: string;
  address?: Address;
}

export interface Distributor {
  id: string;
  customerId: string;
  name: string;
  kind: "boutique" | "gallery" | "interior" | "concept";
  city: string;
  country: string;
  status: "applied" | "active" | "paused";
  discountPct: number;
  consignmentCommissionPct: number;
  minUnits: number;
  minOrderUSD: number;
  since: string;
  message?: string;
}

export interface QuoteLine {
  productId?: string;
  variantId?: string;
  title: string;
  qty: number;
  unitUSD: number;
  retailUSD: number;
  custom?: boolean;
}

export interface Quote {
  id: string;
  number: string;
  distributorId: string;
  createdAt: string;
  lines: QuoteLine[];
  notes: string;
  status: "requested" | "sent" | "accepted" | "converted" | "declined";
  orderId?: string;
  validUntil: string;
}

export interface Consignment {
  id: string;
  distributorId: string;
  productId: string;
  variantId: string;
  placedAt: string;
  qty: number;
  sold: number;
  settled: number;
  retailUSD: number;
}

export interface Settlement {
  id: string;
  number: string;
  distributorId: string;
  createdAt: string;
  items: { consignmentId: string; qty: number; retailUSD: number }[];
  grossUSD: number;
  commissionUSD: number;
  netUSD: number;
  status: "pending" | "paid";
  paidAt?: string;
}

export interface PromoCode {
  code: string;
  kind: "percent" | "fixed" | "shipping";
  value: number;
  minUSD: number;
  description: L10n;
  active: boolean;
}

export interface GiftCard {
  code: string;
  initialUSD: number;
  balanceUSD: number;
  issuedAt: string;
  orderId?: string;
}

export interface Expense {
  id: string;
  label: string;
  category: "estudio" | "tecnología" | "marketing" | "administración" | "otros";
  monthlyUSD: number;
}

export interface CartLine {
  id: string;
  kind: OrderLine["kind"];
  productId?: string;
  variantId?: string;
  frame: FrameId;
  design?: DesignConfig;
  giftAmountUSD?: number;
  qty: number;
}

export interface ActivityItem {
  id: string;
  at: string;
  actor: "customer" | "studio" | "trade" | "system";
  text: string;
  orderId?: string;
  href?: string;
}

export interface Settings {
  fxMXN: number;
  hourlyRateUSD: number;
  cardFeePct: number;
  etsyFeePct: number;
  paypalFeePct: number;
  shippingCostRatio: number;
  depositPct: number;
  volumeTiers: { minUnits: number; extraPct: number }[];
}

export interface Prefs {
  lang: Lang;
  currency: Currency;
  country: string;
}

export interface DemoState {
  version: number;
  seededAt: string;
  prefs: Prefs;
  settings: Settings;
  collections: Collection[];
  products: Product[];
  materials: Material[];
  customers: Customer[];
  distributors: Distributor[];
  orders: Order[];
  payments: Payment[];
  jobs: ProductionJob[];
  quotes: Quote[];
  consignments: Consignment[];
  settlements: Settlement[];
  promoCodes: PromoCode[];
  giftCards: GiftCard[];
  expenses: Expense[];
  cart: CartLine[];
  savedDesigns: DesignConfig[];
  activity: ActivityItem[];
  demoCustomerId: string;
  demoDistributorId: string;
  counters: { order: number; quote: number; settlement: number; receipt: number };
}

export type ActionResult<T = undefined> =
  | { ok: true; message: string; data: T }
  | { ok: false; message: string; code: string };
