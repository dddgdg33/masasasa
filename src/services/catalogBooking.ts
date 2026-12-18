import supabase from '../lib/supabaseClient';
import { PackageCatalogBookingSettings } from '../types';

const TABLE = 'package_catalog_booking';

function normalize(row: any): PackageCatalogBookingSettings {
  return {
    id: row.id,
    whatsappNumber: row.whatsapp_number ?? '',
    message: row.message ?? '',
    updatedAt: row.updated_at ?? undefined,
  };
}

export async function getCatalogBookingSettings(): Promise<PackageCatalogBookingSettings | null> {
  const { data, error } = await supabase.from(TABLE).select('*').limit(1).maybeSingle();
  if (error && error.code !== 'PGRST116') throw error;
  return data ? normalize(data) : null;
}

export async function saveCatalogBookingSettings(payload: {
  whatsappNumber: string;
  message: string;
}): Promise<PackageCatalogBookingSettings> {
  const existing = await getCatalogBookingSettings();
  if (existing?.id) {
    const { data, error } = await supabase
      .from(TABLE)
      .update({ whatsapp_number: payload.whatsappNumber, message: payload.message })
      .eq('id', existing.id)
      .select('*')
      .single();
    if (error) throw error;
    return normalize(data);
  }

  const { data, error } = await supabase
    .from(TABLE)
    .insert([{ whatsapp_number: payload.whatsappNumber, message: payload.message }])
    .select('*')
    .single();
  if (error) throw error;
  return normalize(data);
}

export { normalize as normalizeCatalogBookingRow };
