import { Project, PaymentStatus } from '../types';
import { canonicalizeStorageAssetUrls } from './storage';

export type CreateProjectInput = {
  projectName: string;
  clientName: string;
  clientId: string;
  projectType: string;
  packageName: string;
  packageId?: string;
  date: string; // ISO date
  location: string;
  status: string;
  progress?: number;
  totalCost: number;
  amountPaid: number;
  paymentStatus: PaymentStatus;
  notes?: string;
  accommodation?: string;
  driveLink?: string;
  promoCodeId?: string;
  discountAmount?: number;
  printingCost?: number;
  transportCost?: number;
  completedDigitalItems?: string[];
  dpProofUrl?: string;
  paymentProofs?: { url: string; amount: number; date: string }[];
  addOns: { id: string; name: string; price: number }[];
  additionalPackages?: { id: string; name: string; price: number }[];
  customCosts?: { id: string; description: string; amount: number }[];
  durationSelection?: string;
  unitPrice?: number;
  address?: string;
  sourceLeadId?: string;
};

/** Partial project fields for updates (camelCase). Allows any Project optional field. */
export type UpdateProjectInput = Partial<CreateProjectInput> & Partial<Pick<Project,
  | 'deadlineDate' | 'progress' | 'clientDriveLink' | 'finalDriveLink' | 'startTime' | 'endTime'
  | 'printingDetails' | 'customCosts' | 'transportPaid' | 'transportNote' | 'printingCardId' | 'transportCardId'
  | 'shippingDetails' | 'activeSubStatuses' | 'customSubStatuses' | 'confirmedSubStatuses' | 'clientSubStatusNotes'
  | 'subStatusConfirmationSentAt' | 'isEditingConfirmedByClient' | 'isPrintingConfirmedByClient'
  | 'isDeliveryConfirmedByClient' | 'durationSelection' | 'statusHistory' | 'address' | 'googleMapsLink' | 'paymentProofs'
  | 'bookingStatus'
>> & {
  invoiceSignature?: string | null;
  addOns?: { id: string; name: string; price: number }[];
};

export type ProjectRow = Record<string, unknown> & {
  id: string;
  status_history?: Array<{ timestamp?: string }>;
};

export function normalizeProject(rawRow: ProjectRow): Project {
  const row = canonicalizeStorageAssetUrls(rawRow) as ProjectRow;
  return {
    id: row.id,
    projectName: row.project_name,
    clientName: row.client_name,
    clientId: row.client_id,
    projectType: row.project_type,
    packageName: row.package_name,
    packageId: row.package_id || '',
    addOns: [],
    additionalPackages: Array.isArray(row.additional_packages) ? row.additional_packages : [],
    date: row.date || '',
    deadlineDate: row.deadline_date || undefined,
    location: row.location || '',
    progress: row.progress ?? 0,
    status: row.status,
    totalCost: Number(row.total_cost || 0),
    // Harga package saat acara dibuat (dapat berbeda dari harga katalog saat ini).
    unitPrice: row.unit_price !== undefined && row.unit_price !== null ? Number(row.unit_price) : undefined,
    durationSelection: row.duration_selection || undefined,
    amountPaid: Number(row.amount_paid || 0),
    paymentStatus: row.payment_status,
    team: Array.isArray(row.team) ? row.team : undefined,
    notes: row.notes || undefined,
    accommodation: row.accommodation || undefined,
    driveLink: row.drive_link || undefined,
    clientDriveLink: row.client_drive_link || undefined,
    finalDriveLink: row.final_drive_link || undefined,
    startTime: row.start_time || undefined,
    endTime: row.end_time || undefined,
    promoCodeId: row.promo_code_id || undefined,
    discountAmount: row.discount_amount || undefined,
    printingDetails: row.printing_details || undefined,
    customCosts: row.custom_costs || undefined,
    printingCost: row.printing_cost || undefined,
    transportCost: row.transport_cost || undefined,
    transportPaid: row.transport_paid || false,
    transportNote: row.transport_note || undefined,
    printingCardId: row.printing_card_id || undefined,
    transportCardId: row.transport_card_id || undefined,
    completedDigitalItems: row.completed_digital_items || [],
    dpProofUrl: row.dp_proof_url || undefined,
    paymentProofs: Array.isArray(row.payment_proofs) ? row.payment_proofs : [],
    shippingDetails: row.shipping_details || undefined,
    activeSubStatuses: row.active_sub_statuses || undefined,
    customSubStatuses: row.custom_sub_statuses || undefined,
    confirmedSubStatuses: row.confirmed_sub_statuses || undefined,
    clientSubStatusNotes: row.client_sub_status_notes || undefined,
    subStatusConfirmationSentAt: row.sub_status_confirmation_sent_at || undefined,
    invoiceSignature: row.invoice_signature || undefined,
    isEditingConfirmedByClient: row.is_editing_confirmed_by_client || false,
    isPrintingConfirmedByClient: row.is_printing_confirmed_by_client || false,
    isDeliveryConfirmedByClient: row.is_delivery_confirmed_by_client || false,
    statusHistory: row.status_history || [],
    address: row.address || undefined,
    googleMapsLink: row.google_maps_link || undefined,
    sourceLeadId: row.source_lead_id || undefined,
    bookingStatus: row.booking_status || undefined,
    createdAt: row.created_at || (row.status_history && row.status_history.length > 0 ? row.status_history[0]?.timestamp : undefined) || row.date,
    updatedAt: row.updated_at || (row.status_history && row.status_history.length > 0 ? row.status_history[row.status_history.length - 1]?.timestamp : undefined) || row.date,
  } as unknown as Project;
}

