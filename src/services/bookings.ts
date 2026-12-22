import supabase, { isAnonSession } from '../lib/supabaseClient';
import { Booking, BookingAddOn, BookingStatus } from '../types';
import { canonicalizeStorageAssetUrls } from './storage';

const BOOKINGS = 'bookings';
const TRANSACTIONS = 'transactions';
const UUID_PATTERN = /^[0-9a-fA-F-]{36}$/;

const isUuid = (value?: string): value is string => !!value && UUID_PATTERN.test(value);

type BookingRow = Record<string, unknown> & { id: string };

export type CreateBookingInput = {
  clientId?: string;
  leadId?: string;
  projectName: string;
  clientName: string;
  projectType: string;
  packageId?: string;
  packageName: string;
  date?: string;
  location?: string;
  address?: string;
  totalCost?: number;
  amountPaid?: number;
  dpProofUrl?: string;
  durationSelection?: string;
  unitPrice?: number;
  promoCodeId?: string;
  discountAmount?: number;
  transportCost?: number;
  notes?: string;
  addOns?: BookingAddOn[];
  additionalPackages?: BookingAddOn[];
  completedDigitalItems?: string[];
  source?: string;
  status?: BookingStatus;
};

export type UpdateBookingInput = Partial<CreateBookingInput> & {
  projectId?: string | null;
};

const asAddOnList = (value: unknown): BookingAddOn[] => (Array.isArray(value) ? (value as BookingAddOn[]) : []);

export function normalizeBooking(rawRow: BookingRow): Booking {
  const row = canonicalizeStorageAssetUrls(rawRow) as Record<string, any>;
  const str = (v: unknown): string | undefined => (v === null || v === undefined || v === '' ? undefined : String(v));
  return {
    id: String(row.id),
    clientId: str(row.client_id),
    projectId: str(row.project_id),
    leadId: str(row.lead_id),
    status: (row.status as BookingStatus) || BookingStatus.BARU,
    projectName: String(row.project_name || ''),
    clientName: String(row.client_name || ''),
    projectType: String(row.project_type || ''),
    packageId: str(row.package_id),
    packageName: String(row.package_name || ''),
    date: String(row.date || ''),
    location: String(row.location || ''),
    address: str(row.address),
    totalCost: Number(row.total_cost || 0),
    amountPaid: Number(row.amount_paid || 0),
    dpProofUrl: str(row.dp_proof_url),
    durationSelection: str(row.duration_selection),
    unitPrice: row.unit_price !== undefined && row.unit_price !== null ? Number(row.unit_price) : undefined,
    promoCodeId: str(row.promo_code_id),
    discountAmount: row.discount_amount !== undefined && row.discount_amount !== null ? Number(row.discount_amount) : undefined,
    transportCost: row.transport_cost !== undefined && row.transport_cost !== null ? Number(row.transport_cost) : undefined,
    notes: str(row.notes),
    addOns: asAddOnList(row.add_ons),
    additionalPackages: asAddOnList(row.additional_packages),
    completedDigitalItems: Array.isArray(row.completed_digital_items) ? (row.completed_digital_items as string[]) : [],
    source: str(row.source),
    createdAt: str(row.created_at),
    updatedAt: str(row.updated_at),
  };
}

function buildRow(input: CreateBookingInput | UpdateBookingInput): Record<string, unknown> {
  const row: Record<string, unknown> = {};
  if (input.clientId !== undefined) row.client_id = isUuid(input.clientId) ? input.clientId : null;
  if (input.leadId !== undefined) row.lead_id = isUuid(input.leadId) ? input.leadId : null;
  if (input.projectName !== undefined) row.project_name = input.projectName;
  if (input.clientName !== undefined) row.client_name = input.clientName;
  if (input.projectType !== undefined) row.project_type = input.projectType;
  if (input.packageId !== undefined) row.package_id = isUuid(input.packageId) ? input.packageId : null;
  if (input.packageName !== undefined) row.package_name = input.packageName;
  if (input.date !== undefined) row.date = input.date || null;
  if (input.location !== undefined) row.location = input.location || null;
  if (input.address !== undefined) row.address = input.address || null;
  if (input.totalCost !== undefined) row.total_cost = input.totalCost;
  if (input.amountPaid !== undefined) row.amount_paid = input.amountPaid;
  if (input.dpProofUrl !== undefined) row.dp_proof_url = input.dpProofUrl || null;
  if (input.durationSelection !== undefined) row.duration_selection = input.durationSelection || null;
  if (input.unitPrice !== undefined) row.unit_price = input.unitPrice;
  if (input.promoCodeId !== undefined) row.promo_code_id = isUuid(input.promoCodeId) ? input.promoCodeId : null;
  if (input.discountAmount !== undefined) row.discount_amount = input.discountAmount;
  if (input.transportCost !== undefined) row.transport_cost = input.transportCost;
  if (input.notes !== undefined) row.notes = input.notes || null;
  if (input.addOns !== undefined) row.add_ons = input.addOns;
  if (input.additionalPackages !== undefined) row.additional_packages = input.additionalPackages;
  if (input.completedDigitalItems !== undefined) row.completed_digital_items = input.completedDigitalItems;
  if (input.source !== undefined) row.source = input.source;
  if (input.status !== undefined) row.status = input.status;
  if ('projectId' in input) row.project_id = isUuid(input.projectId || undefined) ? input.projectId : null;
  return row;
}

