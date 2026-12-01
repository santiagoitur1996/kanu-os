/** Modelo de datos compartido por portal, galerías, sitio y Back Office. */

export type ID = string;

/* ───────────── Catálogo (editable desde el Back Office) ───────────── */

export interface Service {
  id: ID;
  name: string;
  categoryId: ID;
  description: string;
  /** Espacios en los que puede realizarse. */
  spaceIds: ID[];
  /** Costo directo estimado por sesión (para rentabilidad). */
  directCost: number;
  preparation: string[];
  active: boolean;
}

export interface Package {
  id: ID;
  serviceId: ID;
  name: string;
  price: number;
  durationMin: number;
  includedPhotos: number;
  looks: number;
  highlights: string[];
  featured?: boolean;
  active: boolean;
}

export interface AddOn {
  id: ID;
  name: string;
  description: string;
  price: number;
  /** Minutos extra que agrega a la sesión. */
  extraMin: number;
  active: boolean;
}

export interface Product {
  id: ID;
  kind: "album" | "print";
  name: string;
  description: string;
  price: number;
}

export interface CancellationTier {
  /** Días de anticipación mínimos para aplicar el porcentaje. */
  minDays: number;
  refundPct: number;
  label: string;
}

export interface Settings {
  depositPct: number;
  bufferMin: number;
  extraPhotoPrice: number;
  slotStepMin: number;
  cancellation: CancellationTier[];
  /** Horas mínimas para reprogramar sin cargo. */
  rescheduleMinHours: number;
  galleryDays: number;
}

export interface Catalog {
  services: Service[];
  packages: Package[];
  addOns: AddOn[];
  products: Product[];
  settings: Settings;
}

/* ───────────── Operación ───────────── */

export interface Client {
  id: ID;
  name: string;
  email: string;
  phone: string;
  createdAt: string;
  source: "Instagram" | "Recomendación" | "Sitio web" | "Google" | "Evento";
  preferences: string;
  notes: string;
  tags: string[];
}

export type LeadStage = "new" | "contacted" | "quoted" | "booked" | "recurring" | "lost";

export interface Lead {
  id: ID;
  name: string;
  clientId?: ID;
  serviceId: ID;
  stage: LeadStage;
  value: number;
  source: Client["source"];
  createdAt: string;
  updatedAt: string;
  note: string;
}

export type BookingStatus = "confirmed" | "completed" | "cancelled";

export interface BookingEvent {
  at: string;
  label: string;
}

export interface Booking {
  id: ID;
  code: string;
  clientId: ID;
  serviceId: ID;
  packageId: ID;
  addOnIds: ID[];
  start: string;
  durationMin: number;
  spaceId: ID;
  photographerId: ID;
  status: BookingStatus;
  total: number;
  depositDue: number;
  createdAt: string;
  contractSignedAt?: string;
  reschedules: number;
  projectId: ID;
  history: BookingEvent[];
  source: "portal" | "backoffice" | "seed";
  cancelReason?: string;
}

export type PaymentKind = "deposit" | "balance" | "full" | "extras" | "products" | "refund";
export type PaymentStatus = "paid" | "declined";

export interface Payment {
  id: ID;
  bookingId?: ID;
  galleryId?: ID;
  projectId?: ID;
  clientId: ID;
  kind: PaymentKind;
  /** Positivo para cobros; negativo para reembolsos. */
  amount: number;
  status: PaymentStatus;
  method: string;
  at: string;
  note: string;
}

export interface Expense {
  id: ID;
  at: string;
  category: "Producción" | "Asistentes" | "Impresión" | "Software" | "Renta" | "Marketing";
  description: string;
  amount: number;
}

export type ProjectStage = "booked" | "shot" | "culling" | "editing" | "published" | "selection" | "delivered";

export interface Project {
  id: ID;
  bookingId: ID;
  clientId: ID;
  title: string;
  stage: ProjectStage;
  owner: ID;
  sessionAt: string;
  dueAt: string;
  contractedPhotos: number;
  extraPhotos: number;
  galleryId?: ID;
  updatedAt: string;
  cancelled?: boolean;
}

export interface GalleryPhoto {
  id: ID;
  /** Clave en `config/media.ts`. */
  mediaId: ID;
  name: string;
}

export interface OrderLine {
  productId: ID;
  qty: number;
  unitPrice: number;
}

export interface Order {
  id: ID;
  galleryId: ID;
  clientId: ID;
  lines: OrderLine[];
  total: number;
  at: string;
  status: "paid" | "in_production" | "shipped";
}

export type GalleryStatus = "draft" | "published" | "confirmed" | "delivered";

export interface Gallery {
  id: ID;
  projectId: ID;
  clientId: ID;
  title: string;
  coverMediaId: ID;
  status: GalleryStatus;
  photos: GalleryPhoto[];
  favorites: ID[];
  selected: ID[];
  /** Fotografías adicionales ya pagadas. */
  extrasPaid: number;
  publishedAt?: string;
  confirmedAt?: string;
  deliveredAt?: string;
  expiresAt?: string;
  updatedAt: string;
}

export type Channel = "email" | "whatsapp" | "sistema";

export interface Notification {
  id: ID;
  at: string;
  channel: Channel;
  audience: "cliente" | "estudio";
  clientId?: ID;
  title: string;
  body: string;
  flow?: string;
}

export interface Automation {
  id: ID;
  name: string;
  trigger: string;
  steps: { delay: string; channel: Channel; message: string }[];
  active: boolean;
  category: "comercial" | "sesiones" | "galerias" | "temporada";
}

export interface Staff {
  id: ID;
  name: string;
  role: string;
}

export interface Space {
  id: ID;
  name: string;
  kind: "estudio" | "exterior";
}

export interface DemoState {
  version: number;
  seededAt: string;
  catalog: Catalog;
  staff: Staff[];
  spaces: Space[];
  clients: Client[];
  leads: Lead[];
  bookings: Booking[];
  payments: Payment[];
  expenses: Expense[];
  projects: Project[];
  galleries: Gallery[];
  orders: Order[];
  notifications: Notification[];
  automations: Automation[];
  /** Cliente con sesión iniciada en el portal (simulado). */
  portalClientId: ID | null;
}

export type ActionResult<T = undefined> =
  | { ok: true; message: string; data: T }
  | { ok: false; message: string; code?: string };

export const TEST_CARDS = [
  { id: "approved", label: "Tarjeta de prueba •••• 4242", hint: "Se aprueba" },
  { id: "declined", label: "Tarjeta de prueba •••• 0002", hint: "Se rechaza (fondos insuficientes)" },
] as const;

export type TestCardId = (typeof TEST_CARDS)[number]["id"];
