import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
    BookingStatus,
    Client,
    ContactChannel,
    Lead,
    LeadStatus,
    NavigationAction,
    Project,
    ViewType,
} from '../../../types';
import { deleteProject, updateProject } from '../../../services/projects';
import { createLead as createLeadRow, updateLead as updateLeadRow } from '../../../services/leads';
import { BookingEntry } from '../components/BookingListPanel';
import { confirmDialog } from '../../../shared/ui/ConfirmDialog';

interface UseBookingManagerParams {
    leads: Lead[];
    setLeads: React.Dispatch<React.SetStateAction<Lead[]>>;
    leadsLoaded: boolean;
    projectsLoaded: boolean;
    clients: Client[];
    projects: Project[];
    setProjects: React.Dispatch<React.SetStateAction<Project[]>>;
    handleNavigation: (view: ViewType, action?: NavigationAction) => void;
    showNotification: (message: string) => void;
}

export const useBookingManager = ({
    leads,
    setLeads,
    leadsLoaded,
    projectsLoaded,
    clients,
    projects,
    setProjects,
    handleNavigation,
    showNotification,
}: UseBookingManagerParams) => {
    const [dateFrom, setDateFrom] = useState('');
    const [dateTo, setDateTo] = useState('');
    const [searchQuery, setSearchQuery] = useState('');
    const [activeTab, setActiveTab] = useState<'new' | 'confirmed' | 'analytics'>('new');
    const [showVisualSummary, setShowVisualSummary] = useState(false);
    const [viewingProofUrl, setViewingProofUrl] = useState<string | null>(null);
    const [whatsappTemplateModal, setWhatsappTemplateModal] = useState<{ project: Project; client: Client } | null>(null);
    const [activeStatModal, setActiveStatModal] = useState<string | null>(null);
    const [isInfoModalOpen, setIsInfoModalOpen] = useState(false);
    const [mobileDateOpen, setMobileDateOpen] = useState(false);

    const activeBookingFilterCount = [dateFrom, dateTo].filter(Boolean).length;

    const allBookings = useMemo<BookingEntry[]>(() => {
        return projects
            .filter(p => p.bookingStatus)
            .map(project => {
                const lead =
                    leads.find(l => l.notes?.includes(project.clientId)) ||
                    ({
                        id: `lead-fallback-${project.id}`,
                        name: project.clientName,
                        date: project.date,
                    } as Lead);
                return { lead, project };
            })
            .sort((a, b) => new Date(b.lead.date).getTime() - new Date(a.lead.date).getTime());
    }, [projects, leads]);

    const newBookings = useMemo(
        () => allBookings.filter(b => b.project.bookingStatus === BookingStatus.BARU),
        [allBookings],
    );

    const confirmedBookings = useMemo(
        () => allBookings.filter(b => b.project.bookingStatus === BookingStatus.TERKONFIRMASI),
        [allBookings],
    );

    const matchesSearchAndDate = useCallback(
        (booking: BookingEntry) => {
            const from = dateFrom ? new Date(dateFrom) : null;
            const to = dateTo ? new Date(dateTo) : null;
            if (from) from.setHours(0, 0, 0, 0);
            if (to) to.setHours(23, 59, 59, 999);
            const bookingDate = new Date(booking.lead.date);
            const dateMatch = (!from || bookingDate >= from) && (!to || bookingDate <= to);

            const q = searchQuery.trim().toLowerCase();
            const searchMatch =
                !q ||
                booking.project.clientName.toLowerCase().includes(q) ||
                booking.project.projectName.toLowerCase().includes(q) ||
                (booking.project.packageName && booking.project.packageName.toLowerCase().includes(q)) ||
                (booking.project.location && booking.project.location.toLowerCase().includes(q));

            return dateMatch && searchMatch;
        },
        [dateFrom, dateTo, searchQuery],
    );

    const filteredNewBookings = useMemo(
        () => newBookings.filter(matchesSearchAndDate),
        [newBookings, matchesSearchAndDate],
    );

    const filteredConfirmedBookings = useMemo(
        () => confirmedBookings.filter(matchesSearchAndDate),
        [confirmedBookings, matchesSearchAndDate],
    );

    const syncedClientIds = useRef(new Set<string>());
    const syncingClientIds = useRef(new Set<string>());
    const hasSyncedExistingBookings = useRef(false);

    const syncBookingToLead = useCallback(
        async (project: Project) => {
            const clientId = project.clientId;
            if (!clientId || syncedClientIds.current.has(clientId) || syncingClientIds.current.has(clientId)) return;
            syncingClientIds.current.add(clientId);

            try {
                const client = clients.find(item => item.id === clientId);
                const clientName = client?.name || project.clientName;
                const existingLead =
                    leads.find(lead => lead.notes?.includes(clientId)) ||
                    leads.find(lead => lead.name.trim().toLowerCase() === clientName.trim().toLowerCase());
                const linkedNotes = existingLead?.notes?.includes(clientId)
                    ? existingLead.notes
                    : [existingLead?.notes, `Dikonversi menjadi Pengantin ID: ${clientId}`].filter(Boolean).join('\n');

                if (existingLead) {
                    if (existingLead.status === LeadStatus.CONVERTED && existingLead.notes?.includes(clientId)) {
                        syncedClientIds.current.add(clientId);
                        return;
                    }
                    const updated = await updateLeadRow(existingLead.id, {
                        status: LeadStatus.CONVERTED,
                        notes: linkedNotes,
                    });
                    setLeads(prev => prev.map(lead => (lead.id === updated.id ? updated : lead)));
                } else {
                    const created = await createLeadRow({
                        name: clientName,
                        contactChannel: ContactChannel.OTHER,
                        location: project.location || '',
                        status: LeadStatus.CONVERTED,
                        date: project.date || new Date().toISOString(),
                        notes: `Dikonversi dari booking terkonfirmasi. Pengantin ID: ${clientId}`,
                        whatsapp: client?.whatsapp || client?.phone || undefined,
                        address: client?.address || client?.homeAddress || undefined,
                    });
                    setLeads(prev => (prev.some(lead => lead.id === created.id) ? prev : [created, ...prev]));
                }
                syncedClientIds.current.add(clientId);
            } finally {
                syncingClientIds.current.delete(clientId);
            }
        },
        [clients, leads, setLeads],
    );

    useEffect(() => {
        if (!leadsLoaded || !projectsLoaded || hasSyncedExistingBookings.current) return;
        hasSyncedExistingBookings.current = true;

        void (async () => {
            for (const booking of confirmedBookings) {
                try {
                    await syncBookingToLead(booking.project);
                } catch (error) {
                    console.warn('[Booking] Failed to sync confirmed booking to conversions:', error);
                }
            }
        })();
    }, [leadsLoaded, projectsLoaded, confirmedBookings, syncBookingToLead]);

    const packageDonutData = useMemo(() => {
        const packageCounts = allBookings.reduce((acc, booking) => {
            const name = booking.project.packageName || 'Unknown';
            acc[name] = (acc[name] || 0) + 1;
            return acc;
        }, {} as Record<string, number>);

        const colors = ['#3b82f6', '#10b981', '#f97316', '#8b5cf6', '#ef4444'];
        return Object.entries(packageCounts).map(([label, value], i) => ({
            label,
            value,
            color: colors[i % colors.length],
        }));
    }, [allBookings]);

    const mostPopularPackage = useMemo(() => {
        const counts = allBookings.reduce((acc, p) => {
            acc[p.project.packageName] = (acc[p.project.packageName] || 0) + 1;
            return acc;
        }, {} as Record<string, number>);
        return Object.keys(counts).sort((a, b) => counts[b] - counts[a])[0] || 'N/A';
    }, [allBookings]);

    const statModalData = useMemo(() => {
        if (!activeStatModal) return { title: '', bookings: [] as BookingEntry[] };

        switch (activeStatModal) {
            case 'total':
                return { title: 'Semua Booking', bookings: allBookings };
            case 'value':
                return { title: 'Semua Booking (berdasarkan Nilai)', bookings: allBookings };
            case 'popular':
                return {
                    title: `Booking untuk Package: ${mostPopularPackage}`,
                    bookings: allBookings.filter(b => b.project.packageName === mostPopularPackage),
                };
            case 'new':
                return { title: 'Booking Baru', bookings: newBookings };
            default:
                return { title: '', bookings: [] as BookingEntry[] };
        }
    }, [activeStatModal, allBookings, newBookings, mostPopularPackage]);

    const handleDeleteBooking = async (projectId: string, clientName: string) => {
        if (!(await confirmDialog(`Apakah Anda yakin ingin menghapus booking untuk ${clientName}? Tindakan ini tidak dapat dibatalkan.`))) return;
        try {
            await deleteProject(projectId);
            setProjects(prev => prev.filter(p => p.id !== projectId));
            showNotification('Booking berhasil dihapus.');
        } catch (err) {
            console.error('[Booking] Failed to delete booking:', err);
            showNotification('Gagal menghapus booking. Silakan coba lagi.');
        }
    };

    const handleEditBooking = (clientId: string) => {
        handleNavigation(ViewType.CLIENTS, { type: 'VIEW_CLIENT_DETAILS', id: clientId });
    };

    const handleStatusChange = async (projectId: string, newStatus: BookingStatus) => {
        const prevStatus = projects.find(p => p.id === projectId)?.bookingStatus;
        const project = projects.find(p => p.id === projectId);
        setProjects(prev => prev.map(p => (p.id === projectId ? { ...p, bookingStatus: newStatus } : p)));
        try {
            await updateProject(projectId, { bookingStatus: newStatus });
        } catch (err) {
            console.warn('[Booking] Failed to persist booking status:', err);
            setProjects(prev => prev.map(p => (p.id === projectId ? { ...p, bookingStatus: prevStatus } : p)));
            showNotification('Gagal menyimpan perubahan status booking. Silakan coba lagi.');
            return;
        }

        if (newStatus === BookingStatus.TERKONFIRMASI && project) {
            try {
                await syncBookingToLead(project);
            } catch (err) {
                console.warn('[Booking] Failed to sync confirmed booking to conversions:', err);
                showNotification('Booking dikonfirmasi, tetapi data konversi gagal disinkronkan.');
                return;
            }
        }

        showNotification(`Booking berhasil ${newStatus === BookingStatus.TERKONFIRMASI ? 'dikonfirmasi' : 'ditolak'}.`);
    };

    return {
        dateFrom,
        setDateFrom,
        dateTo,
        setDateTo,
        searchQuery,
        setSearchQuery,
        activeTab,
        setActiveTab,
        showVisualSummary,
        setShowVisualSummary,
        viewingProofUrl,
        setViewingProofUrl,
        whatsappTemplateModal,
        setWhatsappTemplateModal,
        activeStatModal,
        setActiveStatModal,
        isInfoModalOpen,
        setIsInfoModalOpen,
        mobileDateOpen,
        setMobileDateOpen,
        activeBookingFilterCount,
        allBookings,
        newBookings,
        confirmedBookings,
        filteredNewBookings,
        filteredConfirmedBookings,
        packageDonutData,
        mostPopularPackage,
        statModalData,
        handleDeleteBooking,
        handleEditBooking,
        handleStatusChange,
    };
};
