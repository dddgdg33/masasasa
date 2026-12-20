import React, { createContext, useCallback, useContext, useMemo } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { useAddOnsQuery, usePackagesQuery } from '../hooks/queries';
import { useClientFeedback } from '../hooks/useClientFeedback';
import {
  useIsLightweightPublicRoute,
  useIsPublicFormDataRoute,
} from '../hooks/useIsLightweightPublicRoute';
import type { AddOn, ClientFeedback, Package } from '../types';
import { makeCacheSetter } from './domainCache';

export interface CatalogDataContextType {
  packages: Package[] | undefined;
  addOns: AddOn[] | undefined;
  clientFeedback: ClientFeedback[] | undefined;
  loading: {
    packages: boolean;
    addOns: boolean;
    clientFeedback: boolean;
  };
  error: Error | null;
  refetchClientFeedback: () => Promise<void>;
  setPackages: React.Dispatch<React.SetStateAction<Package[]>>;
  setAddOns: React.Dispatch<React.SetStateAction<AddOn[]>>;
  setClientFeedback: React.Dispatch<React.SetStateAction<ClientFeedback[]>>;
}

const CatalogDataContext = createContext<CatalogDataContextType | undefined>(undefined);

export const CatalogDataProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const queryClient = useQueryClient();
  const isLightPublic = useIsLightweightPublicRoute();
  const isPublicFormData = useIsPublicFormDataRoute();
  const publicFormData = { enabled: !isLightPublic || isPublicFormData };

  const { data: packages, isLoading: loadingPackages, error: errorPackages } = usePackagesQuery(publicFormData);
  const { data: addOns, isLoading: loadingAddOns, error: errorAddOns } = useAddOnsQuery(publicFormData);
  const { data: clientFeedback, isLoading: loadingClientFeedback, error: errorClientFeedback } = useClientFeedback({ enabled: !isLightPublic });

  const setPackages = useCallback(makeCacheSetter<Package>(queryClient, 'packages'), [queryClient]);
  const setAddOns = useCallback(makeCacheSetter<AddOn>(queryClient, 'addOns'), [queryClient]);
  const setClientFeedback = useCallback(makeCacheSetter<ClientFeedback>(queryClient, 'clientFeedback'), [queryClient]);

  const refetchClientFeedback = useCallback(async () => {
    await queryClient.invalidateQueries({ queryKey: ['clientFeedback'] });
  }, [queryClient]);

  const value = useMemo<CatalogDataContextType>(() => ({
    packages,
    addOns,
    clientFeedback,
    loading: {
      packages: loadingPackages,
      addOns: loadingAddOns,
      clientFeedback: loadingClientFeedback,
    },
    error: errorPackages || errorAddOns || errorClientFeedback || null,
    refetchClientFeedback,
    setPackages,
    setAddOns,
    setClientFeedback,
  }), [
    packages, addOns, clientFeedback,
    loadingPackages, loadingAddOns, loadingClientFeedback,
    errorPackages, errorAddOns, errorClientFeedback,
    refetchClientFeedback, setPackages, setAddOns, setClientFeedback,
  ]);

  return <CatalogDataContext.Provider value={value}>{children}</CatalogDataContext.Provider>;
};

export const useCatalogData = (): CatalogDataContextType => {
  const ctx = useContext(CatalogDataContext);
  if (ctx === undefined) {
    throw new Error('useCatalogData must be used within a CatalogDataProvider');
  }
  return ctx;
};
