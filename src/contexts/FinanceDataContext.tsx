import React, { createContext, useCallback, useContext, useMemo } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { useCardsQuery, usePocketsQuery, useTransactionsQuery } from '../hooks/queries';
import { useDashboardStats } from '../hooks/useDashboardStats';
import {
  useIsLightweightPublicRoute,
  useIsPublicFormDataRoute,
} from '../hooks/useIsLightweightPublicRoute';
import type { Card, FinancialPocket, Transaction } from '../types';
import { makeCacheSetter } from './domainCache';

export interface FinanceDataContextType {
  transactions: Transaction[] | undefined;
  cards: Card[] | undefined;
  pockets: FinancialPocket[] | undefined;
  totals: ReturnType<typeof useDashboardStats>['data'];
  loading: {
    transactions: boolean;
    cards: boolean;
    pockets: boolean;
    totals: boolean;
  };
  error: Error | null;
  refetchTransactions: () => Promise<void>;
  refetchDashboardStats: () => Promise<void>;
  setTransactions: React.Dispatch<React.SetStateAction<Transaction[]>>;
  setCards: React.Dispatch<React.SetStateAction<Card[]>>;
  setPockets: React.Dispatch<React.SetStateAction<FinancialPocket[]>>;
}

const FinanceDataContext = createContext<FinanceDataContextType | undefined>(undefined);

export const FinanceDataProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const queryClient = useQueryClient();
  const isLightPublic = useIsLightweightPublicRoute();
  const isPublicFormData = useIsPublicFormDataRoute();
  const vendorOnly = { enabled: !isLightPublic };
  const publicFormData = { enabled: !isLightPublic || isPublicFormData };

  const { data: transactions, isLoading: loadingTransactions, error: errorTransactions } = useTransactionsQuery(vendorOnly);
  const { data: cards, isLoading: loadingCards, error: errorCards } = useCardsQuery({
    ...publicFormData,
    publicData: isLightPublic && isPublicFormData,
  });
  const { data: pockets, isLoading: loadingPockets, error: errorPockets } = usePocketsQuery(vendorOnly);
  const { data: totals, isLoading: loadingTotals, error: errorTotals } = useDashboardStats({ enabled: !isLightPublic });

  const setTransactions = useCallback(makeCacheSetter<Transaction>(queryClient, 'transactions'), [queryClient]);
  const setCards = useCallback(makeCacheSetter<Card>(queryClient, 'cards'), [queryClient]);
  const setPockets = useCallback(makeCacheSetter<FinancialPocket>(queryClient, 'pockets'), [queryClient]);

  const refetchTransactions = useCallback(async () => {
    await queryClient.invalidateQueries({ queryKey: ['transactions'] });
  }, [queryClient]);
  const refetchDashboardStats = useCallback(async () => {
    await queryClient.invalidateQueries({ queryKey: ['dashboardStats'] });
  }, [queryClient]);

  const value = useMemo<FinanceDataContextType>(() => ({
    transactions,
    cards,
    pockets,
    totals,
    loading: {
      transactions: loadingTransactions,
      cards: loadingCards,
      pockets: loadingPockets,
      totals: loadingTotals,
    },
    error: errorTransactions || errorCards || errorPockets || errorTotals || null,
    refetchTransactions,
    refetchDashboardStats,
    setTransactions,
    setCards,
    setPockets,
  }), [
    transactions, cards, pockets, totals,
    loadingTransactions, loadingCards, loadingPockets, loadingTotals,
    errorTransactions, errorCards, errorPockets, errorTotals,
    refetchTransactions, refetchDashboardStats, setTransactions, setCards, setPockets,
  ]);

  return <FinanceDataContext.Provider value={value}>{children}</FinanceDataContext.Provider>;
};

export const useFinanceData = (): FinanceDataContextType => {
  const ctx = useContext(FinanceDataContext);
  if (ctx === undefined) {
    throw new Error('useFinanceData must be used within a FinanceDataProvider');
  }
  return ctx;
};
