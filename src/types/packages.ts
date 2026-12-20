// Supported regions for packages and public booking links
export type Region = string; // allow custom region values; REGIONS below are suggestions

export const REGIONS: { value: Region; label: string }[] = [
  { value: 'vendor', label: 'Vendor' },
  { value: 'jabodetabek', label: 'Jabodetabek' },
  { value: 'banten', label: 'Banten' },
];

export interface PhysicalItem {
  name: string;
  price: number;
}

// Optional per-duration pricing for packages
export interface DurationOption {
  label: string; // e.g., '2 Jam', '4 Jam', '8 Jam', 'Full Day'
  price: number;
  default?: boolean; // optional flag for default selection/display
  // Optional: per-option details (overrides package-level when set)
  photographers?: string;
  videographers?: string;
  processingTime?: string;
  digitalItems?: string[];
  physicalItems?: PhysicalItem[];
}

export interface Package {
  id: string;
  name: string;
  price: number;
  category: string;
  // Optional: operational region for this package
  region?: Region;
  physicalItems: PhysicalItem[];
  digitalItems: string[];
  processingTime: string;
  defaultPrintingCost?: number;
  defaultTransportCost?: number;
  photographers?: string;
  videographers?: string;
  coverImages?: string[]; // array of base64 image strings (max 10)
  // Optional: flexible duration-based pricing options
  durationOptions?: DurationOption[];
}

export interface AddOn {
  id: string;
  name: string;
  price: number;
  region?: Region; // optional region scoping for add-ons
  durationSelection?: string; // selected duration when this item is an additional package
}

export interface WorkflowItem {
  id: string;
  title: string;
  timeline: string[];
  description?: string;
}

export interface PackageTermItem {
  id: string;
  title: string;
  items: string[];
}

export interface RegionPricelistPdf {
  id: string;
  region: string; // e.g. 'banten', 'jabodetabek', 'vendor'
  regionLabel?: string;
  title: string; // e.g. 'Pricelist Wilayah Banten 2025'
  pdfUrl: string; // base64 or URL
  fileName?: string;
  fileSize?: string;
  buttonLabel?: string; // Teks khusus untuk tombol download PDF di halaman publik
  updatedAt?: string;
}
