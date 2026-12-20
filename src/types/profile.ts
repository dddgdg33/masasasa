import type { ProjectStatusConfig } from './projects';
import type { PackageTermItem, RegionPricelistPdf, WorkflowItem } from './packages';

export interface ChatTemplate {
  id: string;
  title: string;
  template: string;
}

export interface NotificationSettings {
  newProject: boolean;
  paymentConfirmation: boolean;
  deadlineReminder: boolean;
}

export interface SecuritySettings {
  twoFactorEnabled: boolean;
}

export interface PublicPageConfig {
  template: 'classic' | 'modern' | 'gallery';
  title: string;
  introduction: string;
  galleryImages: string[]; // Array of base64 image strings or Supabase Storage URLs
  heroGalleryImages?: string[]; // Wide 1920 x 1018 photos shown above the pricelist gallery
  backgroundImages?: {
    clientDetail?: string;
    eventDetail?: string;
    bookingForm?: string;
    portalPengantin?: string;
    leadForm?: string;
  };
  pricelistPdfUrl?: string; // URL untuk PDF pricelist yang di-upload (legacy single)
  regionPricelists?: RegionPricelistPdf[]; // CRUD Pricelist PDF per wilayah/daerah
  weddingWorkflow?: {
    title: string;
    timeline: string[];
  };
  smallEventWorkflow?: {
    title: string;
    timeline: string[];
  };
  workflows?: WorkflowItem[]; // Dynamic CRUD workflows for public page & package catalog
  packageTerms?: PackageTermItem[]; // Dynamic CRUD terms and conditions for packages
  packageRegions?: string[]; // Managed region tags used to group catalog packages and add-ons
  packageOrder?: string[]; // Ordered array of package IDs for display ordering
  addOnOrder?: string[]; // Ordered array of add-on IDs for display ordering
  socialMedia?: {
    instagram?: string;
    tiktok?: string;
    facebook?: string;
    youtube?: string;
    whatsapp?: string;
  };
  secondaryPhone?: string;
}

export interface Profile {
  id: string;
  adminUserId: string;
  fullName: string;
  email: string;
  phone: string;
  companyName: string;
  website: string;
  instagram?: string;
  tiktok?: string;
  facebook?: string;
  youtube?: string;
  secondaryPhone?: string;
  address: string;
  bankAccount: string;
  authorizedSigner: string;
  idNumber?: string;
  bio: string;
  incomeCategories: string[];
  expenseCategories: string[];
  projectTypes: string[];
  eventTypes: string[];
  assetCategories: string[];
  sopCategories: string[];
  packageCategories: string[];
  leadSources: string[];
  projectStatusConfig: ProjectStatusConfig[];
  notificationSettings: NotificationSettings;
  securitySettings: SecuritySettings;
  briefingTemplate: string;
  termsAndConditions?: string;
  logoBase64?: string;
  signatureBase64?: string;
  brandColor?: string;
  publicPageConfig: PublicPageConfig;
  packageShareTemplate?: string;
  bookingFormTemplate?: string;
  chatTemplates?: ChatTemplate[];
  billingTemplates?: ChatTemplate[];
  invoiceShareTemplate?: string;
  receiptShareTemplate?: string;
  expenseShareTemplate?: string;
  portalShareTemplate?: string;
  mobileUiScale?: number;
}
