import supabase from '../lib/supabaseClient';
import { Profile, ProjectStatusConfig } from '../types';
import { MOBILE_UI_SCALE_DEFAULT, normalizeMobileUiScale } from '../utils/mobileUiScale';
import { canonicalizeStorageAssetUrls, uploadImageDataUrl, VENDOR_ASSETS_BUCKET } from './storage';

const TABLE = 'profiles';
const TEMPLATE_ENVELOPE_KEYS = [
  'bookingFormTemplate',
  'chatTemplates',
  'billingTemplates',
  'invoiceShareTemplate',
  'receiptShareTemplate',
  'expenseShareTemplate',
  'portalShareTemplate',
] as const;

type ProfilePublicPageConfig = NonNullable<Profile['publicPageConfig']>;

interface ProfileRow extends Record<string, unknown> {
  id: string;
  admin_user_id?: string | null;
  full_name?: string | null;
  email?: string | null;
  phone?: string | null;
  company_name?: string | null;
  website?: string | null;
  instagram?: string | null;
  tiktok?: string | null;
  facebook?: string | null;
  youtube?: string | null;
  secondary_phone?: string | null;
  address?: string | null;
  bank_account?: string | null;
  authorized_signer?: string | null;
  id_number?: string | null;
  bio?: string | null;
  income_categories?: string[] | null;
  expense_categories?: string[] | null;
  project_types?: string[] | null;
  event_types?: string[] | null;
  asset_categories?: string[] | null;
  sop_categories?: string[] | null;
  package_categories?: string[] | null;
  lead_sources?: string[] | null;
  project_status_config?: ProjectStatusConfig[] | null;
  notification_settings?: Record<string, unknown> | null;
  security_settings?: Record<string, unknown> | null;
  briefing_template?: string | null;
  terms_and_conditions?: string | null;
  logo_base64?: string | null;
  signature_base64?: string | null;
  brand_color?: string | null;
  public_page_config?: Partial<ProfilePublicPageConfig> | null;
  public_page_template?: ProfilePublicPageConfig['template'] | null;
  public_page_title?: string | null;
  public_page_introduction?: string | null;
  package_share_template?: string | null;
  booking_form_template?: unknown;
  chat_templates?: Profile['chatTemplates'] | null;
  mobile_ui_scale?: number | string | null;
}

function asJsonObject<T = Record<string, unknown>>(value: unknown): T | null {
  if (!value) return null;
  if (typeof value === 'object') return value as T;
  if (typeof value === 'string') {
    try { return JSON.parse(value) as T; } catch { return null; }
  }
  return null;
}

function getTemplateEnvelope(value: unknown): Record<string, unknown> | null {
  const parsed = asJsonObject<Record<string, unknown>>(value);
  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return null;
  return TEMPLATE_ENVELOPE_KEYS.some(key => key in parsed) ? parsed : null;
}