export async function listBookings(options: { limit?: number; offset?: number } = {}): Promise<Booking[]> {
  const limit = Math.min(100, options.limit || 100);
  const offset = options.offset || 0;

  const { data, error } = await supabase
    .from(BOOKINGS)
    .select('*')
    .order('date', { ascending: false })
    .order('id', { ascending: false })
    .range(offset, offset + limit - 1);

  if (error) throw error;
  return (data || []).map(row => normalizeBooking(row as BookingRow));
}

export async function createBooking(input: CreateBookingInput): Promise<Booking> {
  const row = buildRow(input);
  if (row.status === undefined) row.status = BookingStatus.BARU;

  if (await isAnonSession()) {
    const { data, error } = await supabase.rpc('public_write_row', {
      p_table: BOOKINGS,
      p_mode: 'insert',
      p_id: null,
      p_row: row,
    });
    if (error) throw error;
    return normalizeBooking(data as BookingRow);
  }

  const { data, error } = await supabase
    .from(BOOKINGS)
    .insert([row])
    .select('*')
    .single();
  if (error) throw error;
  return normalizeBooking(data as BookingRow);
}

export async function updateBooking(bookingId: string, input: UpdateBookingInput): Promise<Booking> {
  const row = buildRow(input);

  if (await isAnonSession()) {
    const { data, error } = await supabase.rpc('public_write_row', {
      p_table: BOOKINGS,
      p_mode: 'update',
      p_id: bookingId,
      p_row: row,
    });
    if (error) throw error;
    return normalizeBooking(data as BookingRow);
  }

  const result = Object.keys(row).length > 0
    ? await supabase.from(BOOKINGS).update(row).eq('id', bookingId).select('*').single()
    : await supabase.from(BOOKINGS).select('*').eq('id', bookingId).single();

  const { data, error } = result;
  if (error) throw error;
  return normalizeBooking(data as BookingRow);
}

export async function deleteBooking(bookingId: string): Promise<boolean> {
  try {
    const { error } = await supabase.from(BOOKINGS).delete().eq('id', bookingId);
    if (error) throw error;
    return true;
  } catch (error) {
    console.error('Error deleting booking:', error);
    return false;
  }
}

/**
 * Saat booking dikonfirmasi dan proyek dibuat, transaksi DP yang tadinya
 * menempel pada booking dipindahkan agar ikut terhitung pada proyek tersebut.
 */
export async function relinkBookingTransactionsToProject(bookingId: string, projectId: string): Promise<void> {
  const { error } = await supabase
    .from(TRANSACTIONS)
    .update({ project_id: projectId })
    .eq('booking_id', bookingId)
    .is('project_id', null);
  if (error) throw error;
}

/**
 * Saat booking ditolak, transaksi DP yang belum masuk ke ledger acara dihapus
 * dan saldo kartu dikembalikan. Mengembalikan jumlah transaksi yang dihapus.
 */
export async function removeBookingDpTransactions(bookingId: string): Promise<number> {
  const { data, error } = await supabase.rpc('delete_booking_transactions', { p_booking_id: bookingId });
  if (!error) return Number(data) || 0;

  const isMissingRpc = error.code === 'PGRST202' || Boolean(error.message?.includes('not find the function'));
  if (!isMissingRpc) throw error;

  // Fallback bila migrasi RPC belum diterapkan: balikkan saldo lalu hapus baris.
  const { data: rows, error: listError } = await supabase
    .from(TRANSACTIONS)
    .select('id, amount, type, card_id')
    .eq('booking_id', bookingId)
    .is('project_id', null);
  if (listError) throw listError;

  let removed = 0;
  for (const row of rows || []) {
    if (row.card_id) {
      const delta = row.type === 'Pemasukan' ? -Number(row.amount) : Number(row.amount);
      const { data: card, error: cardError } = await supabase
        .from('cards')
        .select('balance')
        .eq('id', row.card_id)
        .maybeSingle();
      if (cardError) throw cardError;
      const { error: balanceError } = await supabase
        .from('cards')
        .update({ balance: Number(card?.balance || 0) + delta })
        .eq('id', row.card_id);
      if (balanceError) throw balanceError;
    }
    const { error: deleteError } = await supabase.from(TRANSACTIONS).delete().eq('id', row.id);
    if (deleteError) throw deleteError;
    removed += 1;
  }
  return removed;
}
