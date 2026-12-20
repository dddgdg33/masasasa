import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Client, NavigationAction, Profile, Project, ViewType } from '../../../types';
import { formatLocalDateKey as formatLocalDate } from '../../../utils/formatters';
import {
    createCalendarEvent,
    deleteCalendarEvent,
    listCalendarEventsInRange,
    updateCalendarEvent,
} from '../../../services/calendarEvents';
import { updateProject as updateProjectInDb } from '../../../services/projects';
import supabase from '../../../lib/supabaseClient';
import { calendarEventToCalendarProject } from '../utils/calendarHelpers';
import { exportCalendarIcs } from '../utils/calendarIcs';
import { appAlert, confirmDialog } from '../../../shared/ui/ConfirmDialog';

interface UseCalendarManagerParams {
    projects: Project[];
    setProjects: React.Dispatch<React.SetStateAction<Project[]>>;
    profile: Profile;
    clients: Client[];
    handleNavigation: (view: ViewType, action?: NavigationAction) => void;
}

export function useCalendarManager({
    projects,
    setProjects,
    profile,
    clients,
    handleNavigation,
}: UseCalendarManagerParams) {
    const [currentDate, setCurrentDate] = useState(new Date());
    const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());
    const [viewMode, setViewMode] = useState<'Day' | 'Week' | 'Month' | 'Year' | 'Agenda' | 'Client'>(() => {
        if (typeof window !== 'undefined' && window.innerWidth < 640) {
            return 'Agenda';
        }
        return 'Year';
    });

    const [isPanelOpen, setIsPanelOpen] = useState(false);
    const [selectedEvent, setSelectedEvent] = useState<Project | null>(null);
    const [panelMode, setPanelMode] = useState<'detail' | 'edit'>('detail');
    const [isInfoModalOpen, setIsInfoModalOpen] = useState(false);
    const [isGoogleCalendarFeedOpen, setIsGoogleCalendarFeedOpen] = useState(false);
    const [isMobileFilterOpen, setIsMobileFilterOpen] = useState(false);
    const [internalEvents, setInternalEvents] = useState<Project[]>([]);
    const [isLoadingEvents, setIsLoadingEvents] = useState<boolean>(true);
    const [calendarLoadError, setCalendarLoadError] = useState(false);
    const [calendarRetryToken, setCalendarRetryToken] = useState(0);
    const [selectedStatModal, setSelectedStatModal] = useState<'events' | 'internal' | 'clients' | null>(null);
    const [searchTerm, setSearchTerm] = useState('');
    const touchStartRef = useRef<{ x: number; y: number } | null>(null);

    const [filters, setFilters] = useState<{
        isClientProjectVisible: boolean;
        visibleEventTypes: Set<string> | null;
        selectedClientId: string | null;
    }>({
        isClientProjectVisible: true,
        visibleEventTypes: null,
        selectedClientId: null,
    });

    const initialFormState = useMemo(
        () => ({
            id: '',
            projectName: '',
            projectType: (profile.eventTypes || [])[0] || 'Lainnya',
            date: formatLocalDate(new Date()),
            startTime: '',
            endTime: '',
            notes: '',
            image: '',
            location: '',
        }),
        [profile.eventTypes],
    );

    const [eventForm, setEventForm] = useState(initialFormState);

    useEffect(() => {
        setIsPanelOpen(false);
    }, [currentDate, viewMode]);

    useEffect(() => {
        let isMounted = true;
        (async () => {
            setIsLoadingEvents(true);
            setCalendarLoadError(false);
            setInternalEvents([]);
            try {
                const from = formatLocalDate(new Date(selectedYear, 0, 1));
                const to = formatLocalDate(new Date(selectedYear, 11, 31));
                const rows = await listCalendarEventsInRange(from, to);
                if (!isMounted) return;
                setInternalEvents(Array.isArray(rows) ? rows.map(event => calendarEventToCalendarProject(event, projects)) : []);
            } catch (e) {
                if (!isMounted) return;
                setCalendarLoadError(true);
                console.warn('[Supabase] Failed to fetch calendar events (range).', e);
            } finally {
                if (isMounted) setIsLoadingEvents(false);
            }
        })();
        return () => {
            isMounted = false;
        };
    }, [selectedYear, calendarRetryToken, projects]);

    useEffect(() => {
        let refreshTimer: ReturnType<typeof setTimeout> | undefined;
        const refreshEvents = () => {
            if (refreshTimer) clearTimeout(refreshTimer);
            refreshTimer = setTimeout(() => {
                const from = formatLocalDate(new Date(selectedYear, 0, 1));
                const to = formatLocalDate(new Date(selectedYear, 11, 31));
                void listCalendarEventsInRange(from, to)
                    .then(rows =>
                        setInternalEvents(Array.isArray(rows) ? rows.map(event => calendarEventToCalendarProject(event, projects)) : []),
                    )
                    .catch((error: unknown): undefined => {
                        console.warn('[CalendarView] Failed to refresh calendar events:', error);
                        return undefined;
                    });
            }, 350);
        };
        const channel = supabase
            .channel('calendar-events-ch')
            .on('postgres_changes', { event: '*', schema: 'public', table: 'calendar_events' }, payload => {
                if (payload.eventType === 'DELETE') {
                    const deletedId = (payload.old as { id?: string } | null)?.id;
                    if (deletedId) {
                        setInternalEvents(prev => prev.filter(event => event.id !== deletedId));
                    }
                    return;
                }
                refreshEvents();
            })
            .subscribe();

        return () => {
            if (refreshTimer) clearTimeout(refreshTimer);
            try {
                supabase.removeChannel(channel);
            } catch {
                // Ignore cleanup failures when channel already closed
            }
        };
    }, [currentDate, selectedYear, projects]);

    const firstDayOfMonth = useMemo(() => new Date(currentDate.getFullYear(), currentDate.getMonth(), 1), [currentDate]);
    const lastDayOfMonth = useMemo(() => new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 0), [currentDate]);

    const daysInMonthGrid = useMemo(() => {
        const days = [];
        const startDate = new Date(firstDayOfMonth);
        startDate.setDate(startDate.getDate() - startDate.getDay());
        const endDate = new Date(lastDayOfMonth);
        endDate.setDate(endDate.getDate() + (6 - endDate.getDay()));
        const date = startDate;
        while (date <= endDate) {
            days.push(new Date(date));
            date.setDate(date.getDate() + 1);
        }
        return days;
    }, [firstDayOfMonth, lastDayOfMonth]);

    const filteredEvents = useMemo(() => {
        const deadlineEvents = (projects || [])
            .filter(p => {
                const deadlineDate = (p as Project & { deadlineDate?: string }).deadlineDate;
                return deadlineDate && deadlineDate.slice(0, 10) !== p.date.slice(0, 10);
            })
            .map(
                p =>
                    ({
                        ...p,
                        id: `${p.id}-deadline`,
                        projectName: `Deadline: ${p.projectName}`,
                        date: (p as Project & { deadlineDate?: string }).deadlineDate!,
                    }) as Project,
            );

        const all = [...projects, ...internalEvents, ...deadlineEvents];
        return all.filter(p => {
            const query = searchTerm.trim().toLocaleLowerCase();
            if (query) {
                const searchableValues = [p.projectName, p.clientName, p.projectType, p.location, p.notes];
                if (!searchableValues.some(value => value?.toLocaleLowerCase().includes(query))) return false;
            }
            const isInternalEvent = profile.eventTypes?.includes(p.projectType);
            if (isInternalEvent) {
                return filters.visibleEventTypes === null || filters.visibleEventTypes.has(p.projectType);
            }
            if (!filters.isClientProjectVisible) return false;
            if (filters.selectedClientId) {
                return p.clientId === filters.selectedClientId;
            }
            return true;
        });
    }, [projects, internalEvents, filters, profile.eventTypes, searchTerm]);

    const monthEvents = useMemo(() => {
        const monthStart = formatLocalDate(firstDayOfMonth);
        const monthEnd = formatLocalDate(lastDayOfMonth);
        return filteredEvents.filter(event => {
            if (!event.date) return false;
            const eventDate = event.date.slice(0, 10);
            return eventDate >= monthStart && eventDate <= monthEnd;
        });
    }, [filteredEvents, firstDayOfMonth, lastDayOfMonth]);

    const internalMonthEvents = useMemo(() => {
        const internalTypes = new Set(profile.eventTypes || []);
        return monthEvents.filter(
            event => !event.id.endsWith('-deadline') && (event.clientId === 'INTERNAL' || internalTypes.has(event.projectType)),
        );
    }, [monthEvents, profile.eventTypes]);

    const monthProjectEvents = useMemo(() => {
        const internalTypes = new Set(profile.eventTypes || []);
        return monthEvents.filter(
            event =>
                !event.id.endsWith('-deadline') &&
                Boolean(event.clientId) &&
                event.clientId !== 'INTERNAL' &&
                !internalTypes.has(event.projectType),
        );
    }, [monthEvents, profile.eventTypes]);

    const stats = useMemo(
        () => ({
            totalProjects: monthEvents.length,
            totalInternal: internalMonthEvents.length,
            totalClients: new Set(monthProjectEvents.map(event => event.clientId)).size,
        }),
        [monthEvents, internalMonthEvents, monthProjectEvents],
    );

    const clientsThisMonth = useMemo(() => {
        const monthStart = new Date(currentDate.getFullYear(), currentDate.getMonth(), 1);
        const monthEnd = new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 0);
        const clientIds = new Set<string>();
        (projects || [])
            .filter(p => {
                const d = new Date(p.date);
                return d >= monthStart && d <= monthEnd && p.clientId && p.clientId !== 'INTERNAL';
            })
            .forEach(p => clientIds.add(p.clientId));
        return Array.from(clientIds)
            .map(id => {
                const client = clients.find(c => c.id === id);
                return { id, name: client?.name || projects.find(p => p.clientId === id)?.clientName || 'Pengantin' };
            })
            .sort((a, b) => a.name.localeCompare(b.name));
    }, [projects, clients, currentDate]);

    const visibleClientsThisMonth = useMemo(() => {
        const visibleClientIds = new Set(monthProjectEvents.map(event => event.clientId));
        return clientsThisMonth.filter(client => visibleClientIds.has(client.id));
    }, [clientsThisMonth, monthProjectEvents]);

    const agendaByDate = useMemo(() => {
        const map = new Map<string, Project[]>();
        [...monthEvents]
            .sort((a, b) => {
                const dateDiff = new Date(a.date).getTime() - new Date(b.date).getTime();
                if (dateDiff !== 0) return dateDiff;
                return (a.startTime || '').localeCompare(b.startTime || '');
            })
            .forEach(event => {
                const dateKey = new Date(event.date).toDateString();
                if (!map.has(dateKey)) map.set(dateKey, []);
                map.get(dateKey)!.push(event);
            });
        return Array.from(map.entries());
    }, [monthEvents]);

    const eventsByDate = useMemo(() => {
        const map = new Map<string, Project[]>();
        filteredEvents.forEach(p => {
            const dateKey = new Date(p.date).toDateString();
            if (!map.has(dateKey)) map.set(dateKey, []);
            map.get(dateKey)!.push(p);
        });
        return map;
    }, [filteredEvents]);

    const handleOpenPanelForAdd = (date: Date) => {
        setSelectedEvent(null);
        setEventForm({ ...initialFormState, date: formatLocalDate(date) });
        setPanelMode('edit');
        setIsPanelOpen(true);
    };

    const handleOpenPanelForEdit = (event: Project) => {
        setSelectedEvent(event);
        setEventForm({
            id: event.id,
            projectName: event.projectName,
            projectType: event.projectType,
            date: event.date,
            startTime: event.startTime || '',
            endTime: event.endTime || '',
            notes: event.notes || '',
            image: event.image || '',
            location: event.location || '',
        });
        setPanelMode('detail');
        setIsPanelOpen(true);
    };

    const handleFormChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) =>
        setEventForm(prev => ({ ...prev, [e.target.name]: e.target.value }));

    const handleProjectNotesSave = async (notes: string) => {
        if (!selectedEvent) throw new Error('Tidak ada acara yang dipilih.');
        const projectId = selectedEvent.id.replace(/-deadline$/, '');
        const project = projects.find(item => item.id === projectId);
        if (!project) throw new Error('Data proyek tidak ditemukan.');

        const updated = await updateProjectInDb(project.id, { notes });
        setProjects(prev => prev.map(item => (item.id === project.id ? { ...item, notes: updated.notes } : item)));
        setSelectedEvent(prev =>
            prev?.id.replace(/-deadline$/, '') === project.id ? { ...prev, notes: updated.notes } : prev,
        );
    };

    const handleFormSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        const startAt = `${eventForm.date}T${eventForm.startTime || '00:00'}:00`;
        const defaultTimedEnd = eventForm.startTime ? new Date(startAt) : null;
        defaultTimedEnd?.setHours(defaultTimedEnd.getHours() + 1);
        const endAt = eventForm.endTime
            ? `${eventForm.date}T${eventForm.endTime}:00`
            : defaultTimedEnd
              ? `${formatLocalDate(defaultTimedEnd)}T${String(defaultTimedEnd.getHours()).padStart(2, '0')}:${String(defaultTimedEnd.getMinutes()).padStart(2, '0')}:00`
              : `${eventForm.date}T23:59:00`;
        const calendarEventInput = {
            title: eventForm.projectName.trim(),
            eventType: eventForm.projectType,
            date: eventForm.date,
            startAt,
            endAt,
            allDay: !eventForm.startTime,
            notes: eventForm.notes || undefined,
            location: eventForm.location || undefined,
            image: eventForm.image || undefined,
        };

        if (!calendarEventInput.title) {
            appAlert('Nama agenda wajib diisi.');
            return;
        }
        if (eventForm.endTime && !eventForm.startTime) {
            appAlert('Isi waktu mulai sebelum mengisi waktu selesai.');
            return;
        }
        const isInternalEvent = (profile.eventTypes || []).includes(eventForm.projectType);
        if (eventForm.startTime && eventForm.endTime) {
            const [sh, sm] = eventForm.startTime.split(':').map((n: string) => parseInt(n, 10));
            const [eh, em] = eventForm.endTime.split(':').map((n: string) => parseInt(n, 10));
            const startMin = sh * 60 + (sm || 0);
            const endMin = eh * 60 + (em || 0);
            if (endMin <= startMin) {
                appAlert('Waktu selesai harus lebih besar dari waktu mulai.');
                return;
            }
        }
        try {
            if (selectedEvent) {
                if (isInternalEvent && internalEvents.some(ev => ev.id === selectedEvent.id)) {
                    const updated = await updateCalendarEvent(selectedEvent.id, { ...calendarEventInput });
                    const updatedProject = calendarEventToCalendarProject(updated, projects);
                    setInternalEvents(prev => prev.map(p => (p.id === selectedEvent.id ? updatedProject : p)));
                    setSelectedEvent(updatedProject);
                    setPanelMode('detail');
                } else {
                    appAlert('Edit Acara Agenda pengantin dari halaman Acara Agenda. Kalender hanya mengedit Acara Agenda internal.');
                }
            } else {
                if (!isInternalEvent) {
                    appAlert('Untuk menambahkan Acara Agenda di Kalender, pilih jenis Acara Agenda internal.');
                    return;
                }
                const created = await createCalendarEvent(calendarEventInput);
                setInternalEvents(prev => [...prev, calendarEventToCalendarProject(created, projects)]);
                setIsPanelOpen(false);
            }
        } catch (err: unknown) {
            const message = err instanceof Error ? err.message : 'Coba lagi.';
            console.error('[Supabase][calendar_events.save] error:', err);
            appAlert(`Gagal menyimpan Acara Agenda. ${message}`);
        }
    };

    const handleDeleteEvent = async () => {
        if (!selectedEvent) return;
        const isCalendarEvent = internalEvents.some(event => event.id === selectedEvent.id);
        if (!isCalendarEvent) {
            appAlert('Agenda ini tidak ditemukan sebagai agenda internal Kalender, jadi tidak dapat dihapus dari sini.');
            return;
        }
        if (!(await confirmDialog(`Yakin ingin menghapus Acara Agenda "${selectedEvent.projectName}"?`))) return;
        try {
            await deleteCalendarEvent(selectedEvent.id);
            setInternalEvents(prev => prev.filter(p => p.id !== selectedEvent.id));
            setIsPanelOpen(false);
        } catch (err: unknown) {
            const message = err instanceof Error ? err.message : 'Coba lagi.';
            console.error('[Supabase][calendar_events.delete] error:', err);
            appAlert(`Gagal menghapus Acara Agenda. ${message}`);
        }
    };

    const handleFilterChange = (filterType: 'client' | 'event', value: boolean | string) => {
        if (filterType === 'client') {
            setFilters(prev => ({ ...prev, isClientProjectVisible: value as boolean }));
        } else {
            setFilters(prev => {
                const newSet = new Set(prev.visibleEventTypes ?? profile.eventTypes ?? []);
                if (newSet.has(value as string)) newSet.delete(value as string);
                else newSet.add(value as string);
                return { ...prev, visibleEventTypes: newSet };
            });
        }
    };

    const handleClientSelect = (clientId: string | null) => {
        setFilters(prev => ({ ...prev, selectedClientId: clientId }));
    };

    const activeFilterCount =
        Number(Boolean(searchTerm.trim())) +
        Number(!filters.isClientProjectVisible) +
        Number(Boolean(filters.selectedClientId)) +
        (filters.visibleEventTypes === null
            ? 0
            : (profile.eventTypes || []).filter(type => !filters.visibleEventTypes?.has(type)).length);

    const resetCalendarFilters = () => {
        setSearchTerm('');
        setFilters({
            isClientProjectVisible: true,
            visibleEventTypes: null,
            selectedClientId: null,
        });
    };

    const handleNavigateToProject = (projectId: string) => {
        const id = projectId.replace(/-deadline$/, '');
        const project = projects.find(item => item.id === id);
        if (project?.clientId) {
            handleNavigation(ViewType.CLIENTS, { type: 'VIEW_CLIENT_DETAILS', id: project.clientId });
        } else {
            handleNavigation(ViewType.CLIENTS);
        }
    };

    const handleNavigateToClient = (clientId: string) => {
        handleNavigation(ViewType.CLIENTS, { type: 'VIEW_CLIENT_DETAILS', id: clientId });
    };

    const updateSelectedEventTasks = async (nextTasks: NonNullable<Project['tasks']>, actionLabel: string) => {
        if (!selectedEvent) return;
        try {
            const updated = await updateCalendarEvent(selectedEvent.id, { tasks: nextTasks });
            const updatedProject = calendarEventToCalendarProject(updated, projects);
            setInternalEvents(prev => prev.map(p => (p.id === selectedEvent.id ? updatedProject : p)));
            setSelectedEvent(updatedProject);
        } catch (e) {
            console.error(`Failed to ${actionLabel}`, e);
        }
    };

    const handleTaskToggle = async (taskId: string, completed: boolean) => {
        if (!selectedEvent) return;
        const newTasks = (selectedEvent.tasks || []).map(t => (t.id === taskId ? { ...t, completed } : t));
        await updateSelectedEventTasks(newTasks, 'toggle task');
    };

    const handleTaskAdd = async (taskName: string) => {
        if (!selectedEvent) return;
        const newTask = { id: Date.now().toString(), name: taskName, completed: false };
        await updateSelectedEventTasks([...(selectedEvent.tasks || []), newTask], 'add task');
    };

    const handleTaskDelete = async (taskId: string) => {
        if (!selectedEvent) return;
        const newTasks = (selectedEvent.tasks || []).filter(t => t.id !== taskId);
        await updateSelectedEventTasks(newTasks, 'delete task');
    };

    const handlePrint = () => {
        window.print();
    };

    const handleExportICS = () => {
        if (!exportCalendarIcs(filteredEvents)) {
            appAlert('Tidak ada acara untuk diekspor.');
        }
    };

    const handleEventDrop = async (eventId: string, newDate: string) => {
        const event = internalEvents.find(e => e.id === eventId);
        if (!event || event.date === newDate) return;
        try {
            const updated = await updateCalendarEvent(eventId, { date: newDate });
            const updatedProject = calendarEventToCalendarProject(updated, projects);
            setInternalEvents(prev => prev.map(e => (e.id === eventId ? updatedProject : e)));
            if (selectedEvent?.id === eventId) setSelectedEvent(updatedProject);
        } catch (e) {
            console.error('Failed to drop/move event:', e);
            appAlert('Gagal memindahkan acara. Coba lagi.');
        }
    };

    const handlePrevPeriod = () => {
        if (viewMode === 'Year') {
            setSelectedYear(prev => prev - 1);
        } else if (viewMode === 'Day') {
            const newDate = new Date(currentDate);
            newDate.setDate(currentDate.getDate() - 1);
            setCurrentDate(newDate);
        } else if (viewMode === 'Week') {
            const newDate = new Date(currentDate);
            newDate.setDate(currentDate.getDate() - 7);
            setCurrentDate(newDate);
        } else {
            setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1));
        }
    };

    const handleNextPeriod = () => {
        if (viewMode === 'Year') {
            setSelectedYear(prev => prev + 1);
        } else if (viewMode === 'Day') {
            const newDate = new Date(currentDate);
            newDate.setDate(currentDate.getDate() + 1);
            setCurrentDate(newDate);
        } else if (viewMode === 'Week') {
            const newDate = new Date(currentDate);
            newDate.setDate(currentDate.getDate() + 7);
            setCurrentDate(newDate);
        } else {
            setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1));
        }
    };

    const handleToday = () => {
        setCurrentDate(new Date());
        setSelectedYear(new Date().getFullYear());
    };

    const handleTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
        const touch = e.touches[0];
        touchStartRef.current = { x: touch.clientX, y: touch.clientY };
    };

    const handleTouchEnd = (e: React.TouchEvent<HTMLDivElement>) => {
        const touchStart = touchStartRef.current;
        touchStartRef.current = null;
        if (!touchStart) return;
        const diffX = touchStart.x - e.changedTouches[0].clientX;
        const diffY = touchStart.y - e.changedTouches[0].clientY;
        if (Math.abs(diffX) < Math.abs(diffY) || Math.abs(diffX) < 50) return;

        if (diffX > 50) {
            if (viewMode === 'Day') setCurrentDate(prev => new Date(prev.getFullYear(), prev.getMonth(), prev.getDate() + 1));
            else if (viewMode === 'Week') setCurrentDate(prev => new Date(prev.getFullYear(), prev.getMonth(), prev.getDate() + 7));
            else if (viewMode === 'Month') setCurrentDate(prev => new Date(prev.getFullYear(), prev.getMonth() + 1, 1));
        } else if (diffX < -50) {
            if (viewMode === 'Day') setCurrentDate(prev => new Date(prev.getFullYear(), prev.getMonth(), prev.getDate() - 1));
            else if (viewMode === 'Week') setCurrentDate(prev => new Date(prev.getFullYear(), prev.getMonth(), prev.getDate() - 7));
            else if (viewMode === 'Month') setCurrentDate(prev => new Date(prev.getFullYear(), prev.getMonth() - 1, 1));
        }
    };

    return {
        currentDate,
        setCurrentDate,
        selectedYear,
        setSelectedYear,
        viewMode,
        setViewMode,
        isPanelOpen,
        setIsPanelOpen,
        selectedEvent,
        panelMode,
        setPanelMode,
        isInfoModalOpen,
        setIsInfoModalOpen,
        isGoogleCalendarFeedOpen,
        setIsGoogleCalendarFeedOpen,
        isMobileFilterOpen,
        setIsMobileFilterOpen,
        internalEvents,
        isLoadingEvents,
        calendarLoadError,
        retryCalendarLoad: () => setCalendarRetryToken(value => value + 1),
        selectedStatModal,
        setSelectedStatModal,
        searchTerm,
        setSearchTerm,
        filters,
        eventForm,
        daysInMonthGrid,
        monthEvents,
        internalMonthEvents,
        monthProjectEvents,
        stats,
        clientsThisMonth,
        visibleClientsThisMonth,
        agendaByDate,
        eventsByDate,
        activeFilterCount,
        handleOpenPanelForAdd,
        handleOpenPanelForEdit,
        handleFormChange,
        handleProjectNotesSave,
        handleFormSubmit,
        handleDeleteEvent,
        handleFilterChange,
        handleClientSelect,
        resetCalendarFilters,
        handleNavigateToProject,
        handleNavigateToClient,
        handleTaskToggle,
        handleTaskAdd,
        handleTaskDelete,
        handlePrint,
        handleExportICS,
        handleEventDrop,
        handlePrevPeriod,
        handleNextPeriod,
        handleToday,
        handleTouchStart,
        handleTouchEnd,
    };
}