function fromRow(rawRow: ProfileRow): Profile {
  const row = canonicalizeStorageAssetUrls(rawRow) as ProfileRow;
  const templateEnvelope = getTemplateEnvelope(row.booking_form_template);
  return {
    id: row.id,
    adminUserId: row.admin_user_id || '',
    fullName: row.full_name || '',
    email: row.email || '',
    phone: row.phone || '',
    companyName: row.company_name || '',
    website: row.website || '',
    instagram: row.public_page_config?.socialMedia?.instagram || row.instagram || undefined,
    tiktok: row.public_page_config?.socialMedia?.tiktok || row.tiktok || undefined,
    facebook: row.public_page_config?.socialMedia?.facebook || row.facebook || undefined,
    youtube: row.public_page_config?.socialMedia?.youtube || row.youtube || undefined,
    secondaryPhone: row.public_page_config?.secondaryPhone || row.secondary_phone || undefined,
    address: row.address || '',
    bankAccount: row.bank_account || '',
    authorizedSigner: row.authorized_signer || '',
    idNumber: row.id_number || undefined,
    bio: row.bio || '',
    incomeCategories: row.income_categories || [],
    expenseCategories: row.expense_categories || [],
    projectTypes: row.project_types || [],
    eventTypes: row.event_types || [],
    assetCategories: row.asset_categories || [],
    sopCategories: row.sop_categories || [],
    packageCategories: row.package_categories || [],
    leadSources: row.lead_sources || [],
    projectStatusConfig: (row.project_status_config || []) as ProjectStatusConfig[],
    notificationSettings: row.notification_settings && typeof row.notification_settings === 'object'
      ? { newProject: !!row.notification_settings.newProject, paymentConfirmation: !!row.notification_settings.paymentConfirmation, deadlineReminder: !!row.notification_settings.deadlineReminder }
      : { newProject: true, paymentConfirmation: true, deadlineReminder: true },
    securitySettings: row.security_settings && typeof row.security_settings === 'object'
      ? { twoFactorEnabled: !!row.security_settings.twoFactorEnabled }
      : { twoFactorEnabled: false },
    briefingTemplate: row.briefing_template || '',
    termsAndConditions: row.terms_and_conditions || undefined,
    logoBase64: row.logo_base64 || undefined,
    signatureBase64: row.signature_base64 || undefined,
    brandColor: row.brand_color || undefined,
    publicPageConfig: row.public_page_config ? {
      template: row.public_page_config.template || 'classic',
      title: row.public_page_config.title || 'MASSA.PHOTO',
      introduction: row.public_page_config.introduction || '',
      galleryImages: row.public_page_config.galleryImages || [],
      heroGalleryImages: row.public_page_config.heroGalleryImages || [],
      backgroundImages: row.public_page_config.backgroundImages || {},
      pricelistPdfUrl: row.public_page_config.pricelistPdfUrl || undefined,
      regionPricelists: row.public_page_config.regionPricelists || undefined,
      weddingWorkflow: row.public_page_config.weddingWorkflow || undefined,
      smallEventWorkflow: row.public_page_config.smallEventWorkflow || undefined,
      workflows: row.public_page_config.workflows || undefined,
      packageTerms: row.public_page_config.packageTerms || undefined,
      packageRegions: row.public_page_config.packageRegions || undefined,
      packageOrder: row.public_page_config.packageOrder || undefined,
      addOnOrder: row.public_page_config.addOnOrder || undefined,
      socialMedia: row.public_page_config.socialMedia || undefined,
      secondaryPhone: row.public_page_config.secondaryPhone || undefined,
    } : {
      template: (row.public_page_template || 'classic') as ProfilePublicPageConfig['template'],
      title: row.public_page_title || 'MASSA.PHOTO',
      introduction: row.public_page_introduction || '',
      galleryImages: [],
      heroGalleryImages: [],
      backgroundImages: {},
      pricelistPdfUrl: undefined,
      regionPricelists: undefined,
      weddingWorkflow: undefined,
      smallEventWorkflow: undefined,
      workflows: undefined,
      packageTerms: undefined,
      packageRegions: undefined,
      packageOrder: undefined,
      addOnOrder: undefined,
      socialMedia: undefined,
      secondaryPhone: undefined,
    },
    packageShareTemplate: row.package_share_template || undefined,
    bookingFormTemplate: templateEnvelope
      ? (typeof templateEnvelope.bookingFormTemplate === 'string' ? templateEnvelope.bookingFormTemplate : undefined)
      : (row.booking_form_template || undefined),
    // Prefer dedicated column; else, fallback to booking_form_template JSON envelope { chatTemplates: [...] }
    chatTemplates: row.chat_templates || (templateEnvelope?.chatTemplates ?? []),
    billingTemplates: templateEnvelope?.billingTemplates ?? undefined,
    invoiceShareTemplate: templateEnvelope?.invoiceShareTemplate ?? undefined,
    receiptShareTemplate: templateEnvelope?.receiptShareTemplate ?? undefined,
    expenseShareTemplate: templateEnvelope?.expenseShareTemplate ?? undefined,
    portalShareTemplate: templateEnvelope?.portalShareTemplate ?? undefined,
    mobileUiScale: (row.mobile_ui_scale !== null && row.mobile_ui_scale !== undefined)
      ? normalizeMobileUiScale(Number(row.mobile_ui_scale))
      : MOBILE_UI_SCALE_DEFAULT,
  } as Profile;
}

