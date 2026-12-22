import React, { useEffect } from 'react';
import { useQueryClient, type QueryClient } from '@tanstack/react-query';
import { supabase, isSupabaseConfigured } from '../lib/supabaseClient';
import { normalizeTransaction } from '../services/transactions';
import { normalizeClient } from '../services/clients';
import { normalizeLead } from '../services/leads';
import { normalizePocket } from '../services/pockets';
import { normalizeCard } from '../services/cards';
import { normalizePackage } from '../services/packages';
import { normalizeAddOn } from '../services/addOns';
import { normalizeClientFeedback } from '../services/clientFeedback';
import { normalizeCalendarEvent } from '../services/calendarEvents';
import { normalizeBooking } from '../services/bookings';
import { normalizeProfileRow } from '../services/profile';
import type {
  AddOn,
  Booking,
  CalendarEvent,
  Card,
  Client,
  ClientFeedback,
  FinancialPocket,
  Lead,
  Package,
  Profile,
  Transaction,
} from '../types';

/**
 * Build a setter that applies React.SetStateAction<T[]> directly to the
 * React Query cache for the given key. Keeps React Query as the single source
 * of truth while remaining compatible with legacy setState call-sites.
 */
export function makeCacheSetter<T>(
  queryClient: QueryClient,
  queryKey: string,
  invalidateAfterWrite = false,
): React.Dispatch<React.SetStateAction<T[]>> {
  return (action: React.SetStateAction<T[]>) => {
    queryClient.setQueryData<T[]>([queryKey], (old) => {
      const prev = old ?? [];
      return typeof action === 'function'
        ? (action as (p: T[]) => T[])(prev)
        : action;
    });
    if (invalidateAfterWrite) {
      void queryClient.invalidateQueries({ queryKey: [queryKey], refetchType: 'none' });
    }
  };
}

/**
 * Subscribes Supabase Realtime changes into the React Query cache with 300ms
 * invalidation debouncing. Skipped on lightweight public routes or when
 * Supabase is not configured.
 */
