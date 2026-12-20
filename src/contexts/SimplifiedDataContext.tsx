import React, { createContext, useCallback, useContext, useMemo } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { useIsLightweightPublicRoute } from '../hooks/useIsLightweightPublicRoute';
import {
  AddOn,
  CalendarEvent,
  Card,
  Client,
  ClientFeedback,
  FinancialPocket,
  Lead,
  Package,
  Project,
  Transaction,
} from '../types';
import { CatalogDataProvider, useCatalogData } from './CatalogDataContext';
import { CrmDataProvider, useCrmData } from './CrmDataContext';
import { useRealtimeSync } from './domainCache';
import { FinanceDataProvider, useFinanceData } from './FinanceDataContext';

;
;
;

interface SimplifiedDataContextType {
  clients: Client[] | undefined;
  projects: Project[] | undefined;
  transactions: Transaction[] | undefined;
  leads: Lead[] | undefined;
  cards: Card[] | undefined;
  pockets: FinancialPocket[] | undefined;
  packages: Package[] | undefined;
  addOns: AddOn[] | undefined;
  clientFeedback: ClientFeedback[] | undefined;
  calendarEvents: CalendarEvent[] | undefined;
  totals: ReturnType<typeof useFinanceData>['totals'];

  isLoading: boolean;
  loading: {
    clients: boolean;
    projects: boolean;
    transactions: boolean;
    clientFeedback: boolean;
    totals: boolean;
  };
  isError: boolean;
  error: Error | null;

  refetchAll: () => Promise<void>;
  refetchClients: () => Promise<void>;
  refetchProjects: () => Promise<void>;
  refetchTransactions: () => Promise<void>;
  refetchClientFeedback: () => Promise<void>;
  refetchDashboardStats: () => Promise<void>;

  setClients: React.Dispatch<React.SetStateAction<Client[]>>;
  setProjects: React.Dispatch<React.SetStateAction<Project[]>>;
  setTransactions: React.Dispatch<React.SetStateAction<Transaction[]>>;
  setLeads: React.Dispatch<React.SetStateAction<Lead[]>>;
  setCards: React.Dispatch<React.SetStateAction<Card[]>>;
  setPockets: React.Dispatch<React.SetStateAction<FinancialPocket[]>>;
  setPackages: React.Dispatch<React.SetStateAction<Package[]>>;
  setAddOns: React.Dispatch<React.SetStateAction<AddOn[]>>;
  setClientFeedback: React.Dispatch<React.SetStateAction<ClientFeedback[]>>;
}

const SimplifiedDataContext = createContext<SimplifiedDataContextType | undefined>(undefined);

const SimplifiedDataBridge: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const queryClient = useQueryClient();
  const isLightPublic = useIsLightweightPublicRoute();
  const crm = useCrmData();
  const finance = useFinanceData();
  const catalog = useCatalogData();

  // Keep Supabase Realtime → React Query sync active only on non-lightweight routes.
  useRealtimeSync(!isLightPublic);

  const isLoading =
    crm.loading.clients || crm.loading.projects ||
    finance.loading.transactions || crm.loading.leads || finance.loading.cards ||
    finance.loading.pockets || catalog.loading.packages || catalog.loading.addOns ||
    crm.loading.calendarEvents || catalog.loading.clientFeedback || finance.loading.totals;

  const error = crm.error || finance.error || catalog.error;
  const isError = Boolean(error);

  const refetchAll = useCallback(async () => {
    await Promise.all([
      crm.refetchClients(),
      crm.refetchProjects(),
      finance.refetchTransactions(),
      queryClient.invalidateQueries({ queryKey: ['leads'] }),
      queryClient.invalidateQueries({ queryKey: ['cards'] }),
      queryClient.invalidateQueries({ queryKey: ['pockets'] }),
      queryClient.invalidateQueries({ queryKey: ['packages'] }),
      queryClient.invalidateQueries({ queryKey: ['addOns'] }),
      queryClient.invalidateQueries({ queryKey: ['calendarEvents'] }),
      catalog.refetchClientFeedback(),
      finance.refetchDashboardStats(),
      queryClient.invalidateQueries({ queryKey: ['promoCodes'] }),
      queryClient.invalidateQueries({ queryKey: ['profile'] }),
      queryClient.invalidateQueries({ queryKey: ['notifications'] }),
    ]);
  }, [queryClient, crm.refetchClients, crm.refetchProjects, finance.refetchTransactions, catalog.refetchClientFeedback, finance.refetchDashboardStats]);

  const value = useMemo<SimplifiedDataContextType>(() => ({
    clients: crm.clients,
    projects: crm.projects,
    transactions: finance.transactions,
    leads: crm.leads,
    cards: finance.cards,
    pockets: finance.pockets,
    packages: catalog.packages,
    addOns: catalog.addOns,
    clientFeedback: catalog.clientFeedback,
    calendarEvents: crm.calendarEvents,
    totals: finance.totals,
    isLoading,
    loading: {
      clients: crm.loading.clients,
      projects: crm.loading.projects,
      transactions: finance.loading.transactions,
      clientFeedback: catalog.loading.clientFeedback,
      totals: finance.loading.totals,
    },
    isError,
    error,
    refetchAll,
    refetchClients: crm.refetchClients,
    refetchProjects: crm.refetchProjects,
    refetchTransactions: finance.refetchTransactions,
    refetchClientFeedback: catalog.refetchClientFeedback,
    refetchDashboardStats: finance.refetchDashboardStats,
    setClients: crm.setClients,
    setProjects: crm.setProjects,
    setTransactions: finance.setTransactions,
    setLeads: crm.setLeads,
    setCards: finance.setCards,
    setPockets: finance.setPockets,
    setPackages: catalog.setPackages,
    setAddOns: catalog.setAddOns,
    setClientFeedback: catalog.setClientFeedback,
  }), [crm, finance, catalog, isLoading, isError, error, refetchAll]);

  return (
    <SimplifiedDataContext.Provider value={value}>
      {children}
    </SimplifiedDataContext.Provider>
  );
};

/**
 * Composes domain-specific providers (CRM, Finance, Catalog) while exposing the
 * legacy unified `useSimplifiedData()` facade for full backward compatibility.
 */
export const SimplifiedDataProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <CrmDataProvider>
    <FinanceDataProvider>
      <CatalogDataProvider>
        <SimplifiedDataBridge>{children}</SimplifiedDataBridge>
      </CatalogDataProvider>
    </FinanceDataProvider>
  </CrmDataProvider>
);

export const useSimplifiedData = () => {
  const ctx = useContext(SimplifiedDataContext);
  if (ctx === undefined) {
    throw new Error('useSimplifiedData must be used within a SimplifiedDataProvider');
  }
  return ctx;
};
