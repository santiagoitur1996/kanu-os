export type Tone = "sage" | "clay" | "sand" | "forest";

export interface Program {
  id: string;
  name: string;
  minMonths: number;
  maxMonths: number;
  durationMin: number;
  capacity: number;
  tone: Tone;
  summary: string;
  focus: string[];
}

export interface Instructor {
  id: string;
  name: string;
  specialty: string;
}

export interface PackagePlan {
  id: string;
  name: string;
  credits: number;
  price: number;
  validityDays: number;
  description: string;
  featured?: boolean;
}

export interface ClassSession {
  id: string;
  programId: string;
  instructorId: string;
  date: string; // YYYY-MM-DD
  time: string; // HH:MM
  durationMin: number;
  capacity: number;
  room: string;
  custom?: boolean;
}

export interface Family {
  id: string;
  tutorName: string;
  relationship: "Mamá" | "Papá" | "Tutor(a)";
  email: string;
  phone: string;
  createdAt: string;
  prospect?: boolean;
}

export interface Child {
  id: string;
  familyId: string;
  name: string;
  birthDate: string;
  notes?: string;
  createdAt: string;
}

export interface FamilyPackage {
  id: string;
  familyId: string;
  planId: string;
  credits: number;
  used: number;
  purchasedAt: string;
  expiresAt: string;
  paymentId?: string;
  revoked?: boolean;
}

export type BookingStatus = "confirmed" | "attended" | "no_show" | "cancelled" | "late_cancel";
export type BookingPayment = "package" | "card" | "reception" | "trial";

export interface Booking {
  id: string;
  sessionId: string;
  childId: string;
  familyId: string;
  status: BookingStatus;
  payment: BookingPayment;
  familyPackageId?: string;
  paymentId?: string;
  createdAt: string;
  updatedAt: string;
  source: "portal" | "admin" | "web" | "seed";
}

export type PaymentStatus = "paid" | "pending" | "failed" | "refunded";
export type PaymentMethod = "card" | "transfer" | "cash";
export type PaymentKind = "package" | "class" | "trial";

export interface Payment {
  id: string;
  familyId: string;
  amount: number;
  concept: string;
  kind: PaymentKind;
  method: PaymentMethod;
  status: PaymentStatus;
  createdAt: string;
  last4?: string;
  reconciled: boolean;
  bookingId?: string;
  familyPackageId?: string;
  programId?: string;
  planId?: string;
  failureReason?: string;
}

export interface WaitlistEntry {
  id: string;
  sessionId: string;
  childId: string;
  familyId: string;
  createdAt: string;
  notifiedAt?: string;
}

export type LeadStage =
  | "new"
  | "contacted"
  | "trial_scheduled"
  | "trial_attended"
  | "converted"
  | "inactive";

export type LeadChannel = "Instagram" | "WhatsApp" | "Sitio web" | "Recomendación" | "Google";

export interface Lead {
  id: string;
  parentName: string;
  childName: string;
  childAgeMonths: number;
  channel: LeadChannel;
  stage: LeadStage;
  createdAt: string;
  updatedAt: string;
  note?: string;
  programId?: string;
  familyId?: string;
}

export interface AppNotification {
  id: string;
  audience: "family" | "admin";
  familyId?: string;
  title: string;
  body: string;
  createdAt: string;
  read: boolean;
  tone: "info" | "success" | "warning";
}

export type AutomationId =
  | "booking-confirmation"
  | "class-reminder"
  | "package-renewal"
  | "win-back"
  | "waitlist"
  | "payment-confirmation"
  | "executive-report";

export interface OutboxMessage {
  id: string;
  automationId: AutomationId;
  channel: "WhatsApp" | "Correo";
  to: string;
  body: string;
  createdAt: string;
}

export interface DemoState {
  version: number;
  seededAt: string;
  programs: Program[];
  instructors: Instructor[];
  plans: PackagePlan[];
  sessions: ClassSession[];
  families: Family[];
  children: Child[];
  familyPackages: FamilyPackage[];
  bookings: Booking[];
  payments: Payment[];
  waitlist: WaitlistEntry[];
  leads: Lead[];
  notifications: AppNotification[];
  automations: Record<AutomationId, boolean>;
  outbox: OutboxMessage[];
  demoFamilyId: string;
}

export type ActionResult<T = undefined> =
  | { ok: true; message: string; data?: T }
  | { ok: false; code: ErrorCode; message: string };

export type ErrorCode =
  | "not_found"
  | "past"
  | "full"
  | "duplicate"
  | "conflict"
  | "age"
  | "no_package"
  | "expired"
  | "no_credits"
  | "declined"
  | "capacity_below_bookings"
  | "invalid";
