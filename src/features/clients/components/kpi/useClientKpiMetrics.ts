import { useMemo } from 'react';
import {
    Client,
    ClientFeedback,
    ClientStatus,
    ClientType,
    Lead,
    LeadStatus,
    Package,
    Project,
    SatisfactionLevel,
    Transaction,
    TransactionType,
} from '../../../../types';
import { resolveLeadStatus } from '../../../../constants';
import { extractCityFromAddress, formatMonthKeyLabel } from '../../utils/clientLedger';
import {
    CityStatItem,
    CityTableTotals,
    ClientSortKey,
    ClientTableTotals,
    ClientTransactionTotal,
    ClientTypeFilter,
    LeadConversionStats,
    PackageStatItem,
    PackageTableTotals,
    SatisfactionCounts,
} from './kpiTypes';

type DateFilterableItem = {
    date?: string;
    since?: string;
    createdAt?: string;
};

const filterByDateRange = <T extends DateFilterableItem>(
    items: T[],
    dateKey: 'date' | 'since',
    dateFrom: string,
    dateTo: string,
): T[] => {
    if (!dateFrom && !dateTo) return items;
    const from = dateFrom ? new Date(dateFrom) : null;
    const to = dateTo ? new Date(dateTo) : null;
    if (from) from.setHours(0, 0, 0, 0);
    if (to) to.setHours(23, 59, 59, 999);
    return items.filter(item => {
        const rawVal = item[dateKey] || item.createdAt || item.date || item.since;
        if (!rawVal) return true;
        const d = new Date(rawVal);
        if (isNaN(d.getTime())) return true;
        return (!from || d >= from) && (!to || d <= to);
    });
};

export interface UseClientKpiMetricsParams {
    clients: Client[];
    leads: Lead[];
    projects: Project[];
    feedback: ClientFeedback[];
    packages: Package[];
    transactions: Transaction[];
    monthFilter: string;
    dateFrom: string;
    dateTo: string;
    statusFilter: ClientStatus | 'all';
    clientTypeFilter: ClientTypeFilter;
    cityFilter: string;
    packageFilter: string;
    searchQuery: string;
    sortBy: ClientSortKey;
}

