import React, { createContext, useCallback, useContext, useMemo } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import {
  useCalendarEventsQuery,
  useClientsQuery,
  useLeadsQuery,
  useProjectsQuery,
} from '../hooks/queries';
import { useIsLightweightPublicRoute } from '../hooks/useIsLightweightPublicRoute';
import type { CalendarEvent, Client, Lead, Project } from '../types';
import { makeCacheSetter } from './domainCache';

export interface CrmDataContextType {
  clients: Client[] | undefined;
  projects: Project[] | undefined;
  leads: Lead[] | undefined;
  calendarEvents: CalendarEvent[] | undefined;
  loading: {
    clients: boolean;
    projects: boolean;
    leads: boolean;
    calendarEvents: boolean;
  };
  error: Error | null;
  refetchClients: () => Promise<void>;
  refetchProjects: () => Promise<void>;
  setClients: React.Dispatch<React.SetStateAction<Client[]>>;
  setProjects: React.Dispatch<React.SetStateAction<Project[]>>;
  setLeads: React.Dispatch<React.SetStateAction<Lead[]>>;
}

const CrmDataContext = createContext<CrmDataContextType | undefined>(undefined);

export const CrmDataProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const queryClient = useQueryClient();
  const isLightPublic = useIsLightweightPublicRoute();
  const vendorOnly = { enabled: !isLightPublic };

  const { data: clients, isLoading: loadingClients, error: errorClients } = useClientsQuery(vendorOnly);
  const { data: projects, isLoading: loadingProjects, error: errorProjects } = useProjectsQuery(vendorOnly);
  const { data: leads, isLoading: loadingLeads, error: errorLeads } = useLeadsQuery(vendorOnly);
  const { data: calendarEvents, isLoading: loadingCalendarEvents, error: errorCalendarEvents } = useCalendarEventsQuery(vendorOnly);

  const setClients = useCallback(makeCacheSetter<Client>(queryClient, 'clients', isLightPublic), [queryClient, isLightPublic]);
  const setProjects = useCallback(makeCacheSetter<Project>(queryClient, 'projects', isLightPublic), [queryClient, isLightPublic]);
  const setLeads = useCallback(makeCacheSetter<Lead>(queryClient, 'leads'), [queryClient]);

  const refetchClients = useCallback(async () => {
    await queryClient.invalidateQueries({ queryKey: ['clients'] });
  }, [queryClient]);
  const refetchProjects = useCallback(async () => {
    await queryClient.invalidateQueries({ queryKey: ['projects'] });
  }, [queryClient]);

  const value = useMemo<CrmDataContextType>(() => ({
    clients,
    projects,
    leads,
    calendarEvents,
    loading: {
      clients: loadingClients,
      projects: loadingProjects,
      leads: loadingLeads,
      calendarEvents: loadingCalendarEvents,
    },
    error: errorClients || errorProjects || errorLeads || errorCalendarEvents || null,
    refetchClients,
    refetchProjects,
    setClients,
    setProjects,
    setLeads,
  }), [
    clients, projects, leads, calendarEvents,
    loadingClients, loadingProjects, loadingLeads, loadingCalendarEvents,
    errorClients, errorProjects, errorLeads, errorCalendarEvents,
    refetchClients, refetchProjects, setClients, setProjects, setLeads,
  ]);

  return <CrmDataContext.Provider value={value}>{children}</CrmDataContext.Provider>;
};

export const useCrmData = (): CrmDataContextType => {
  const ctx = useContext(CrmDataContext);
  if (ctx === undefined) {
    throw new Error('useCrmData must be used within a CrmDataProvider');
  }
  return ctx;
};
