import React, { createContext, useCallback, useContext, useMemo } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import {
  useBookingsQuery,
  useCalendarEventsQuery,
  useClientsQuery,
  useLeadsQuery,
  useProjectsQuery,
} from '../hooks/queries';
import { useIsLightweightPublicRoute } from '../hooks/useIsLightweightPublicRoute';
import type { Booking, CalendarEvent, Client, Lead, Project } from '../types';
import { makeCacheSetter } from './domainCache';

export interface CrmDataContextType {
  clients: Client[] | undefined;
  projects: Project[] | undefined;
  bookings: Booking[] | undefined;
  leads: Lead[] | undefined;
  calendarEvents: CalendarEvent[] | undefined;
  loading: {
    clients: boolean;
    projects: boolean;
    bookings: boolean;
    leads: boolean;
    calendarEvents: boolean;
  };
  error: Error | null;
  refetchClients: () => Promise<void>;
  refetchProjects: () => Promise<void>;
  refetchBookings: () => Promise<void>;
  setClients: React.Dispatch<React.SetStateAction<Client[]>>;
  setProjects: React.Dispatch<React.SetStateAction<Project[]>>;
  setBookings: React.Dispatch<React.SetStateAction<Booking[]>>;
  setLeads: React.Dispatch<React.SetStateAction<Lead[]>>;
}

const CrmDataContext = createContext<CrmDataContextType | undefined>(undefined);

export const CrmDataProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const queryClient = useQueryClient();
  const isLightPublic = useIsLightweightPublicRoute();
  const vendorOnly = { enabled: !isLightPublic };

  const { data: clients, isLoading: loadingClients, error: errorClients } = useClientsQuery(vendorOnly);
  const { data: projects, isLoading: loadingProjects, error: errorProjects } = useProjectsQuery(vendorOnly);
  const { data: bookings, isLoading: loadingBookings, error: errorBookings } = useBookingsQuery(vendorOnly);
  const { data: leads, isLoading: loadingLeads, error: errorLeads } = useLeadsQuery(vendorOnly);
  const { data: calendarEvents, isLoading: loadingCalendarEvents, error: errorCalendarEvents } = useCalendarEventsQuery(vendorOnly);

  const setClients = useCallback(makeCacheSetter<Client>(queryClient, 'clients', isLightPublic), [queryClient, isLightPublic]);
  const setProjects = useCallback(makeCacheSetter<Project>(queryClient, 'projects', isLightPublic), [queryClient, isLightPublic]);
  const setBookings = useCallback(makeCacheSetter<Booking>(queryClient, 'bookings', isLightPublic), [queryClient, isLightPublic]);
  const setLeads = useCallback(makeCacheSetter<Lead>(queryClient, 'leads'), [queryClient]);

  const refetchClients = useCallback(async () => {
    await queryClient.invalidateQueries({ queryKey: ['clients'] });
  }, [queryClient]);
  const refetchProjects = useCallback(async () => {
    await queryClient.invalidateQueries({ queryKey: ['projects'] });
  }, [queryClient]);
  const refetchBookings = useCallback(async () => {
    await queryClient.invalidateQueries({ queryKey: ['bookings'] });
  }, [queryClient]);

  const value = useMemo<CrmDataContextType>(() => ({
    clients,
    projects,
    bookings,
    leads,
    calendarEvents,
    loading: {
      clients: loadingClients,
      projects: loadingProjects,
      bookings: loadingBookings,
      leads: loadingLeads,
      calendarEvents: loadingCalendarEvents,
    },
    error: errorClients || errorProjects || errorBookings || errorLeads || errorCalendarEvents || null,
    refetchClients,
    refetchProjects,
    refetchBookings,
    setClients,
    setProjects,
    setBookings,
    setLeads,
  }), [
    clients, projects, bookings, leads, calendarEvents,
    loadingClients, loadingProjects, loadingBookings, loadingLeads, loadingCalendarEvents,
    errorClients, errorProjects, errorBookings, errorLeads, errorCalendarEvents,
    refetchClients, refetchProjects, refetchBookings, setClients, setProjects, setBookings, setLeads,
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
