import React, { useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { AddOn, ContactChannel, Lead, LeadStatus, Package, Profile } from '../../../types';
import { resolveLeadStatus } from '../../../constants';
import { listLeadsPaginated } from '../../../services/leads';
import { buildPackageRegionOptions } from '../../../utils/packageRegions';
import { statusConfig } from '../leadConfig';
import { ActiveLeadCardFilter, LeadStatCardTriggerType } from './leadsTypes';

interface UseLeadsAnalyticsParams {
    leads: Lead[];
    packages: Package[];
    addOns: AddOn[];
    userProfile: Profile;
    searchTerm: string;
    sourceFilter: ContactChannel | 'all';
    cityFilter: string;
    dateFrom: string;
    dateTo: string;
    activeCardFilter: ActiveLeadCardFilter | null;
    setActiveCardFilter: React.Dispatch<React.SetStateAction<ActiveLeadCardFilter | null>>;
    mobileStatusTab: 'all' | LeadStatus;
    hiddenColumns: Set<LeadStatus>;
    currentPage: number;
    itemsPerPage: number;
    activeStatModal: string | null;
    setActiveStatModal: React.Dispatch<React.SetStateAction<string | null>>;
}

export function useLeadsAnalytics({
    leads,
    packages,
    addOns,
    userProfile,
    searchTerm,
    sourceFilter,
    cityFilter,
    dateFrom,
    dateTo,
    activeCardFilter,
    setActiveCardFilter,
    mobileStatusTab,
    hiddenColumns,
    currentPage,
    itemsPerPage,
    activeStatModal,
    setActiveStatModal,
}: UseLeadsAnalyticsParams) {
    const activeLeadFilterCount =
        (sourceFilter !== 'all' ? 1 : 0) +
        (cityFilter !== 'all' ? 1 : 0) +
        (dateFrom ? 1 : 0) +
        (dateTo ? 1 : 0) +
        (activeCardFilter ? 1 : 0);

    const leadSourceOptions = useMemo(() => {
        const configured = userProfile.leadSources?.length ? userProfile.leadSources : Object.values(ContactChannel);
        const inUse = leads.map(lead => lead.contactChannel as string).filter(Boolean);
        return Array.from(new Set([...configured, ...inUse]));
    }, [userProfile.leadSources, leads]);

    const unionRegions = useMemo(() => {
        const extraValues = new Set<string>();
        packages.forEach(p => {
            const region = String(p.region || '').trim();
            if (region) extraValues.add(region);
        });
        addOns.forEach(a => {
            const region = String(a.region || '').trim();
            if (region) extraValues.add(region);
        });
        return buildPackageRegionOptions(
            Array.from(extraValues).sort((a, b) => a.localeCompare(b)),
            userProfile.publicPageConfig?.packageRegions,
        );
    }, [packages, addOns, userProfile.publicPageConfig?.packageRegions]);

    // Wilayah yang benar-benar punya paket/add-on, untuk tautan booking/katalog publik.
    const regionsWithContent = useMemo(() => {
        const hasContent = (region: string) => {
            const key = region.trim().toLowerCase();
            return packages.some(p => String(p.region || '').trim().toLowerCase() === key)
                || addOns.some(a => String(a.region || '').trim().toLowerCase() === key);
        };
        return unionRegions.filter(region => hasContent(region.value));
    }, [unionRegions, packages, addOns]);

    const uniqueCities = useMemo(() => {
        const set = new Set<string>();
        leads.forEach(l => {
            const c = (l.location || '').trim();
            if (c) set.add(c);
        });
        return Array.from(set).sort((a, b) => a.localeCompare(b, 'id'));
    }, [leads]);

    const resolvedLeads = useMemo(() => leads.map(lead => {
        const status = resolveLeadStatus(lead);
        return status === lead.status ? lead : { ...lead, status };
    }), [leads]);

    const filteredLeads = useMemo(() => resolvedLeads.filter(lead => {
        const searchMatch = searchTerm === '' ||
            lead.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            (lead.notes && lead.notes.toLowerCase().includes(searchTerm.toLowerCase())) ||
            (lead.location && lead.location.toLowerCase().includes(searchTerm.toLowerCase()));

        const sourceMatch = sourceFilter === 'all' || lead.contactChannel === sourceFilter;
        const cityMatch = cityFilter === 'all' || (lead.location && lead.location.trim().toLowerCase() === cityFilter.toLowerCase());

        const from = dateFrom ? new Date(dateFrom) : null;
        const to = dateTo ? new Date(dateTo) : null;
        if (from) from.setHours(0, 0, 0, 0);
        if (to) to.setHours(23, 59, 59, 999);
        const leadDate = new Date(lead.date);
        const dateMatch = (!from || leadDate >= from) && (!to || leadDate <= to);

        if (!searchMatch || !sourceMatch || !cityMatch || !dateMatch) return false;

        if (activeCardFilter) {
            if (activeCardFilter.type === 'city' && activeCardFilter.value) {
                const loc = (lead.location || '').trim().toLowerCase();
                if (loc !== activeCardFilter.value.toLowerCase()) return false;
            } else if (activeCardFilter.type === 'event_month' && activeCardFilter.value) {
                if (!lead.eventDate) return false;
                const d = new Date(lead.eventDate);
                if (isNaN(d.getTime())) return false;
                const m = d.toLocaleDateString('id-ID', { month: 'short', year: 'numeric' });
                if (m.toLowerCase() !== activeCardFilter.value.toLowerCase()) return false;
            } else if (activeCardFilter.type === 'source' && activeCardFilter.value) {
                if (lead.contactChannel !== activeCardFilter.value) return false;
            } else if (activeCardFilter.type === 'active') {
                if (lead.status !== LeadStatus.DISCUSSION && lead.status !== LeadStatus.FOLLOW_UP) return false;
            } else if (activeCardFilter.type === 'converted') {
                if (lead.status !== LeadStatus.CONVERTED) return false;
            }
        }

        return true;
    }), [resolvedLeads, searchTerm, sourceFilter, cityFilter, dateFrom, dateTo, activeCardFilter]);

    const activeLeadStatus = mobileStatusTab === 'all'
        ? (activeCardFilter?.type === 'active' ? 'active' : activeCardFilter?.type === 'converted' ? LeadStatus.CONVERTED : undefined)
        : mobileStatusTab;
    const effectiveLeadSource = activeCardFilter?.type === 'source' ? activeCardFilter.value : sourceFilter;
    const effectiveLeadCity = activeCardFilter?.type === 'city' ? activeCardFilter.value : cityFilter;

    const leadPageQuery = useQuery({
        queryKey: ['leads', 'page', currentPage, itemsPerPage, searchTerm, effectiveLeadSource, effectiveLeadCity, dateFrom, dateTo, activeLeadStatus],
        queryFn: () => listLeadsPaginated(currentPage, itemsPerPage, {
            search: searchTerm,
            source: effectiveLeadSource === 'all' ? undefined : effectiveLeadSource,
            city: effectiveLeadCity === 'all' ? undefined : effectiveLeadCity,
            dateFrom: dateFrom || undefined,
            dateTo: dateTo || undefined,
            status: activeLeadStatus === 'active' ? undefined : activeLeadStatus,
            activeOnly: activeLeadStatus === 'active',
        }),
        placeholderData: previous => previous,
    });

    const paginatedLeads = useMemo(() => (leadPageQuery.data?.leads || []).map(lead => {
        const status = resolveLeadStatus(lead);
        return status === lead.status ? lead : { ...lead, status };
    }), [leadPageQuery.data?.leads]);
    const leadPageTotal = leadPageQuery.data?.total || 0;

    const leadColumns = useMemo(() => {
        const columns: Record<LeadStatus, Lead[]> = {
            [LeadStatus.DISCUSSION]: [],
            [LeadStatus.FOLLOW_UP]: [],
            [LeadStatus.CONVERTED]: [],
            [LeadStatus.REJECTED]: [],
        };
        filteredLeads.forEach(lead => {
            columns[lead.status]?.push(lead);
        });
        return columns;
    }, [filteredLeads]);

    const paginatedLeadColumns = useMemo(() => {
        const columns: Record<LeadStatus, Lead[]> = {
            [LeadStatus.DISCUSSION]: [],
            [LeadStatus.FOLLOW_UP]: [],
            [LeadStatus.CONVERTED]: [],
            [LeadStatus.REJECTED]: [],
        };
        paginatedLeads.forEach(lead => {
            columns[lead.status]?.push(lead);
        });
        return Object.entries(columns).filter(([status]) => !hiddenColumns.has(status as LeadStatus));
    }, [paginatedLeads, hiddenColumns]);

    const paginatedMobileColumns = useMemo(() => {
        if (mobileStatusTab === 'all') return paginatedLeadColumns;
        return paginatedLeadColumns.filter(([status]) => status === mobileStatusTab);
    }, [paginatedLeadColumns, mobileStatusTab]);

    const totalLeads = resolvedLeads.length;
    const activeLeads = resolvedLeads.filter(l => l.status === LeadStatus.DISCUSSION || l.status === LeadStatus.FOLLOW_UP).length;
    const discussionLeads = resolvedLeads.filter(l => l.status === LeadStatus.DISCUSSION).length;
    const followUpLeads = resolvedLeads.filter(l => l.status === LeadStatus.FOLLOW_UP).length;
    const convertedLeads = resolvedLeads.filter(l => l.status === LeadStatus.CONVERTED).length;
    const rejectedLeads = resolvedLeads.filter(l => l.status === LeadStatus.REJECTED).length;
    const conversionRate = totalLeads > 0 ? Math.round((convertedLeads / totalLeads) * 100) : 0;
    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const newThisMonth = leads.filter(l => new Date(l.date) >= startOfMonth).length;

    const cityStats = useMemo(() => {
        const map = new Map<string, number>();
        leads.forEach(l => {
            const c = (l.location || '').trim();
            if (c) map.set(c, (map.get(c) || 0) + 1);
        });
        const sorted = Array.from(map.entries()).sort((a, b) => b[1] - a[1]);
        const top = sorted[0];
        return {
            topCity: top ? top[0] : (leads.length > 0 ? 'Belum Diisi' : '-'),
            topCount: top ? top[1] : 0,
            hasData: Boolean(top),
            ranking: sorted,
        };
    }, [leads]);

    const eventMonthStats = useMemo(() => {
        const map = new Map<string, number>();
        let withDateCount = 0;
        leads.forEach(l => {
            if (l.eventDate) {
                withDateCount++;
                const d = new Date(l.eventDate);
                if (!isNaN(d.getTime())) {
                    const key = d.toLocaleDateString('id-ID', { month: 'short', year: 'numeric' });
                    map.set(key, (map.get(key) || 0) + 1);
                }
            }
        });
        const sorted = Array.from(map.entries()).sort((a, b) => b[1] - a[1]);
        const top = sorted[0];
        return {
            topMonth: top ? top[0] : (withDateCount > 0 ? 'Ada Jadwal' : '-'),
            topCount: top ? top[1] : 0,
            withDateCount,
            hasData: Boolean(top),
            ranking: sorted,
        };
    }, [leads]);

    const sourceStats = useMemo(() => {
        const map = new Map<ContactChannel, number>();
        leads.forEach(l => {
            const ch = l.contactChannel || ContactChannel.OTHER;
            map.set(ch, (map.get(ch) || 0) + 1);
        });
        const sorted = Array.from(map.entries()).sort((a, b) => b[1] - a[1]);
        const top = sorted[0];
        return {
            topSource: top ? top[0] : (leads.length > 0 ? 'Lainnya' : '-'),
            topCount: top ? top[1] : 0,
            hasData: Boolean(top),
            ranking: sorted,
        };
    }, [leads]);

    const modalData = useMemo<{ title: string; items: Lead[]; groupedItems: Record<string, Lead[]> | null }>(() => {
        if (!activeStatModal) return { title: '', items: [], groupedItems: null };
        switch (activeStatModal) {
            case 'all': return { title: `Semua Calon Pengantin (${leads.length})`, items: leads, groupedItems: null };
            case 'active': return { title: `Calon Pengantin Perlu Tindakan (${activeLeads})`, items: resolvedLeads.filter(l => l.status === LeadStatus.DISCUSSION || l.status === LeadStatus.FOLLOW_UP), groupedItems: null };
            case 'discussion': return { title: `Sedang Diskusi (${discussionLeads})`, items: resolvedLeads.filter(l => l.status === LeadStatus.DISCUSSION), groupedItems: null };
            case 'followup': return { title: `Menunggu Follow Up (${followUpLeads})`, items: resolvedLeads.filter(l => l.status === LeadStatus.FOLLOW_UP), groupedItems: null };
            case 'converted': return { title: `Dikonversi Menjadi Pengantin (${convertedLeads})`, items: resolvedLeads.filter(l => l.status === LeadStatus.CONVERTED), groupedItems: null };
            case 'rejected': return { title: `Ditolak / Tidak Berlanjut (${rejectedLeads})`, items: resolvedLeads.filter(l => l.status === LeadStatus.REJECTED), groupedItems: null };
            case 'new': {
                const n = new Date();
                const som = new Date(n.getFullYear(), n.getMonth(), 1);
                return { title: 'Calon Pengantin Baru Bulan Ini', items: leads.filter(l => new Date(l.date) >= som), groupedItems: null };
            }
            case 'city': {
                const targetCity = cityStats.topCity;
                const matched = leads.filter(l => (l.location || '').trim().toLowerCase() === targetCity.toLowerCase());
                return { title: `Calon Pengantin di Kota "${targetCity}" (${matched.length})`, items: matched, groupedItems: null };
            }
            case 'location': {
                const leadsByLocation = leads.reduce((acc, lead) => {
                    const location = lead.location.trim() || 'Tidak Diketahui';
                    if (!acc[location]) acc[location] = [];
                    acc[location].push(lead);
                    return acc;
                }, {} as Record<string, Lead[]>);
                return { title: 'Peringkat Calon Pengantin Berdasarkan Wilayah / Kota', items: [], groupedItems: leadsByLocation };
            }
            case 'event_month': {
                const targetMonth = eventMonthStats.topMonth;
                const matched = leads.filter(l => {
                    if (!l.eventDate) return false;
                    const d = new Date(l.eventDate);
                    return !isNaN(d.getTime()) && d.toLocaleDateString('id-ID', { month: 'short', year: 'numeric' }) === targetMonth;
                });
                return { title: `Calon Pengantin Acara Bulan "${targetMonth}" (${matched.length})`, items: matched, groupedItems: null };
            }
            case 'month': {
                const leadsByMonth = leads.reduce((acc, lead) => {
                    let key = 'Belum Ada Tanggal Acara';
                    if (lead.eventDate) {
                        const d = new Date(lead.eventDate);
                        if (!isNaN(d.getTime())) {
                            key = d.toLocaleDateString('id-ID', { month: 'long', year: 'numeric' });
                        }
                    }
                    if (!acc[key]) acc[key] = [];
                    acc[key].push(lead);
                    return acc;
                }, {} as Record<string, Lead[]>);
                return { title: 'Jadwal Acara Calon Pengantin Berdasarkan Bulan', items: [], groupedItems: leadsByMonth };
            }
            case 'source': {
                const targetSource = sourceStats.topSource;
                const matched = leads.filter(l => (l.contactChannel || ContactChannel.OTHER) === targetSource);
                return { title: `Calon Pengantin dari Sumber "${targetSource}" (${matched.length})`, items: matched, groupedItems: null };
            }
            case 'all_source': {
                const leadsBySource = leads.reduce((acc, lead) => {
                    const source = lead.contactChannel || ContactChannel.OTHER;
                    if (!acc[source]) acc[source] = [];
                    acc[source].push(lead);
                    return acc;
                }, {} as Record<string, Lead[]>);
                return { title: 'Calon Pengantin Berdasarkan Sumber Kontak', items: [], groupedItems: leadsBySource };
            }
            default:
                return { title: '', items: [], groupedItems: null };
        }
    }, [activeStatModal, leads, resolvedLeads, cityStats, eventMonthStats, sourceStats, activeLeads, discussionLeads, followUpLeads, convertedLeads, rejectedLeads]);

    const modalGroups = useMemo(() => modalData.groupedItems ?? modalData.items.reduce((groups, lead) => {
        const group = statusConfig[resolveLeadStatus(lead)]?.title || lead.status;
        if (!groups[group]) groups[group] = [];
        groups[group].push(lead);
        return groups;
    }, {} as Record<string, Lead[]>), [modalData]);

    const handleCardClickAndShowData = (type: LeadStatCardTriggerType) => {
        if (type === 'city') {
            setActiveStatModal('location');
        } else if (type === 'event_month') {
            setActiveStatModal('month');
        } else if (type === 'source') {
            setActiveStatModal('all_source');
        } else if (type === 'active') {
            setActiveCardFilter({ type: 'active', label: 'Perlu Tindakan (Diskusi & Follow Up)' });
            setActiveStatModal('active');
        } else if (type === 'converted') {
            setActiveCardFilter({ type: 'converted', label: 'Prospek Dikonversi' });
            setActiveStatModal('converted');
        } else if (type === 'discussion') {
            setActiveStatModal('discussion');
        } else if (type === 'followup') {
            setActiveStatModal('followup');
        } else if (type === 'rejected') {
            setActiveStatModal('rejected');
        } else if (type === 'all') {
            setActiveCardFilter(null);
            setActiveStatModal('all');
        }
    };

    return {
        activeLeadFilterCount,
        leadSourceOptions,
        unionRegions,
        regionsWithContent,
        uniqueCities,
        filteredLeads,
        paginatedLeads,
        leadPageTotal,
        leadColumns,
        paginatedLeadColumns,
        paginatedMobileColumns,
        totalLeads,
        activeLeads,
        discussionLeads,
        followUpLeads,
        convertedLeads,
        rejectedLeads,
        conversionRate,
        newThisMonth,
        cityStats,
        eventMonthStats,
        sourceStats,
        modalData,
        modalGroups,
        handleCardClickAndShowData,
    };
}