export function useRealtimeSync(enabled: boolean): void {
  const queryClient = useQueryClient();

  useEffect(() => {
    if (!isSupabaseConfigured || !enabled) {
      return;
    }

    const channel = supabase.channel('global-realtime-channel');
    const pendingInvalidations = new Map<string, number>();
    const scheduleInvalidation = (queryKey: string) => {
      if (pendingInvalidations.has(queryKey)) return;
      const timer = window.setTimeout(() => {
        pendingInvalidations.delete(queryKey);
        void queryClient.invalidateQueries({ queryKey: [queryKey] });
      }, 300);
      pendingInvalidations.set(queryKey, timer);
    };

    const makeHandler = <T extends { id: string }>(
      queryKey: string,
      normalize: (row: any) => T,
      options: {
        sortByDateDesc?: boolean;
        tempIdPrefixes?: string[];
        amountMatchField?: keyof T;
        invalidateQueryKeys?: string[];
      } = {},
    ) => (payload: any) => {
      options.invalidateQueryKeys?.forEach((key) => {
        scheduleInvalidation(key);
      });
      if (!queryClient.getQueryData<T[]>([queryKey])) {
        scheduleInvalidation(queryKey);
        return;
      }

      queryClient.setQueryData<T[]>([queryKey], (old) => {
        if (!old) return old;
        const ev = payload.eventType;

        if (ev === 'INSERT' || ev === 'UPDATE') {
          const next = normalize(payload.new);
          const idx = old.findIndex((it) => it.id === next.id);
          if (idx !== -1) {
            const copy = old.slice();
            copy[idx] = { ...copy[idx], ...next };
            return copy;
          }
          if (options.tempIdPrefixes && options.amountMatchField) {
            const tempIdx = old.findIndex((t: any) =>
              options.tempIdPrefixes!.some((p) => String(t.id).startsWith(p)) &&
              t.projectId === (next as any).projectId &&
              Math.abs(
                Number(t[options.amountMatchField!]) -
                  Number((next as any)[options.amountMatchField!]),
              ) < 0.01,
            );
            if (tempIdx !== -1) {
              const copy = old.slice();
              copy[tempIdx] = next;
              return copy;
            }
          }
          const merged = [next, ...old];
          if (options.sortByDateDesc) {
            merged.sort((a: any, b: any) => new Date(b.date).getTime() - new Date(a.date).getTime());
          }
          return merged;
        }
        if (ev === 'DELETE') {
          const deletedId = payload.old?.id;
          return old.filter((it) => it.id !== deletedId);
        }
        return old;
      });
    };

    const addOnsRealtimeHandler = makeHandler<AddOn>('addOns', normalizeAddOn);

    channel
      .on('postgres_changes', { event: '*', schema: 'public', table: 'transactions' },
        makeHandler<Transaction>('transactions', normalizeTransaction, {
          sortByDateDesc: true,
          tempIdPrefixes: ['TRN-PAY-', 'TRN-DP-'],
          amountMatchField: 'amount' as keyof Transaction,
          invalidateQueryKeys: ['dashboardStats'],
        }))
      .on('postgres_changes', { event: '*', schema: 'public', table: 'clients' },
        makeHandler<Client>('clients', normalizeClient, { invalidateQueryKeys: ['dashboardStats'] }))
      .on('postgres_changes', { event: '*', schema: 'public', table: 'projects' }, () => {
        scheduleInvalidation('projects');
        scheduleInvalidation('dashboardStats');
      })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'bookings' },
        makeHandler<Booking>('bookings', normalizeBooking))
      .on('postgres_changes', { event: '*', schema: 'public', table: 'cards' },
        makeHandler<Card>('cards', normalizeCard))
      .on('postgres_changes', { event: '*', schema: 'public', table: 'pockets' },
        makeHandler<FinancialPocket>('pockets', normalizePocket))
      .on('postgres_changes', { event: '*', schema: 'public', table: 'leads' },
        makeHandler<Lead>('leads', normalizeLead, { invalidateQueryKeys: ['dashboardStats'] }))
      .on('postgres_changes', { event: '*', schema: 'public', table: 'packages' },
        makeHandler<Package>('packages', normalizePackage))
      .on('postgres_changes', { event: '*', schema: 'public', table: 'add_ons' }, (payload: any) => {
        const row = payload.new;
        let isDisplayChange = true;
        if (payload.eventType === 'UPDATE' && row) {
          const next = normalizeAddOn(row);
          const prev = queryClient.getQueryData<AddOn[]>(['addOns'])?.find((a) => a.id === next.id);
          if (prev) {
            isDisplayChange = prev.name !== next.name || Number(prev.price) !== Number(next.price);
          }
        }
        if (isDisplayChange) {
          scheduleInvalidation('projects');
        }
        addOnsRealtimeHandler(payload);
      })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'client_feedback' },
        makeHandler<ClientFeedback>('clientFeedback', normalizeClientFeedback))
      .on('postgres_changes', { event: '*', schema: 'public', table: 'calendar_events' },
        makeHandler<CalendarEvent>('calendarEvents', normalizeCalendarEvent))
      .on('postgres_changes', { event: '*', schema: 'public', table: 'project_add_ons' }, () => {
        scheduleInvalidation('projects');
      })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'project_team_assignments' }, () => {
        scheduleInvalidation('projects');
      })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'promo_codes' }, () => {
        scheduleInvalidation('promoCodes');
      })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'profiles' }, (payload: any) => {
        const row = payload.eventType === 'DELETE' ? null : payload.new;
        const cached = queryClient.getQueryData<Profile>(['profile']);
        if (!row || !cached || row.id !== cached.id) {
          scheduleInvalidation('profile');
          return;
        }
        queryClient.setQueryData<Profile>(['profile'], normalizeProfileRow(row));
      })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'notifications' }, () => {
        scheduleInvalidation('notifications');
      })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'team_members' }, () => {
        scheduleInvalidation('teamMembers');
      })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'team_project_payments' }, () => {
        scheduleInvalidation('teamProjectPayments');
      })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'team_payment_records' }, () => {
        scheduleInvalidation('teamPaymentRecords');
      })
      .subscribe((status, subscribeError) => {
        if (status === 'CHANNEL_ERROR' || status === 'TIMED_OUT') {
          console.warn('[Realtime] Subscription unavailable; continuing without live sync.', {
            status,
            subscribeError,
          });
        }
      });

    return () => {
      pendingInvalidations.forEach((timer) => window.clearTimeout(timer));
      pendingInvalidations.clear();
      supabase.removeChannel(channel);
    };
  }, [queryClient, enabled]);
}
