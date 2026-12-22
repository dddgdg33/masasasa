import type { AddOn } from './packages';
import type { BookingStatus } from './bookings';
import type { AssignedTeamMember } from './team';

export interface SubStatusConfig {
  name: string;
  note: string;
}

export interface ProjectStatusConfig {
  id: string;
  name: string;
  color: string; // hex color
  // Optional default progress (0-100) for this status. Used when no sub-status progress is computed.
  defaultProgress?: number;
  subStatuses: SubStatusConfig[];
  note: string;
}

export enum PaymentStatus {
  LUNAS = 'Lunas',
  DP_TERBAYAR = 'DP Terbayar',
  BELUM_BAYAR = 'Belum Bayar',
}

export interface PrintingItem {
  id: string;
  type: 'Cetak Album' | 'Cetak Foto' | 'Flashdisk' | 'Custom';
  customName?: string;
  details: string;
  cost: number;
  paid?: boolean;
  // Optional granular payment flag used by UI; preferred over boolean 'paid'
  paymentStatus?: 'Paid' | 'Unpaid';
}

interface StatusHistoryEntry {
  type: 'status' | 'sub-status';
  name: string;
  value: string | boolean;
  timestamp: string;
}

// Custom operational cost item
interface CustomCost {
  id: string;
  description: string;
  amount: number;
}

export interface Project {
  id: string;
  projectName: string;
  clientName: string;
  clientId: string;
  projectType: string;
  packageName: string;
  packageId: string;
  addOns: AddOn[];
  additionalPackages?: AddOn[];
  date: string;
  deadlineDate?: string;
  location: string;
  progress: number; // 0-100
  status: string;
  activeSubStatuses?: string[];
  totalCost: number;
  amountPaid: number;
  paymentStatus: PaymentStatus;
  team?: AssignedTeamMember[];
  notes?: string;
  accommodation?: string;
  driveLink?: string;
  clientDriveLink?: string;
  finalDriveLink?: string;
  startTime?: string;
  endTime?: string;
  image?: string; // Optional cover image URL
  statusHistory?: StatusHistoryEntry[];
  tasks?: { id: string; name: string; completed: boolean }[];

  promoCodeId?: string;
  discountAmount?: number;
  shippingDetails?: string;
  dpProofUrl?: string;
  paymentProofs?: { url: string; amount: number; date: string }[];
  printingDetails?: PrintingItem[];
  printingCost?: number;
  transportCost?: number;
  transportPaid?: boolean;
  transportNote?: string;
  printingCardId?: string;
  transportCardId?: string;
  // Additional operational costs captured per project (JSONB in DB)
  customCosts?: CustomCost[];
  isEditingConfirmedByClient?: boolean;
  isPrintingConfirmedByClient?: boolean;
  isDeliveryConfirmedByClient?: boolean;
  confirmedSubStatuses?: string[];
  clientSubStatusNotes?: Record<string, string>;
  subStatusConfirmationSentAt?: Record<string, string>; // e.g. { 'Seleksi Foto': '2023-10-27T10:00:00Z' }
  completedDigitalItems?: string[];
  invoiceSignature?: string;
  customSubStatuses?: SubStatusConfig[];
  // Explicit duration selection and per-unit price persisted at project level
  durationSelection?: string; // e.g., '4 Jam' - label from Package.durationOptions
  unitPrice?: number; // unit price used for package at time of booking
  address?: string; // specific venue address
  googleMapsLink?: string;
  sourceLeadId?: string; // Relasi ke Lead asal bila proyek lahir dari konversi
  /** @deprecated Booking kini entitas mandiri di tabel `bookings`. Kolom masih ada untuk data lama. */
  bookingStatus?: BookingStatus;
  createdAt?: string;
  updatedAt?: string;
}

enum EventType {
  WEDDING = 'Wedding',
  MEETING = 'Meeting',
  PREPARATION = 'Preparation',
  FITTING = 'Fitting',
  VENDOR = 'Vendor',
  INTERNAL = 'Internal',
  FOLLOW_UP = 'Follow Up',
  OTHER = 'Other',
}

enum EventStatus {
  PLANNED = 'Planned',
  CONFIRMED = 'Confirmed',
  IN_PROGRESS = 'In Progress',
  COMPLETED = 'Completed',
  CANCELLED = 'Cancelled',
}

export interface CalendarEvent {
  id: string;
  title: string;
  eventType: EventType;
  status: EventStatus;
  date?: string;
  startAt: string; // ISO Date String
  endAt: string;   // ISO Date String
  allDay: boolean;

  // Relasi (semua nullable)
  projectId?: string;
  clientId?: string;
  vendorId?: string;

  location?: string;
  notes?: string;
  image?: string;
  tasks?: { id: string; name: string; completed: boolean }[];

  createdAt: string;
  updatedAt: string;
}