function toRow(p: Partial<Profile>): Record<string, unknown> {
  return {
    ...(p.adminUserId !== undefined ? { admin_user_id: p.adminUserId } : {}),
    ...(p.fullName !== undefined ? { full_name: p.fullName } : {}),
    ...(p.email !== undefined ? { email: p.email } : {}),
    ...(p.phone !== undefined ? { phone: p.phone } : {}),
    ...(p.companyName !== undefined ? { company_name: p.companyName } : {}),
    ...(p.website !== undefined ? { website: p.website } : {}),
    ...(p.address !== undefined ? { address: p.address } : {}),
    ...(p.bankAccount !== undefined ? { bank_account: p.bankAccount } : {}),
    ...(p.authorizedSigner !== undefined ? { authorized_signer: p.authorizedSigner } : {}),
    ...(p.idNumber !== undefined ? { id_number: p.idNumber } : {}),
    ...(p.bio !== undefined ? { bio: p.bio } : {}),
    ...(p.incomeCategories !== undefined ? { income_categories: p.incomeCategories } : {}),
    ...(p.expenseCategories !== undefined ? { expense_categories: p.expenseCategories } : {}),
    ...(p.projectTypes !== undefined ? { project_types: p.projectTypes } : {}),
    ...(p.eventTypes !== undefined ? { event_types: p.eventTypes } : {}),
    ...(p.assetCategories !== undefined ? { asset_categories: p.assetCategories } : {}),
    ...(p.sopCategories !== undefined ? { sop_categories: p.sopCategories } : {}),
    ...(p.packageCategories !== undefined ? { package_categories: p.packageCategories } : {}),
    ...(p.leadSources !== undefined ? { lead_sources: p.leadSources } : {}),
    ...(p.termsAndConditions !== undefined ? { terms_and_conditions: p.termsAndConditions } : {}),
    ...(p.logoBase64 !== undefined ? { logo_base64: p.logoBase64 || null } : {}),
    ...(p.signatureBase64 !== undefined ? { signature_base64: p.signatureBase64 || null } : {}),
    ...(p.instagram !== undefined ? { instagram: p.instagram } : {}),
    ...(p.brandColor !== undefined ? { brand_color: p.brandColor } : {}),
    ...(p.publicPageConfig !== undefined ? {
      // Only write to JSONB column that actually exists in the current schema
      public_page_config: p.publicPageConfig,
    } : {}),
    ...(p.projectStatusConfig !== undefined ? { project_status_config: p.projectStatusConfig } : {}),
    ...(p.packageShareTemplate !== undefined ? { package_share_template: p.packageShareTemplate } : {}),
    ...(p.bookingFormTemplate !== undefined ? { booking_form_template: p.bookingFormTemplate } : {}),
    ...(p.briefingTemplate !== undefined ? { briefing_template: p.briefingTemplate } : {}),
    ...(p.notificationSettings !== undefined ? { notification_settings: p.notificationSettings } : {}),
    ...(p.securitySettings !== undefined ? { security_settings: p.securitySettings } : {}),
    ...(p.chatTemplates !== undefined ? { chat_templates: p.chatTemplates } : {}),
    ...(p.mobileUiScale !== undefined
      ? { mobile_ui_scale: normalizeMobileUiScale(p.mobileUiScale) }
      : {}),
  };
}

export async function getProfile(): Promise<Profile | null> {
  const { data, error } = await supabase.from(TABLE).select('*').limit(1).maybeSingle();
  if (error && error.code !== 'PGRST116') throw error;
  return data ? fromRow(data) : null;
}

/**
 * Public booking and document pages need business identity and selected public
 * settings only. Keep admin-only settings/templates out of their REST payload.
 */
export async function getPublicProfile(): Promise<Profile | null> {
  const { data, error } = await supabase
    .from(TABLE)
    .select('id,full_name,email,phone,company_name,website,instagram,address,bank_account,authorized_signer,bio,project_types,terms_and_conditions,logo_base64,signature_base64,brand_color,public_page_config')
    .limit(1)
    .maybeSingle();

  if (error && error.code !== 'PGRST116') throw error;
  return data ? fromRow(data) : null;
}

/** Contact-only public details should not download settings or signature images. */
export async function getPublicContactProfile(): Promise<Profile | null> {
  const { data, error } = await supabase
    .from(TABLE)
    .select('id,phone')
    .limit(1)
    .maybeSingle();

  if (error && error.code !== 'PGRST116') throw error;
  return data ? fromRow(data) : null;
}

