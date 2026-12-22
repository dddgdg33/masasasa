export enum ClientStatus {
  LEAD = 'Calon Pengantin',
  ACTIVE = 'Aktif',
  INACTIVE = 'Tidak Aktif',
  LOST = 'Hilang',
}

export enum ClientType {
  DIRECT = 'Langsung',
  VENDOR = 'Vendor',
}

export enum LeadStatus {
  DISCUSSION = 'Sedang Diskusi',
  FOLLOW_UP = 'Menunggu Follow Up',
  CONVERTED = 'Dikonversi',
  REJECTED = 'Ditolak',
}

export enum ContactChannel {
  WHATSAPP = 'WhatsApp',
  INSTAGRAM = 'Instagram',
  WEBSITE = 'Website',
  PHONE = 'Telepon',
  REFERRAL = 'Referensi',
  SUGGESTION_FORM = 'Form Saran',
  OTHER = 'Lainnya',
}

export interface Lead {
  id: string;
  name: string;
  contactChannel: ContactChannel;
  location: string;
  status: LeadStatus;
  date: string; // ISO date string of contact
  notes?: string;
  whatsapp?: string;
  address?: string;
  eventDate?: string; // Planned wedding event date
  convertedClientId?: string; // Relasi ke Client hasil konversi
  convertedProjectId?: string; // Relasi ke Project hasil konversi
  createdAt?: string;
  updatedAt?: string;
}

export interface Client {
  id: string;
  name: string;
  avatarUrl?: string;
  email: string;
  phone: string;
  whatsapp?: string;
  since: string;
  instagram?: string;
  status: ClientStatus;
  clientType: ClientType;
  lastContact: string; // ISO Date String
  portalAccessId: string;
  address?: string;
  homeAddress?: string; // Alamat rumah pengantin untuk pengiriman cetakan
  createdAt?: string;
  updatedAt?: string;
}
