import type React from 'react';
import type { Client, Lead } from './clients';
import type { Booking } from './bookings';
import type { Card, FinancialPocket, PromoCode, Transaction } from './finance';
import type { AddOn, Package } from './packages';
import type { Profile } from './profile';
import type { Project } from './projects';

export type NavigationAction = {
  type: string;
  id?: string;
  tab?: 'info' | 'project' | 'payment' | 'invoice';
};

export interface Notification {
  id: string;
  title: string;
  message: string;
  timestamp: string; // ISO date string
  isRead: boolean;
  icon: 'lead' | 'deadline' | 'feedback' | 'payment' | 'completed' | 'comment';
  link?: {
    view: ViewType;
    action?: NavigationAction;
  };
}

export interface PushSubscriptionRecord {
  id?: string;
  user_id?: string;
  vendor_id: string;
  endpoint: string;
  p256dh: string;
  auth: string;
  user_agent?: string;
  device_type?: 'ios' | 'android' | 'desktop' | 'safari_mac' | 'other';
  is_active?: boolean;
  created_at?: string;
  updated_at?: string;
}

export interface PushNotificationPayload {
  vendor_id: string;
  title: string;
  message: string;
  user_id?: string;
  event_type?: 'login';
  url?: string;
  icon?: string;
  tag?: string;
}

export enum ViewType {
  HOMEPAGE = 'Homepage',
  DASHBOARD = 'Dashboard',
  'Calon Pengantin' = 'Calon Pengantin',
  BOOKING = 'Booking',
  CLIENTS = 'Manajemen Pengantin',
  PROJECTS = 'Proyek',
  FINANCE = 'Keuangan',
  CALENDAR = 'Kalender',
  CLIENT_REPORTS = 'Laporan Pengantin',
  PACKAGES = 'Input Package',
  PROMO_CODES = 'Kode Promo',
  ASSETS = 'Manajemen Aset',
  SOCIAL_MEDIA_PLANNER = 'Perencana Media Sosial',
  MARKETING = 'Marketing',
  GALLERY = 'Pricelist Upload',
  SETTINGS = 'Pengaturan',
  VENDOR_PROFILE = 'Profil Vendor',
  BIO_LINKS = 'Link Publik',
  TEAM = 'Tim / Vendor',
  INVOICES = 'Daftar Invoice',
}

export enum PerformanceNoteType {
  PRAISE = 'Pujian',
  CONCERN = 'Perhatian',
  LATE_DEADLINE = 'Keterlambatan Deadline',
  GENERAL = 'Umum',
}

export enum SatisfactionLevel {
  VERY_SATISFIED = 'Sangat Puas',
  SATISFIED = 'Puas',
  NEUTRAL = 'Biasa Saja',
  UNSATISFIED = 'Tidak Puas',
}

interface PerformanceNote {
  id: string;
  date: string; // ISO date string
  note: string;
  type: PerformanceNoteType;
}

export interface User {
  id: string;
  email: string;
  password: string;
  fullName: string;
  companyName?: string;
  role: 'Admin' | 'Member' | 'Kasir';
  permissions?: ViewType[];
  restrictedCards?: string[]; // IDs of cards that user cannot access
}

export interface ClientFeedback {
  id: string;
  clientName: string;
  satisfaction: SatisfactionLevel;
  rating: number; // 1-5
  feedback: string;
  date: string; // ISO date string
}

export interface VendorData {
  clients: Client[];
  projects: Project[];
  transactions: Transaction[];
  pockets: FinancialPocket[];
  profile: Profile;
  leads: Lead[];
  cards: Card[];
  clientFeedback: ClientFeedback[];
  notifications: Notification[];
  promoCodes: PromoCode[];
  packages: Package[];
  addOns: AddOn[];
}

// --- Component Prop Interfaces ---

export interface PublicBookingFormProps {
  setClients: React.Dispatch<React.SetStateAction<Client[]>>;
  setProjects: React.Dispatch<React.SetStateAction<Project[]>>;
  setBookings: React.Dispatch<React.SetStateAction<Booking[]>>;
  setTransactions: React.Dispatch<React.SetStateAction<Transaction[]>>;
  setCards: React.Dispatch<React.SetStateAction<Card[]>>;
  setPockets: React.Dispatch<React.SetStateAction<FinancialPocket[]>>;
  setPromoCodes: React.Dispatch<React.SetStateAction<PromoCode[]>>;
  setLeads: React.Dispatch<React.SetStateAction<Lead[]>>;
  showNotification: (message: string) => void;
  userProfile: Profile;
  packages: Package[];
  addOns: AddOn[];
  cards: Card[];
  pockets: FinancialPocket[];
  promoCodes: PromoCode[];
  leads: Lead[];
  addNotification: (notification: Omit<Notification, 'id' | 'timestamp' | 'isRead'>) => void;
}

export interface PublicLeadFormProps {
  setLeads: React.Dispatch<React.SetStateAction<Lead[]>>;
  userProfile: Profile;
  showNotification: (message: string) => void;
  addNotification: (notification: Omit<Notification, 'id' | 'timestamp' | 'isRead'>) => void;
}

export interface ClientPortalProps {
  accessId: string;
  clients: Client[];
  projects: Project[];
  transactions: Transaction[];
  setClientFeedback: React.Dispatch<React.SetStateAction<ClientFeedback[]>>;
  showNotification: (message: string) => void;
  userProfile: Profile;
  packages: Package[];
  onClientSubStatusConfirmation: (projectId: string, subStatusName: string, note: string) => void;
}
