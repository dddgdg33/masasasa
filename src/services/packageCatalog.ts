import supabase from '../lib/supabaseClient';
import { PackageCatalogEntry } from '../types';
import { canonicalizeStorageAssetUrl, uploadImageDataUrl } from './storage';

const TABLE = 'package_catalog';

function toStringArray(value: unknown): string[] {
  if (Array.isArray(value)) {
    return value.map(item => String(item)).filter(item => item.trim().length > 0);
  }
  return [];
}

function normalize(row: any): PackageCatalogEntry {
  return {
    id: row.id,
    name: row.name ?? '',
    cardTitle: row.card_title ?? '',
    category: row.category ?? '',
    duration: row.duration ?? '',
    price: Number(row.price || 0),
    description: row.description ?? '',
    cardImages: toStringArray(row.card_images).map(url => canonicalizeStorageAssetUrl(url)),
    packageContents: toStringArray(row.package_contents),
    workSop: toStringArray(row.work_sop),
    region: row.region ?? undefined,
    sortOrder: Number(row.sort_order ?? 0),
    isPublished: row.is_published !== false,
    sourcePackageId: row.source_package_id ?? undefined,
    createdAt: row.created_at ?? undefined,
    updatedAt: row.updated_at ?? undefined,
  };
}

async function resolveImageList(images: string[] | undefined, folder: string): Promise<string[] | undefined> {
  if (images === undefined) return undefined;
  return Promise.all(
    images.map(async (image) => {
      if (image?.startsWith('data:image/')) {
        return uploadImageDataUrl(image, folder);
      }
      return image;
    }),
  );
}

function denormalize(obj: Partial<PackageCatalogEntry>): any {
  return {
    ...(obj.name !== undefined ? { name: obj.name } : {}),
    ...(obj.cardTitle !== undefined ? { card_title: obj.cardTitle } : {}),
    ...(obj.category !== undefined ? { category: obj.category } : {}),
    ...(obj.duration !== undefined ? { duration: obj.duration } : {}),
    ...(obj.price !== undefined ? { price: obj.price } : {}),
    ...(obj.description !== undefined ? { description: obj.description } : {}),
    ...(obj.cardImages !== undefined ? { card_images: obj.cardImages } : {}),
    ...(obj.packageContents !== undefined ? { package_contents: obj.packageContents } : {}),
    ...(obj.workSop !== undefined ? { work_sop: obj.workSop } : {}),
    ...(obj.region !== undefined ? { region: obj.region } : {}),
    ...(obj.sortOrder !== undefined ? { sort_order: obj.sortOrder } : {}),
    ...(obj.isPublished !== undefined ? { is_published: obj.isPublished } : {}),
    ...(obj.sourcePackageId !== undefined ? { source_package_id: obj.sourcePackageId } : {}),
  };
}

export async function listPackageCatalog(): Promise<PackageCatalogEntry[]> {
  const { data, error } = await supabase
    .from(TABLE)
    .select('*')
    .order('sort_order', { ascending: true })
    .order('created_at', { ascending: true });
  if (error) throw error;
  return (data || []).map(normalize);
}

export async function createPackageCatalogEntry(
  payload: Omit<PackageCatalogEntry, 'id' | 'createdAt' | 'updatedAt'>,
): Promise<PackageCatalogEntry> {
  const cardImages = await resolveImageList(payload.cardImages, 'package-catalog');
  const { data, error } = await supabase
    .from(TABLE)
    .insert([denormalize({ ...payload, cardImages })])
    .select('*')
    .single();
  if (error) throw error;
  return normalize(data);
}

export async function updatePackageCatalogEntry(
  id: string,
  patch: Partial<PackageCatalogEntry>,
): Promise<PackageCatalogEntry> {
  const cardImages = await resolveImageList(patch.cardImages, 'package-catalog');
  const { data, error } = await supabase
    .from(TABLE)
    .update(denormalize({ ...patch, cardImages }))
    .eq('id', id)
    .select('*')
    .single();
  if (error) throw error;
  return normalize(data);
}

export async function deletePackageCatalogEntry(id: string): Promise<void> {
  const { error } = await supabase.from(TABLE).delete().eq('id', id);
  if (error) throw error;
}

export { normalize as normalizePackageCatalogRow };
