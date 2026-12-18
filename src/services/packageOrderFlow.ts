import supabase from '../lib/supabaseClient';
import { PackageOrderFlowStep } from '../types';

const TABLE = 'package_order_flow';

function normalize(row: any): PackageOrderFlowStep {
  return {
    id: row.id,
    stepOrder: Number(row.step_order ?? 0),
    title: row.title ?? '',
    description: row.description ?? '',
    detailTitle: row.detail_title ?? '',
    detail: row.detail ?? '',
    createdAt: row.created_at ?? undefined,
    updatedAt: row.updated_at ?? undefined,
  };
}

function denormalize(obj: Partial<PackageOrderFlowStep>): any {
  return {
    ...(obj.stepOrder !== undefined ? { step_order: obj.stepOrder } : {}),
    ...(obj.title !== undefined ? { title: obj.title } : {}),
    ...(obj.description !== undefined ? { description: obj.description } : {}),
    ...(obj.detailTitle !== undefined ? { detail_title: obj.detailTitle } : {}),
    ...(obj.detail !== undefined ? { detail: obj.detail } : {}),
  };
}

export async function listPackageOrderFlow(): Promise<PackageOrderFlowStep[]> {
  const { data, error } = await supabase
    .from(TABLE)
    .select('*')
    .order('step_order', { ascending: true })
    .order('created_at', { ascending: true });
  if (error) throw error;
  return (data || []).map(normalize);
}

export async function createPackageOrderFlowStep(
  payload: Omit<PackageOrderFlowStep, 'id' | 'createdAt' | 'updatedAt'>,
): Promise<PackageOrderFlowStep> {
  const { data, error } = await supabase
    .from(TABLE)
    .insert([denormalize(payload)])
    .select('*')
    .single();
  if (error) throw error;
  return normalize(data);
}

export async function updatePackageOrderFlowStep(
  id: string,
  patch: Partial<PackageOrderFlowStep>,
): Promise<PackageOrderFlowStep> {
  const { data, error } = await supabase
    .from(TABLE)
    .update(denormalize(patch))
    .eq('id', id)
    .select('*')
    .single();
  if (error) throw error;
  return normalize(data);
}

export async function deletePackageOrderFlowStep(id: string): Promise<void> {
  const { error } = await supabase.from(TABLE).delete().eq('id', id);
  if (error) throw error;
}

export { normalize as normalizePackageOrderFlowRow };
