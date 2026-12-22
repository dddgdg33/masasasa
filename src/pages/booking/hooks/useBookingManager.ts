import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
    BookingStatus,
    Client,
    ContactChannel,
    Lead,
    LeadStatus,
    NavigationAction,
    PaymentStatus,
    Project,
    ViewType,
} from '../../../types';
import { Booking } from '../../../types/bookings';
import { createProject, deleteProject, updateProject } from '../../../services/projects';
import { deleteBooking, relinkBookingTransactionsToProject, removeBookingDpTransactions, updateBooking } from '../../../services/bookings';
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
    bookings: Booking[];
    setBookings: React.Dispatch<React.SetStateAction<Booking[]>>;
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
    bookings,
    setBookings,
    handleNavigation,
    showNotification,
}: UseBookingManagerParams) => {
    const [dateFrom, setDateFrom] = useState('');
    const [dateTo, setDateTo] = useState('');
    const [searchQuery, setSearchQuery] = useState('');
    const [activeTab, setActiveTab] = useState<'new' | 'confirmed' | 'rejected' | 'analytics'>('new');
    const [showVisualSummary, setShowVisualSummary] = useState(false);
    const [viewingProofUrl, setViewingProofUrl] = useState<string | null>(null);
    const [whatsappTemplateModal, setWhatsappTemplateModal] = useState<{ project: Project; client: Client } | null>(null);
    const [activeStatModal, setActiveStatModal] = useState<string | null>(null);
    const [isInfoModalOpen, setIsInfoModalOpen] = useState(false);
    const [mobileDateOpen, setMobileDateOpen] = useState(false);

    const activeBookingFilterCount = [dateFrom, dateTo].filter(Boolean).length;

    // Map bookings to BookingEntry format (primary source: bookings table)
    const allBookings = useMemo<BookingEntry[]>(() => {
        const bookingEntries: BookingEntry[] = bookings.map(booking => {
            const clientId = booking.clientId;
            const client = clients.find(c => c.id === clientId);
            const matchedLead = clientId
                ? leads.find(l => l.convertedClientId === clientId) ||
                  leads.find(l => l.notes?.includes(clientId))
                : undefined;
            const lead = matchedLead || ({
                id: `lead-fallback-${booking.id}`,
                name: booking.clientName,
                date: booking.date,
            } as Lead);
            // Create a synthetic project object for BookingEntry compatibility
            const syntheticProject: Project = {
                id: booking.id,
                projectName: booking.projectName,
                clientName: booking.clientName,
                clientId: clientId || '',
                projectType: booking.projectType,
                packageName: booking.packageName,
                packageId: booking.packageId || '',
                date: booking.date,
                location: booking.location,
                address: booking.address,
                totalCost: booking.totalCost,
                amountPaid: booking.amountPaid,
                dpProofUrl: booking.dpProofUrl,
                bookingStatus: booking.status,
                // Fill in minimal required fields
                progress: 0,
                status: 'Dikonfirmasi',
                paymentStatus: PaymentStatus.BELUM_BAYAR,
                notes: booking.notes,
                addOns: booking.addOns,
                additionalPackages: booking.additionalPackages,
                completedDigitalItems: booking.completedDigitalItems,
            };
            return { lead, project: syntheticProject };
        });

        // Fallback: include legacy projects with booking_status (for backward compatibility)
        const legacyEntries: BookingEntry[] = projects
            .filter(p => p.bookingStatus && !bookings.some(b => b.projectId === p.id))
            .map(project => {
                const matchedLead = project.clientId
                    ? leads.find(l => l.convertedClientId === project.clientId) ||
                      leads.find(l => l.notes?.includes(project.clientId))
                    : undefined;
                const lead = matchedLead || ({
                    id: `lead-fallback-${project.id}`,
                    name: project.clientName,
                    date: project.date,
                } as Lead);
                return { lead, project };
            });

        return [...bookingEntries, ...legacyEntries]
            .sort((a, b) => new Date(b.lead.date).getTime() - new Date(a.lead.date).getTime());
    }, [bookings, projects, leads, clients]);

    const newBookings = useMemo(
        () => allBookings.filter(b => b.project.bookingStatus === BookingStatus.BARU),
        [allBookings],
    );

    const confirmedBookings = useMemo(
        () => allBookings.filter(b => b.project.bookingStatus === BookingStatus.TERKONFIRMASI),
        [allBookings],
    );

    const rejectedBookings = useMemo(
        () => allBookings.filter(b => b.project.bookingStatus === BookingStatus.DITOLAK),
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

    const filteredRejectedBookings = useMemo(
        () => rejectedBookings.filter(matchesSearchAndDate),
        [rejectedBookings, matchesSearchAndDate],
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
                // Untuk entri booking, project.id adalah id booking; pakai id proyek asli bila ada.
                const linkedProjectId = bookings.find(item => item.id === project.id)?.projectId;
                const existingLead =
                    leads.find(lead => lead.convertedClientId === clientId) ||
                    leads.find(lead => lead.notes?.includes(clientId)) ||
                    leads.find(lead => lead.name.trim().toLowerCase() === clientName.trim().toLowerCase());
                const linkedNotes = existingLead?.notes?.includes(clientId)
                    ? existingLead.notes
                    : [existingLead?.notes, `Dikonversi menjadi Pengantin ID: ${clientId}`].filter(Boolean).join('\n');

                if (existingLead) {
                    if (existingLead.status === LeadStatus.CONVERTED && existingLead.convertedClientId === clientId) {
                        syncedClientIds.current.add(clientId);
                        return;
                    }
                    const updated = await updateLeadRow(existingLead.id, {
                        status: LeadStatus.CONVERTED,
                        notes: linkedNotes,
                        convertedClientId: clientId,
                        convertedProjectId: linkedProjectId || project.id,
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
                        convertedClientId: clientId,
                        convertedProjectId: linkedProjectId || project.id,
                    });
                    setLeads(prev => (prev.some(lead => lead.id === created.id) ? prev : [created, ...prev]));
                }
                syncedClientIds.current.add(clientId);
            } finally {
                syncingClientIds.current.delete(clientId);
            }
        },
        [bookings, clients, leads, setLeads],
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
            // Check if this is a booking (from bookings table) or legacy project
            const booking = bookings.find(b => b.id === projectId);
            if (booking) {
                await deleteBooking(projectId);
                setBookings(prev => prev.filter(b => b.id !== projectId));
            } else {
                // Legacy: delete the project
                await deleteProject(projectId);
                setProjects(prev => prev.filter(p => p.id !== projectId));
            }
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
        const booking = bookings.find(b => b.id === projectId);
        const prevStatus = booking?.status || projects.find(p => p.id === projectId)?.bookingStatus;
        const project = projects.find(p => p.id === projectId);

        if (booking) {
            // Update booking table
            setBookings(prev => prev.map(b => (b.id === projectId ? { ...b, status: newStatus } : b)));
            try {
                await updateBooking(projectId, { status: newStatus });
            } catch (err) {
                console.warn('[Booking] Failed to persist booking status:', err);
                setBookings(prev => prev.map(b => (b.id === projectId ? { ...b, status: booking.status } : b)));
                showNotification('Gagal menyimpan perubahan status booking. Silakan coba lagi.');
                return;
            }
        } else if (project) {
            // Legacy: update project table
            setProjects(prev => prev.map(p => (p.id === projectId ? { ...p, bookingStatus: newStatus } : p)));
            try {
                await updateProject(projectId, { bookingStatus: newStatus });
            } catch (err) {
                console.warn('[Booking] Failed to persist booking status:', err);
                setProjects(prev => prev.map(p => (p.id === projectId ? { ...p, bookingStatus: prevStatus ?? undefined } : p)));
                showNotification('Gagal menyimpan perubahan status booking. Silakan coba lagi.');
                return;
            }
        }

        if (newStatus === BookingStatus.DITOLAK && booking) {
            // Booking ditolak: DP yang belum masuk ke ledger acara ditarik dari keuangan.
            try {
                await removeBookingDpTransactions(booking.id);
            } catch (err) {
                console.warn('[Booking] Failed to remove DP transactions:', err);
                showNotification('Booking ditolak, tetapi transaksi DP gagal dihapus dari keuangan.');
                return;
            }
        }

        if (newStatus === BookingStatus.TERKONFIRMASI && booking && !booking.projectId) {
            // Konfirmasi booking → buat Project dan tautkan booking.projectId
            try {
                const remaining = booking.totalCost - booking.amountPaid;
                const createdProject = await createProject({
                    projectName: booking.projectName,
                    clientName: booking.clientName,
                    clientId: booking.clientId || '',
                    projectType: booking.projectType,
                    packageName: booking.packageName,
                    packageId: booking.packageId,
                    date: booking.date,
                    location: booking.location,
                    address: booking.address,
                    status: 'Dikonfirmasi',
                    totalCost: booking.totalCost,
                    amountPaid: booking.amountPaid,
                    paymentStatus: booking.amountPaid > 0
                        ? (remaining <= 0 ? PaymentStatus.LUNAS : PaymentStatus.DP_TERBAYAR)
                        : PaymentStatus.BELUM_BAYAR,
                    notes: booking.notes,
                    durationSelection: booking.durationSelection,
                    unitPrice: booking.unitPrice,
                    promoCodeId: booking.promoCodeId,
                    discountAmount: booking.discountAmount,
                    transportCost: booking.transportCost,
                    dpProofUrl: booking.dpProofUrl,
                    completedDigitalItems: booking.completedDigitalItems,
                    addOns: booking.addOns,
                    additionalPackages: booking.additionalPackages,
                    sourceLeadId: booking.leadId,
                });
                await updateBooking(booking.id, { projectId: createdProject.id, status: BookingStatus.TERKONFIRMASI });
                setBookings(prev => prev.map(b => (b.id === booking.id ? { ...b, projectId: createdProject.id } : b)));
                setProjects(prev => prev.some(p => p.id === createdProject.id) ? prev : [createdProject, ...prev]);
                await relinkBookingTransactionsToProject(booking.id, createdProject.id);
            } catch (err) {
                console.error('[Booking] Gagal membuat proyek dari booking:', err);
                showNotification('Booking dikonfirmasi, tetapi pembuatan proyek gagal. Coba lagi.');
                return;
            }
        }

        if (newStatus === BookingStatus.TERKONFIRMASI && (project || booking)) {
            try {
                await syncBookingToLead(project || (booking as any));
            } catch (err) {
                console.warn('[Booking] Failed to sync confirmed booking to conversions:', err);
                showNotification('Booking dikonfirmasi, tetapi data konversi gagal disinkronkan.');
                return;
            }
        }

        showNotification(`Booking berhasil ${newStatus === BookingStatus.TERKONFIRMASI ? 'dikonfirmasi' : 'ditolak'}.`);
    };

    const handleRejectBooking = (projectId: string) => {
        void handleStatusChange(projectId, BookingStatus.DITOLAK);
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
        rejectedBookings,
        filteredNewBookings,
        filteredConfirmedBookings,
        filteredRejectedBookings,
        packageDonutData,
        mostPopularPackage,
        statModalData,
        handleDeleteBooking,
        handleEditBooking,
        handleStatusChange,
        handleRejectBooking,
    };
};