export function validateProjectData(data: Partial<Project>): { isValid: boolean; errors: string[] } {
  const errors: string[] = [];

  if (!data.projectName || data.projectName.trim() === '') {
    errors.push('Nama acara tidak boleh kosong');
  }

  if (!data.clientName || data.clientName.trim() === '') {
    errors.push('Nama pengantin tidak boleh kosong');
  }

  if (!data.clientId || data.clientId.trim() === '') {
    errors.push('ID pengantin tidak boleh kosong');
  }

  if (!data.date || !data.date.match(/^\d{4}-\d{2}-\d{2}/)) {
    errors.push('Tanggal Acara Pernikahan tidak valid');
  }

  if (!data.status || data.status.trim() === '') {
    errors.push('Status acara tidak boleh kosong');
  }

  if (data.deadlineDate && !data.deadlineDate.match(/^\d{4}-\d{2}-\d{2}/)) {
    errors.push('Tanggal deadline tidak valid');
  }

  if (data.totalCost !== undefined && (isNaN(data.totalCost) || data.totalCost < 0)) {
    errors.push('Total biaya harus berupa angka positif');
  }

  if (data.amountPaid !== undefined && (isNaN(data.amountPaid) || data.amountPaid < 0)) {
    errors.push('Jumlah yang dibayar harus berupa angka positif');
  }

  return {
    isValid: errors.length === 0,
    errors,
  };
}

export type SanitizableProjectInput = Omit<Partial<Project>, 'customCosts'> & {
  customCosts?: Array<{ id: string; description: string; amount: string | number }>;
  printing_details?: unknown;
};

export function sanitizeProjectData(data: SanitizableProjectInput): Partial<Project> {
  const { customCosts, printing_details, ...rest } = data;
  const fallbackPrintingDetails = Array.isArray(printing_details) ? printing_details : [];
  const normalizedCustomCosts = Array.isArray(customCosts)
    ? customCosts.map(cost => ({ ...cost, amount: Number(cost.amount) || 0 }))
    : undefined;
  return {
    ...rest,
    ...(normalizedCustomCosts !== undefined ? { customCosts: normalizedCustomCosts } : {}),
    projectName: data.projectName?.trim() || '',
    clientName: data.clientName?.trim() || '',
    location: data.location?.trim() || '',
    notes: data.notes?.trim() || undefined,
    driveLink: data.driveLink?.trim() || undefined,
    clientDriveLink: data.clientDriveLink?.trim() || undefined,
    finalDriveLink: data.finalDriveLink?.trim() || undefined,
    shippingDetails: data.shippingDetails?.trim() || undefined,
    totalCost: data.totalCost ? Number(data.totalCost) : 0,
    amountPaid: data.amountPaid ? Number(data.amountPaid) : 0,
    printingCost: data.printingCost ? Number(data.printingCost) : 0,
    transportCost: data.transportCost ? Number(data.transportCost) : 0,
    transportPaid: Boolean(data.transportPaid),
    transportNote: data.transportNote ? String(data.transportNote).trim() : undefined,
    printingCardId: data.printingCardId || undefined,
    transportCardId: data.transportCardId || undefined,
    activeSubStatuses: Array.isArray(data.activeSubStatuses) ? data.activeSubStatuses : [],
    customSubStatuses: Array.isArray(data.customSubStatuses) ? data.customSubStatuses : [],
    completedDigitalItems: Array.isArray(data.completedDigitalItems) ? data.completedDigitalItems : [],
    printingDetails: Array.isArray(data.printingDetails) ? data.printingDetails : fallbackPrintingDetails,
    isEditingConfirmedByClient: Boolean(data.isEditingConfirmedByClient),
    isPrintingConfirmedByClient: Boolean(data.isPrintingConfirmedByClient),
    isDeliveryConfirmedByClient: Boolean(data.isDeliveryConfirmedByClient),
    statusHistory: Array.isArray(data.statusHistory) ? data.statusHistory : [],
  };
}
