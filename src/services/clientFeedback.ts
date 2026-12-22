import supabase, { isAnonSession } from '../lib/supabaseClient';
import { ClientFeedback, SatisfactionLevel } from '../types';

const TABLE = 'client_feedback';

export function normalizeClientFeedback(row: any): ClientFeedback {
  return fromRow(row);
}

function fromRow(row: any): ClientFeedback {
  return {
    id: row.id,
    clientName: row.client_name,
    satisfaction: row.satisfaction as SatisfactionLevel,
    rating: Number(row.rating || 0),
    feedback: row.feedback,
    date: row.date,
  };
}

function toRow(cf: Partial<ClientFeedback>): any {
  return {
    ...(cf.clientName !== undefined ? { client_name: cf.clientName } : {}),
    ...(cf.satisfaction !== undefined ? { satisfaction: cf.satisfaction } : {}),
    ...(cf.rating !== undefined ? { rating: cf.rating } : {}),
    ...(cf.feedback !== undefined ? { feedback: cf.feedback } : {}),
    ...(cf.date !== undefined ? { date: cf.date } : {}),
  };
}

export async function listClientFeedback(): Promise<ClientFeedback[]> {
  const { data, error } = await supabase.from(TABLE).select('*').order('date', { ascending: false }).limit(200);
  if (error) throw error;
  return (data || []).map(fromRow);
}

export async function createClientFeedback(payload: Omit<ClientFeedback, 'id'>): Promise<ClientFeedback> {
  const row = toRow(payload);
  if (await isAnonSession()) {
    const { data, error } = await supabase.rpc('public_write_row', {
      p_table: TABLE,
      p_mode: 'insert',
      p_id: null,
      p_row: row,
    });
    if (error) throw error;
    return fromRow(data);
  }
  const { data, error } = await supabase.from(TABLE).insert(row).select('*').single();
  if (error) throw error;
  return fromRow(data);
}

export async function updateClientFeedback(id: string, payload: Partial<ClientFeedback>): Promise<ClientFeedback> {
  const row = toRow(payload);
  if (await isAnonSession()) {
    const { data, error } = await supabase.rpc('public_write_row', {
      p_table: TABLE,
      p_mode: 'update',
      p_id: id,
      p_row: row,
    });
    if (error) throw error;
    return fromRow(data);
  }
  const { data, error } = await supabase.from(TABLE).update(row).eq('id', id).select('*').single();
  if (error) throw error;
  return fromRow(data);
}

/** Feedback terbaru untuk satu nama klien (portal & form feedback publik). */
export async function getLatestClientFeedbackByName(clientName: string): Promise<ClientFeedback | null> {
  if (!clientName?.trim()) return null;
  if (await isAnonSession()) {
    const { data, error } = await supabase.rpc('public_latest_client_feedback', { p_client_name: clientName.trim() });
    if (error) throw error;
    return data ? fromRow(data) : null;
  }
  const { data, error } = await supabase
    .from(TABLE)
    .select('*')
    .eq('client_name', clientName.trim())
    .order('date', { ascending: false })
    .limit(1)
    .maybeSingle();
  if (error) throw error;
  return data ? fromRow(data) : null;
}

async function deleteClientFeedback(id: string): Promise<void> {
  const { error } = await supabase.from(TABLE).delete().eq('id', id);
  if (error) throw error;
}