/**
 * Payload Realtime `profiles` sudah memuat seluruh kolom baris terbaru, jadi
 * cache bisa langsung ditambal tanpa menarik ulang kolom besar (logo base64
 * dan public_page_config) yang ada di baris ini.
 */
export function normalizeProfileRow(row: ProfileRow): Profile {
  return fromRow(row);
}

/**
 * Hanya kolom yang benar-benar berubah dibanding profil tersimpan.
 * Mengirim seluruh objek profile berarti menulis ulang logo base64 (ratusan KB)
 * dan public_page_config setiap kali satu teks diedit.
 */
export function buildProfilePatch(
  saved: Partial<Profile> | null | undefined,
  next: Partial<Profile> & { id?: string },
): Partial<Profile> & { id?: string } {
  const patch: Record<string, unknown> = { id: next.id ?? saved?.id };
  if (!saved) return patch as Partial<Profile> & { id?: string };
  const savedRecord = saved as Record<string, unknown>;
  const nextRecord = next as Record<string, unknown>;
  Object.keys(nextRecord).forEach(key => {
    if (key === 'id') return;
    const value = nextRecord[key];
    if (value === undefined) return;
    if (isSameProfileValue(savedRecord[key], value)) return;
    patch[key] = value;
  });
  return patch as Partial<Profile> & { id?: string };
}

function isSameProfileValue(a: unknown, b: unknown): boolean {
  if (a === b) return true;
  if (a == null || b == null) return false;
  if (typeof a === 'object' && typeof b === 'object') {
    try {
      return JSON.stringify(a) === JSON.stringify(b);
    } catch {
      return false;
    }
  }
  return false;
}

