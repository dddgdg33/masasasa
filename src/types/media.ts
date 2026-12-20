export interface GalleryImage {
  id: string;
  url: string;
  thumbnailUrl?: string;
  caption?: string;
  uploadedAt: string;
}

export interface Gallery {
  id: string;
  user_id: string;
  title: string;
  region: string;
  description?: string;
  is_public: boolean;
  public_id: string;
  // Optional: custom booking link to be shown on the public gallery page
  booking_link?: string;
  cover_image_url?: string;
  pdf_url?: string;
  pdf_name?: string;
  images: GalleryImage[];
  created_at: string;
  updated_at?: string;
}

export interface PortfolioImage {
  id: string;
  url: string;
  uploadedAt?: string;
  caption?: string;
}

export interface VendorPortfolio {
  id: string;
  user_id: string;
  title: string;
  category: string;
  cover_image_url?: string;
  youtube_url?: string;
  images: PortfolioImage[];
  created_at: string;
  updated_at?: string;
}

export enum PostType {
  }

export enum PostStatus {
  }

export interface SocialMediaPost {
  id: string;
  projectId: string;
  clientName: string;
  postType: PostType;
  platform: 'Instagram' | 'TikTok' | 'Website';
  scheduledDate: string; // ISO date string
  caption: string;
  mediaUrl?: string; // Link to the image/video in GDrive
  status: PostStatus;
  notes?: string;
}

export interface VendorProfileFaq {
  id: string;
  question: string;
  answer: string;
}

export interface VendorProfilePartner {
  id: string;
  name: string;
  logo_url: string;
}

export interface VendorProfileVideo {
  id: string;
  title: string;
  url: string;
}

export interface VendorProfile {
  id: string;
  hero_title: string;
  hero_subtitle: string;
  hero_image_url?: string;
  hero_images?: string[];
  page_banner_title?: string;
  page_banner_subtitle?: string;
  page_banner_image_url?: string;
  whatsapp_number: string;
  info_images: string[]; // URLs of info images
  faqs?: VendorProfileFaq[];
  partners?: VendorProfilePartner[];
  videos?: VendorProfileVideo[];
  created_at: string;
  updated_at: string;
}

export interface BioLink {
  id: string;
  title: string;
  url: string;
}

export interface BioLinkPage {
  id: string;
  slug: string;
  title: string;
  subtitle: string;
  whatsapp_number: string;
  whatsapp_label: string;
  avatar_url: string;
  cover_url: string;
  links: BioLink[];
  is_published: boolean;
  is_primary?: boolean;
  updated_at: string;
}
