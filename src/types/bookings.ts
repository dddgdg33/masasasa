export enum BookingStatus {
  BARU = 'Baru',
  TERKONFIRMASI = 'Terkonfirmasi',
  DITOLAK = 'Ditolak',
}

export interface BookingAddOn {
  id: string;
  name: string;
  price: number;
}

/**
 * Booking adalah entitas mandiri: pengajuan dari pengantin yang belum menjadi
 * proyek. Saat dikonfirmasi, sebuah `Project` dibuat dan ditautkan lewat
 * `projectId`; selama berstatus Baru/Ditolak, booking tidak menyentuh pipeline
 * produksi maupun daftar proyek.
 */
export interface Booking {
  id: string;
  clientId?: string;
  projectId?: string;
  leadId?: string;
  status: BookingStatus;
  projectName: string;
  clientName: string;
  projectType: string;
  packageId?: string;
  packageName: string;
  date: string;
  location: string;
  address?: string;
  totalCost: number;
  amountPaid: number;
  dpProofUrl?: string;
  durationSelection?: string;
  unitPrice?: number;
  promoCodeId?: string;
  discountAmount?: number;
  transportCost?: number;
  notes?: string;
  addOns: BookingAddOn[];
  additionalPackages: BookingAddOn[];
  completedDigitalItems: string[];
  source?: string;
  createdAt?: string;
  updatedAt?: string;
}