export function useClientKpiMetrics({
    clients,
    leads,
    projects,
    feedback,
    packages,
    transactions,
    monthFilter,
    dateFrom,
    dateTo,
    statusFilter,
    clientTypeFilter,
    cityFilter,
    packageFilter,
    searchQuery,
    sortBy,
}: UseClientKpiMetricsParams) {
    const filteredLeads = useMemo(
        () => filterByDateRange(leads, 'date', dateFrom, dateTo),
        [leads, dateFrom, dateTo],
    );

    const filteredClients = useMemo(
        () => filterByDateRange(clients as (Client & DateFilterableItem)[], 'since', dateFrom, dateTo) as Client[],
        [clients, dateFrom, dateTo],
    );

    // Proyek mengikuti periode aktif secara ketat (berdasarkan tanggal proyek),
    // bukan lagi ikut karena kliennya terdaftar pada bulan tersebut.
    const filteredProjects = useMemo(() => {
        if (!dateFrom && !dateTo) return projects;
        const from = dateFrom ? new Date(dateFrom) : null;
        const to = dateTo ? new Date(dateTo) : null;
        if (from) from.setHours(0, 0, 0, 0);
        if (to) to.setHours(23, 59, 59, 999);

        return projects.filter(p => {
            const rawDate = p.date || (p as Project & { createdAt?: string }).createdAt;
            if (!rawDate) return false;
            const d = new Date(rawDate);
            if (isNaN(d.getTime())) return false;
            return (!from || d >= from) && (!to || d <= to);
        });
    }, [projects, dateFrom, dateTo]);

    const filteredFeedback = useMemo(
        () => filterByDateRange(feedback, 'date', dateFrom, dateTo),
        [feedback, dateFrom, dateTo],
    );

    const searchedAndSortedClients = useMemo(() => {
        let result = [...filteredClients];

        if (statusFilter !== 'all') {
            result = result.filter(client => client.status === statusFilter);
        }

        if (clientTypeFilter !== 'all') {
            result = result.filter(client => {
                const isDirect = !client.clientType || (client.clientType as string) === ClientType.DIRECT;
                return clientTypeFilter === 'direct' ? isDirect : !isDirect;
            });
        }

        if (cityFilter !== 'all') {
            result = result.filter(client => extractCityFromAddress(client.address || '') === cityFilter);
        }

        if (packageFilter !== 'all') {
            const clientIdsWithPackage = new Set(
                filteredProjects
                    .filter(p => (p.packageName || '').toLowerCase().trim() === packageFilter.toLowerCase().trim())
                    .map(p => p.clientId),
            );
            result = result.filter(client => clientIdsWithPackage.has(client.id));
        }

        if (searchQuery.trim()) {
            const query = searchQuery.toLowerCase();
            result = result.filter(client =>
                client.name.toLowerCase().includes(query) ||
                client.email.toLowerCase().includes(query) ||
                (client.address && client.address.toLowerCase().includes(query)),
            );
        }

        result.sort((a, b) => {
            switch (sortBy) {
                case 'name':
                    return a.name.localeCompare(b.name);
                case 'date':
                    return new Date(b.since).getTime() - new Date(a.since).getTime();
                case 'value': {
                    const aValue = filteredProjects.filter(p => p.clientId === a.id).reduce((sum, p) => sum + p.totalCost, 0);
                    const bValue = filteredProjects.filter(p => p.clientId === b.id).reduce((sum, p) => sum + p.totalCost, 0);
                    return bValue - aValue;
                }
                case 'status':
                    return a.status.localeCompare(b.status);
                default:
                    return 0;
            }
        });

        return result;
    }, [filteredClients, searchQuery, sortBy, statusFilter, clientTypeFilter, cityFilter, packageFilter, filteredProjects]);

    // ── 1. Pengantin Langsung vs Pengantin Vendor ──
    const directClients = useMemo(
        () => filteredClients.filter(c => !c.clientType || (c.clientType as string) === ClientType.DIRECT),
        [filteredClients],
    );
    const vendorClients = useMemo(
        () => filteredClients.filter(c => (c.clientType as string) === ClientType.VENDOR),
        [filteredClients],
    );

    const directClientIds = useMemo(() => new Set(directClients.map(c => c.id)), [directClients]);
    const vendorClientIds = useMemo(() => new Set(vendorClients.map(c => c.id)), [vendorClients]);

    const directProjects = useMemo(
        () => filteredProjects.filter(p => directClientIds.has(p.clientId)),
        [filteredProjects, directClientIds],
    );
    const vendorProjects = useMemo(
        () => filteredProjects.filter(p => vendorClientIds.has(p.clientId)),
        [filteredProjects, vendorClientIds],
    );

    const directRevenue = useMemo(() => directProjects.reduce((sum, p) => sum + p.totalCost, 0), [directProjects]);
    const vendorRevenue = useMemo(() => vendorProjects.reduce((sum, p) => sum + p.totalCost, 0), [vendorProjects]);
    const totalRevenue = useMemo(() => filteredProjects.reduce((sum, p) => sum + p.totalCost, 0), [filteredProjects]);

    const avgDirectRevenue = directClients.length > 0 ? Math.round(directRevenue / directClients.length) : 0;
    const avgVendorRevenue = vendorClients.length > 0 ? Math.round(vendorRevenue / vendorClients.length) : 0;
    const directShare = filteredClients.length > 0 ? ((directClients.length / filteredClients.length) * 100).toFixed(0) : '0';
    const vendorShare = filteredClients.length > 0 ? ((vendorClients.length / filteredClients.length) * 100).toFixed(0) : '0';

    // Event-based client type report when date filter is active
    const typeReportClients = useMemo(() => {
        if (!dateFrom && !dateTo) return filteredClients;
        const projectClientIds = new Set(filteredProjects.map(project => project.clientId));
        return clients.filter(client => projectClientIds.has(client.id));
    }, [clients, filteredClients, filteredProjects, dateFrom, dateTo]);

    const typeReportDirectClients = useMemo(
        () => typeReportClients.filter(client => !client.clientType || (client.clientType as string) === ClientType.DIRECT),
        [typeReportClients],
    );
    const typeReportVendorClients = useMemo(
        () => typeReportClients.filter(client => (client.clientType as string) === ClientType.VENDOR),
        [typeReportClients],
    );
    const typeReportClientIds = useMemo(() => new Set(typeReportClients.map(client => client.id)), [typeReportClients]);
    const typeReportProjects = useMemo(
        () => filteredProjects.filter(project => typeReportClientIds.has(project.clientId)),
        [filteredProjects, typeReportClientIds],
    );
    const typeReportDirectIds = useMemo(() => new Set(typeReportDirectClients.map(client => client.id)), [typeReportDirectClients]);
    const typeReportVendorIds = useMemo(() => new Set(typeReportVendorClients.map(client => client.id)), [typeReportVendorClients]);
    const typeReportDirectProjects = useMemo(
        () => typeReportProjects.filter(project => typeReportDirectIds.has(project.clientId)),
        [typeReportProjects, typeReportDirectIds],
    );
    const typeReportVendorProjects = useMemo(
        () => typeReportProjects.filter(project => typeReportVendorIds.has(project.clientId)),
        [typeReportProjects, typeReportVendorIds],
    );

    const typeReportDirectRevenue = typeReportDirectProjects.reduce((sum, project) => sum + project.totalCost, 0);
    const typeReportVendorRevenue = typeReportVendorProjects.reduce((sum, project) => sum + project.totalCost, 0);
    const typeReportRevenue = typeReportProjects.reduce((sum, project) => sum + project.totalCost, 0);
    const typeReportAvgDirectRevenue = typeReportDirectClients.length ? Math.round(typeReportDirectRevenue / typeReportDirectClients.length) : 0;
    const typeReportAvgVendorRevenue = typeReportVendorClients.length ? Math.round(typeReportVendorRevenue / typeReportVendorClients.length) : 0;
    const typeReportAvgRevenuePerClient = typeReportClients.length ? Math.round(typeReportRevenue / typeReportClients.length) : 0;
    const typeReportDirectShare = typeReportClients.length ? ((typeReportDirectClients.length / typeReportClients.length) * 100).toFixed(0) : '0';
    const typeReportVendorShare = typeReportClients.length ? ((typeReportVendorClients.length / typeReportClients.length) * 100).toFixed(0) : '0';
    const typeReportDirectRevenueShare = typeReportRevenue ? ((typeReportDirectRevenue / typeReportRevenue) * 100).toFixed(1) : '0';
    const typeReportVendorRevenueShare = typeReportRevenue ? ((typeReportVendorRevenue / typeReportRevenue) * 100).toFixed(1) : '0';

    const typeReportClientsInTable = useMemo(() => {
        let result = [...typeReportClients];
        if (statusFilter !== 'all') result = result.filter(client => client.status === statusFilter);
        if (clientTypeFilter !== 'all') {
            result = result.filter(client => {
                const isDirect = !client.clientType || (client.clientType as string) === ClientType.DIRECT;
                return clientTypeFilter === 'direct' ? isDirect : !isDirect;
            });
        }
        if (cityFilter !== 'all') {
            result = result.filter(client => extractCityFromAddress(client.address || client.homeAddress || '') === cityFilter);
        }
        if (packageFilter !== 'all') {
            const matchingClientIds = new Set(
                filteredProjects
                    .filter(project => (project.packageName || '').toLowerCase().trim() === packageFilter.toLowerCase().trim())
                    .map(project => project.clientId),
            );
            result = result.filter(client => matchingClientIds.has(client.id));
        }
        if (searchQuery.trim()) {
            const query = searchQuery.toLowerCase();
            result = result.filter(client =>
                client.name.toLowerCase().includes(query) ||
                client.email.toLowerCase().includes(query) ||
                (client.address || client.homeAddress || '').toLowerCase().includes(query),
            );
        }

        const eventDateByClient = new Map<string, string>();
        filteredProjects.forEach(project => {
            if (!project.clientId || !project.date) return;
            const current = eventDateByClient.get(project.clientId);
            if (!current || project.date < current) eventDateByClient.set(project.clientId, project.date);
        });

        result.sort((a, b) => {
            switch (sortBy) {
                case 'name':
                    return a.name.localeCompare(b.name);
                case 'date': {
                    const dateA = eventDateByClient.get(a.id);
                    const dateB = eventDateByClient.get(b.id);
                    if (!dateA && !dateB) return a.name.localeCompare(b.name);
                    if (!dateA) return 1;
                    if (!dateB) return -1;
                    return dateA.localeCompare(dateB) || a.name.localeCompare(b.name);
                }
                case 'value':
                    return filteredProjects.filter(project => project.clientId === b.id).reduce((sum, project) => sum + project.totalCost, 0)
                        - filteredProjects.filter(project => project.clientId === a.id).reduce((sum, project) => sum + project.totalCost, 0);
                case 'status':
                    return a.status.localeCompare(b.status);
                default:
                    return 0;
            }
        });
        return result;
    }, [typeReportClients, statusFilter, clientTypeFilter, cityFilter, packageFilter, filteredProjects, searchQuery, sortBy]);

    const cityReportClients = typeReportClients;
    const citySearchedClients = typeReportClientsInTable;

    // ── 2. Daerah & Kota Pengantin Terbanyak ──
    const cityStats = useMemo<CityStatItem[]>(() => {
        const map: Record<string, Omit<CityStatItem, 'percentage'>> = {};

        cityReportClients.forEach(c => {
            const city = extractCityFromAddress(c.address || c.homeAddress || '');
            if (!map[city]) {
                map[city] = { name: city, clientCount: 0, leadCount: 0, projectCount: 0, totalRevenue: 0, clients: [], leads: [] };
            }
            map[city].clientCount += 1;
            map[city].clients.push(c);
        });

        filteredLeads.forEach(l => {
            const city = extractCityFromAddress(l.location || l.address || '');
            if (!map[city]) {
                map[city] = { name: city, clientCount: 0, leadCount: 0, projectCount: 0, totalRevenue: 0, clients: [], leads: [] };
            }
            map[city].leadCount += 1;
            map[city].leads.push(l);
        });

        filteredProjects.forEach(p => {
            const client = cityReportClients.find(c => c.id === p.clientId);
            const targetCity = client
                ? extractCityFromAddress(client.address || client.homeAddress || '')
                : extractCityFromAddress(p.location || '');
            if (map[targetCity]) {
                map[targetCity].projectCount += 1;
                map[targetCity].totalRevenue += p.totalCost;
            }
        });

        const list = Object.values(map).sort((a, b) => {
            if (b.clientCount !== a.clientCount) return b.clientCount - a.clientCount;
            const aTotal = a.clientCount + a.leadCount;
            const bTotal = b.clientCount + b.leadCount;
            if (bTotal !== aTotal) return bTotal - aTotal;
            return b.totalRevenue - a.totalRevenue;
        });
        const totalCount = cityReportClients.length;
        return list.map(item => ({
            ...item,
            percentage: totalCount > 0 ? (item.clientCount / totalCount) * 100 : (item.leadCount > 0 ? 100 : 0),
        }));
    }, [cityReportClients, filteredLeads, filteredProjects]);

    // ── 3. Paket & Pricelist ──
    const packageStats = useMemo<PackageStatItem[]>(() => {
        const map: Record<string, Omit<PackageStatItem, 'avgRealizedPrice' | 'revenueContribution'>> = {};

        (packages || []).forEach(pkg => {
            map[pkg.name] = {
                name: pkg.name,
                category: pkg.category || 'Pernikahan',
                region: pkg.region || '-',
                pricelistPrice: pkg.price || 0,
                orderCount: 0,
                totalOmzet: 0,
                projects: [],
            };
        });

        filteredProjects.forEach(p => {
            const pName = p.packageName?.trim() || 'Paket Standar';
            if (!map[pName]) {
                map[pName] = {
                    name: pName,
                    category: p.projectType || 'Pernikahan',
                    region: p.location || '-',
                    pricelistPrice: p.unitPrice || p.totalCost || 0,
                    orderCount: 0,
                    totalOmzet: 0,
                    projects: [],
                };
            } else if (map[pName].region === '-' && p.location) {
                map[pName].region = p.location;
            }
            map[pName].orderCount += 1;
            map[pName].totalOmzet += p.totalCost;
            map[pName].projects.push(p);
        });

        const hasDateFilter = Boolean(dateFrom || dateTo);
        return Object.values(map)
            .filter(item => (hasDateFilter ? item.orderCount > 0 : true))
            .map(item => ({
                ...item,
                avgRealizedPrice: item.orderCount > 0 ? Math.round(item.totalOmzet / item.orderCount) : item.pricelistPrice,
                revenueContribution: totalRevenue > 0 ? (item.totalOmzet / totalRevenue) * 100 : 0,
            }))
            .sort((a, b) => (b.orderCount !== a.orderCount ? b.orderCount - a.orderCount : b.totalOmzet - a.totalOmzet));
    }, [packages, filteredProjects, totalRevenue, dateFrom, dateTo]);

    const topPackage: PackageStatItem = packageStats[0] || {
        name: 'Belum Ada Paket',
        category: '-',
        region: '-',
        pricelistPrice: 0,
        orderCount: 0,
        totalOmzet: 0,
        avgRealizedPrice: 0,
        revenueContribution: 0,
        projects: [],
    };

    const cityTableTotals: CityTableTotals = cityStats.reduce(
        (totals, city) => ({
            clients: totals.clients + city.clientCount,
            leads: totals.leads + city.leadCount,
            projects: totals.projects + city.projectCount,
            revenue: totals.revenue + city.totalRevenue,
        }),
        { clients: 0, leads: 0, projects: 0, revenue: 0 },
    );

    const packageTableTotals: PackageTableTotals = packageStats.reduce(
        (totals, pkg) => ({
            pricelist: totals.pricelist + pkg.pricelistPrice,
            orders: totals.orders + pkg.orderCount,
            revenue: totals.revenue + pkg.totalOmzet,
        }),
        { pricelist: 0, orders: 0, revenue: 0 },
    );

    const projectClientIds = useMemo(
        () => new Map(filteredProjects.map(project => [project.id, project.clientId])),
        [filteredProjects],
    );

    const clientTransactionTotals = useMemo(() => {
        const totals = new Map<string, ClientTransactionTotal>();
        transactions.forEach(transaction => {
            if (!transaction.projectId) return;
            const clientId = projectClientIds.get(transaction.projectId);
            if (!clientId) return;

            const clientTotals = totals.get(clientId) || { income: 0, expense: 0, expenses: [] };
            if (transaction.type === TransactionType.EXPENSE) {
                clientTotals.expense += transaction.amount;
                clientTotals.expenses.push({
                    projectId: transaction.projectId,
                    label: transaction.description || transaction.category || 'Pengeluaran',
                    amount: transaction.amount,
                });
            } else if (transaction.type === TransactionType.INCOME) {
                clientTotals.income += transaction.amount;
            }
            totals.set(clientId, clientTotals);
        });

        filteredProjects.forEach(project => {
            const hasIncomeTransaction = transactions.some(
                transaction => transaction.projectId === project.id && transaction.type === TransactionType.INCOME,
            );
            if (hasIncomeTransaction) return;

            const paidAmount = Number(project.amountPaid) || 0;
            if (paidAmount <= 0) return;

            const clientTotals = totals.get(project.clientId) || { income: 0, expense: 0, expenses: [] };
            clientTotals.income += paidAmount;
            totals.set(project.clientId, clientTotals);
        });

        return totals;
    }, [transactions, projectClientIds, filteredProjects]);

    const computeClientTableTotals = (list: Client[]): ClientTableTotals =>
        list.reduce(
            (totals, client) => {
                const projectValue = filteredProjects
                    .filter(project => project.clientId === client.id)
                    .reduce((sum, project) => sum + project.totalCost, 0);
                const transactionTotals = clientTransactionTotals.get(client.id) || { income: 0, expense: 0, expenses: [] };
                return {
                    projectValue: totals.projectValue + projectValue,
                    expense: totals.expense + transactionTotals.expense,
                    netProfit: totals.netProfit + projectValue - transactionTotals.expense,
                };
            },
            { projectValue: 0, expense: 0, netProfit: 0 },
        );

    const clientTableTotals = computeClientTableTotals(searchedAndSortedClients);
    const typeReportClientTableTotals = computeClientTableTotals(typeReportClientsInTable);

    // ── 5. Leads & Konversi ke Pengantin ──
    const leadConversionStats = useMemo<LeadConversionStats>(() => {
        const total = filteredLeads.length;
        const converted = filteredLeads.filter(l => resolveLeadStatus(l) === LeadStatus.CONVERTED).length;
        const discussion = filteredLeads.filter(l => resolveLeadStatus(l) === LeadStatus.DISCUSSION).length;
        const followUp = filteredLeads.filter(l => resolveLeadStatus(l) === LeadStatus.FOLLOW_UP).length;
        const rejected = filteredLeads.filter(l => resolveLeadStatus(l) === LeadStatus.REJECTED).length;
        const rate = total > 0 ? ((converted / total) * 100).toFixed(1) : '0';

        const channelMap: Record<string, { channel: string; total: number; converted: number }> = {};
        filteredLeads.forEach(l => {
            const ch = l.contactChannel || 'Lainnya';
            if (!channelMap[ch]) channelMap[ch] = { channel: ch, total: 0, converted: 0 };
            channelMap[ch].total += 1;
            if (resolveLeadStatus(l) === LeadStatus.CONVERTED) channelMap[ch].converted += 1;
        });

        const channels = Object.values(channelMap)
            .sort((a, b) => b.total - a.total)
            .map(ch => ({
                ...ch,
                rate: ch.total > 0 ? ((ch.converted / ch.total) * 100).toFixed(0) : '0',
            }));

        return { total, converted, discussion, followUp, rejected, rate, channels };
    }, [filteredLeads]);

    const feedbackBySatisfaction = useMemo(() => {
        return feedback.reduce((acc, item) => {
            if (!acc[item.satisfaction]) acc[item.satisfaction] = [];
            acc[item.satisfaction].push(item);
            return acc;
        }, {} as Record<SatisfactionLevel, ClientFeedback[]>);
    }, [feedback]);

    const satisfactionCounts = useMemo<SatisfactionCounts>(
        () => ({
            [SatisfactionLevel.VERY_SATISFIED]: (feedbackBySatisfaction[SatisfactionLevel.VERY_SATISFIED] || []).length,
            [SatisfactionLevel.SATISFIED]: (feedbackBySatisfaction[SatisfactionLevel.SATISFIED] || []).length,
            [SatisfactionLevel.NEUTRAL]: (feedbackBySatisfaction[SatisfactionLevel.NEUTRAL] || []).length,
            [SatisfactionLevel.UNSATISFIED]: (feedbackBySatisfaction[SatisfactionLevel.UNSATISFIED] || []).length,
        }),
        [feedbackBySatisfaction],
    );

    const totalFeedback = Object.values(satisfactionCounts).reduce((a, b) => a + b, 0);
    const avgRating = useMemo(() => {
        if (filteredFeedback.length === 0) return 0;
        return filteredFeedback.reduce((sum, f) => sum + f.rating, 0) / filteredFeedback.length;
    }, [filteredFeedback]);

    const activeClientsList = useMemo(() => clients.filter(c => c.status === ClientStatus.ACTIVE), [clients]);

    const reportPeriodLabel = useMemo(() => {
        if (monthFilter) return formatMonthKeyLabel(monthFilter);
        if (dateFrom || dateTo) return `${dateFrom || '...'} s/d ${dateTo || '...'}`;
        return 'Semua Periode';
    }, [monthFilter, dateFrom, dateTo]);

    return {
        filteredLeads,
        filteredClients,
        filteredProjects,
        filteredFeedback,
        searchedAndSortedClients,
        directClients,
        vendorClients,
        directRevenue,
        vendorRevenue,
        totalRevenue,
        avgDirectRevenue,
        avgVendorRevenue,
        directShare,
        vendorShare,
        typeReportClients,
        typeReportDirectClients,
        typeReportVendorClients,
        typeReportProjects,
        typeReportDirectProjects,
        typeReportVendorProjects,
        typeReportDirectRevenue,
        typeReportVendorRevenue,
        typeReportRevenue,
        typeReportAvgDirectRevenue,
        typeReportAvgVendorRevenue,
        typeReportAvgRevenuePerClient,
        typeReportDirectShare,
        typeReportVendorShare,
        typeReportDirectRevenueShare,
        typeReportVendorRevenueShare,
        typeReportClientsInTable,
        cityReportClients,
        citySearchedClients,
        cityStats,
        packageStats,
        topPackage,
        cityTableTotals,
        packageTableTotals,
        clientTransactionTotals,
        clientTableTotals,
        typeReportClientTableTotals,
        leadConversionStats,
        feedbackBySatisfaction,
        satisfactionCounts,
        totalFeedback,
        avgRating,
        activeClientsList,
        reportPeriodLabel,
    };
}
