import supabase from '../lib/supabaseClient';
import { PackageCatalogHeroImage } from '../types';
import { canonicalizeStorageAssetUrl } from './storage';

const TABLE = 'package_catalog_hero';

function normalize(row: any): PackageCatalogHeroImage {
  return {
    id: row.id,
    imageUrl: canonicalizeStorageAssetUrl(row.image_url ?? ''),
    sortOrder: Number(row.sort_order ?? 0),
    createdAt: row.created_at ?? undefined,
    updatedAt: row.updated_at ?? undefined,
  };
}

export async function listCatalogHeroImages(): Promise<PackageCatalogHeroImage[]> {
  const { data, error } = await supabase
    .from(TABLE)
    .select('*')
    .order('sort_order', { ascending: true })
    .order('created_at', { ascending: true });
  if (error) throw error;
  return (data || []).map(normalize);
}

export async function createCatalogHeroImage(payload: {
  imageUrl: string;
  sortOrder: number;
}): Promise<PackageCatalogHeroImage> {
  const { data, error } = await supabase
    .from(TABLE)
    .insert([{ image_url: payload.imageUrl, sort_order: payload.sortOrder }])
    .select('*')
    .single();
  if (error) throw error;
  return normalize(data);
}

export async function updateCatalogHeroImage(
  id: string,
  patch: { imageUrl?: string; sortOrder?: number },
): Promise<PackageCatalogHeroImage> {
  const { data, error } = await supabase
    .from(TABLE)
    .update({
      ...(patch.imageUrl !== undefined ? { image_url: patch.imageUrl } : {}),
      ...(patch.sortOrder !== undefined ? { sort_order: patch.sortOrder } : {}),
    })
    .eq('id', id)
    .select('*')
    .single();
  if (error) throw error;
  return normalize(data);
}

export async function deleteCatalogHeroImage(id: string): Promise<void> {
  const { error } = await supabase.from(TABLE).delete().eq('id', id);
  if (error) throw error;
}

export { normalize as normalizeCatalogHeroRow };