export async function upsertProfile(input: Partial<Profile> & { id?: string }): Promise<Profile> {  // Declare payload variable at function scope
  for (const field of ['logoBase64', 'signatureBase64'] as const) {
    const value = input[field];
    if (typeof value === 'string' && value.startsWith('data:image/')) {
      input = { ...input, [field]: await uploadImageDataUrl(value, 'profile-assets', VENDOR_ASSETS_BUCKET) };
    }
  }

  let bookingFormTemplatePayload: string | undefined = undefined;

  // If any of the templates are provided, merge into booking_form_template JSON envelope
  if (
    input.chatTemplates !== undefined ||
    input.bookingFormTemplate !== undefined ||
    input.billingTemplates !== undefined ||
    input.invoiceShareTemplate !== undefined ||
    input.receiptShareTemplate !== undefined ||
    input.expenseShareTemplate !== undefined ||
    input.portalShareTemplate !== undefined
  ) {
    let existingEnvelope: Record<string, unknown> = {};
    const hasCompleteEnvelope = TEMPLATE_ENVELOPE_KEYS.every(key =>
      Object.prototype.hasOwnProperty.call(input, key),
    );
    if (hasCompleteEnvelope) {
      existingEnvelope = Object.fromEntries(
        TEMPLATE_ENVELOPE_KEYS
          .filter(key => input[key] !== undefined)
          .map(key => [key, input[key]]),
      );
    } else if (input.id) {
      const { data: current, error: readError } = await supabase
        .from(TABLE)
        .select('booking_form_template')
        .eq('id', input.id)
        .maybeSingle();
      if (readError) throw readError;
      const parsed = getTemplateEnvelope(current?.booking_form_template);
      if (parsed) {
        existingEnvelope = parsed;
      } else if (typeof current?.booking_form_template === 'string' && current.booking_form_template) {
        existingEnvelope = { bookingFormTemplate: current.booking_form_template };
      }
    }
    const merged: Record<string, unknown> = { ...existingEnvelope };
    if (input.bookingFormTemplate !== undefined) merged.bookingFormTemplate = input.bookingFormTemplate;
    if (input.chatTemplates !== undefined) merged.chatTemplates = input.chatTemplates;
    if (input.billingTemplates !== undefined) merged.billingTemplates = input.billingTemplates;
    if (input.invoiceShareTemplate !== undefined) merged.invoiceShareTemplate = input.invoiceShareTemplate;
    if (input.receiptShareTemplate !== undefined) merged.receiptShareTemplate = input.receiptShareTemplate;
    if (input.expenseShareTemplate !== undefined) merged.expenseShareTemplate = input.expenseShareTemplate;
    if (input.portalShareTemplate !== undefined) merged.portalShareTemplate = input.portalShareTemplate;

    bookingFormTemplatePayload = JSON.stringify(merged);
  }

  let publicPageConfigPayload = input.publicPageConfig;
  const hasSocialOrExtra = (
    input.instagram !== undefined ||
    input.tiktok !== undefined ||
    input.facebook !== undefined ||
    input.youtube !== undefined ||
    input.secondaryPhone !== undefined
  );

  if (hasSocialOrExtra) {
    let existingConfig: Partial<ProfilePublicPageConfig> = input.publicPageConfig ? { ...input.publicPageConfig } : {};
    if (!input.publicPageConfig && input.id) {
      try {
        const { data: current } = await supabase
          .from(TABLE)
          .select('public_page_config')
          .eq('id', input.id)
          .maybeSingle();
        if (current?.public_page_config && typeof current.public_page_config === 'object') {
          existingConfig = { ...current.public_page_config };
        }
      } catch (err) {
        console.warn('[ProfileService] Failed to fetch existing public_page_config:', err);
      }
    }
    const existingSocial = existingConfig.socialMedia || {};
    publicPageConfigPayload = {
      ...existingConfig,
      template: existingConfig.template || 'classic',
      socialMedia: {
        ...existingSocial,
        ...(input.instagram !== undefined ? { instagram: input.instagram } : {}),
        ...(input.tiktok !== undefined ? { tiktok: input.tiktok } : {}),
        ...(input.facebook !== undefined ? { facebook: input.facebook } : {}),
        ...(input.youtube !== undefined ? { youtube: input.youtube } : {}),
      },
      ...(input.secondaryPhone !== undefined ? { secondaryPhone: input.secondaryPhone } : (existingConfig.secondaryPhone !== undefined ? { secondaryPhone: existingConfig.secondaryPhone } : {})),
    } as ProfilePublicPageConfig;
  }

  const row = toRow({
    ...input,
    bookingFormTemplate: bookingFormTemplatePayload ?? input.bookingFormTemplate,
    ...(publicPageConfigPayload !== undefined ? { publicPageConfig: publicPageConfigPayload } : {}),
  } as Partial<Profile>);
  if (!input.id && !row.admin_user_id) {
    const { data, error } = await supabase.auth.getUser();
    if (error) throw error;
    if (!data.user) throw new Error('Sesi autentikasi tidak ditemukan.');
    row.admin_user_id = data.user.id;
  }
  if (input.id) {
    // Jika tidak ada kolom yang berubah (misalnya user menekan simpan tanpa mengubah input),
    // jangan panggil update({}) karena PostgREST akan mengembalikan 0 baris dan memicu error 406.
    if (Object.keys(row).length === 0) {
      const { data: existing, error: fetchErr } = await supabase
        .from(TABLE)
        .select('*')
        .eq('id', input.id)
        .maybeSingle();
      if (fetchErr) throw fetchErr;
      if (existing) return fromRow(existing);
      const current = await getProfile();
      if (current) return current;
      throw new Error('Profil tidak ditemukan.');
    }

    const query = supabase
      .from(TABLE)
      .update(row)
      .eq('id', input.id)
      .select('*');

    type SingleQuery = {
      maybeSingle?: () => Promise<{ data: ProfileRow | null; error: { code?: string } | null }>;
      single: () => Promise<{ data: ProfileRow | null; error: { code?: string } | null }>;
    };
    const typedQuery = query as unknown as SingleQuery;
    const { data, error } = typeof typedQuery.maybeSingle === 'function'
      ? await typedQuery.maybeSingle()
      : await typedQuery.single();

    if (error) {
      if (error.code === 'PGRST116') {
        const current = await getProfile();
        if (current) return current;
      }
      throw error;
    }
    if (!data) {
      const current = await getProfile();
      if (current) return current;
      throw new Error('Profil tidak ditemukan atau Anda tidak memiliki akses untuk mengubahnya.');
    }
    return fromRow(data);
  } else {
    const { data, error } = await supabase.from(TABLE).insert(row).select('*').single();
    if (error) throw error;
    return fromRow(data);
  }
}

async function updateProfile(patch: Partial<Profile>): Promise<Profile> {
  const profile = await getProfile();
  if (!profile) throw new Error('Profile tidak ditemukan');

  return upsertProfile({ ...profile, ...patch });
}
