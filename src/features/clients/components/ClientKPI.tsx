import React, { useEffect, useMemo, useState } from 'react';
import { formatLocalDateKey as toLocalDateString } from '../../../utils/formatters';
import {
    Client,
    ClientFeedback,
    ClientStatus,
    Lead,
    Package,
    Profile,
    Project,
    Transaction,
    ViewType,
} from '../../../types';
import PageHeader from '../../../layouts/PageHeader';
import { MobileCollapsibleSection } from '../../../shared/ui/MobileProgressiveDisclosure';
import { CalendarIcon, DownloadIcon } from '../../../constants';
import { generateUUID } from '../../../utils/uuid';
import {
    formatMonthKeyLabel,
    getCurrentMonthKey,
    monthKeyToRange,
} from '../utils/clientLedger';
import { KpiClientTypeTab } from './kpi/KpiClientTypeTab';
import { KpiCityReportTab } from './kpi/KpiCityReportTab';
import { KpiLeadsReportTab } from './kpi/KpiLeadsReportTab';
import { KpiModals } from './kpi/KpiModals';
import { KpiPackageReportTab } from './kpi/KpiPackageReportTab';
import { KpiRecentClientsSection } from './kpi/KpiRecentClientsSection';
import { KpiSatisfactionSection } from './kpi/KpiSatisfactionSection';
import { getSatisfactionFromRating } from './kpi/KpiSharedBadges';
import { exportClientKpiCsv, exportClientKpiPdf } from './kpi/clientKpiPdf';
import {
    ClientKpiReportTab,
    ClientKpiStatModalKey,
    ClientSortKey,
    ClientTypeFilter,
    DatePreset,
    ManualFeedbackFormState,
} from './kpi/kpiTypes';
import { useClientKpiMetrics } from './kpi/useClientKpiMetrics';

const emptyFeedbackForm: ManualFeedbackFormState = { clientName: '', rating: 5, feedback: '' };

interface ClientReportsProps {
    clients: Client[];
    leads: Lead[];
    projects: Project[];
    feedback: ClientFeedback[];
    setFeedback: React.Dispatch<React.SetStateAction<ClientFeedback[]>>;
    showNotification: (message: string) => void;
    handleNavigation?: (view: ViewType, action?: unknown) => void;
    packages?: Package[];
    transactions?: Transaction[];
    profile?: Profile | null;
}

const ClientReports: React.FC<ClientReportsProps> = ({
    clients,
    leads,
    projects,
    feedback,
    setFeedback,
    showNotification,
    handleNavigation,
    packages = [],
    transactions = [],
    profile = null,
}) => {
    const [isFeedbackModalOpen, setIsFeedbackModalOpen] = useState(false);
    const [isShareModalOpen, setIsShareModalOpen] = useState(false);
    const [manualFeedbackForm, setManualFeedbackForm] = useState<ManualFeedbackFormState>(emptyFeedbackForm);
    const [activeStatModal, setActiveStatModal] = useState<ClientKpiStatModalKey | null>(null);
    const [activeReportTab, setActiveReportTab] = useState<ClientKpiReportTab>('tipe');
    const [clientTypeFilter, setClientTypeFilter] = useState<ClientTypeFilter>('all');
    const [cityFilter, setCityFilter] = useState<string>('all');
    const [packageFilter] = useState<string>('all');
    const [monthFilter, setMonthFilter] = useState<string>(getCurrentMonthKey);
    const [dateFrom, setDateFrom] = useState(() => monthKeyToRange(getCurrentMonthKey())[0]);
    const [dateTo, setDateTo] = useState(() => monthKeyToRange(getCurrentMonthKey())[1]);
    const [activePreset, setActivePreset] = useState<DatePreset>('this-month');
    const [isExportingPdf, setIsExportingPdf] = useState(false);
    const [currentPage, setCurrentPage] = useState(1);
    const [itemsPerPage] = useState(20);
    const [viewMode, setViewMode] = useState<'card' | 'table'>('card');
    const [searchQuery, setSearchQuery] = useState('');
    const [sortBy, setSortBy] = useState<ClientSortKey>('date');
    const [statusFilter, setStatusFilter] = useState<ClientStatus | 'all'>('all');

    const handleDateChange = (from: string, to: string) => {
        setDateFrom(from);
        setDateTo(to);
        setCurrentPage(1);
    };

    const handleSetDatePreset = (preset: DatePreset) => {
        setActivePreset(preset);
        const now = new Date();
        if (preset === 'all') {
            setMonthFilter('');
            handleDateChange('', '');
            return;
        }
        if (preset === 'this-month') {
            const first = toLocalDateString(new Date(now.getFullYear(), now.getMonth(), 1));
            const last = toLocalDateString(new Date(now.getFullYear(), now.getMonth() + 1, 0));
            setMonthFilter(getCurrentMonthKey());
            handleDateChange(first, last);
            return;
        }
        setMonthFilter('');
        if (preset === 'this-quarter') {
            const qMonth = Math.floor(now.getMonth() / 3) * 3;
            const first = toLocalDateString(new Date(now.getFullYear(), qMonth, 1));
            const last = toLocalDateString(new Date(now.getFullYear(), qMonth + 3, 0));
            handleDateChange(first, last);
            return;
        }
        if (preset === 'this-year') {
            const first = toLocalDateString(new Date(now.getFullYear(), 0, 1));
            const last = toLocalDateString(new Date(now.getFullYear(), 11, 31));
            handleDateChange(first, last);
        }
    };

    const handleMonthChange = (value: string) => {
        setMonthFilter(value);
        setActivePreset('all');
        const [first, last] = monthKeyToRange(value);
        handleDateChange(first, last);
    };

    const metrics = useClientKpiMetrics({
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
    });

    const totalPages = Math.ceil(metrics.searchedAndSortedClients.length / itemsPerPage);

    useEffect(() => {
        const lastPage = Math.max(1, totalPages);
        if (currentPage > lastPage) setCurrentPage(lastPage);
        else if (currentPage < 1) setCurrentPage(1);
    }, [currentPage, totalPages]);

    const paginatedClients = useMemo(() => {
        const startIndex = (currentPage - 1) * itemsPerPage;
        return metrics.searchedAndSortedClients.slice(startIndex, startIndex + itemsPerPage);
    }, [metrics.searchedAndSortedClients, currentPage, itemsPerPage]);

    const handleExportToCSV = () => {
        exportClientKpiCsv({
            typeReportClientsInTable: metrics.typeReportClientsInTable,
            filteredProjects: metrics.filteredProjects,
        });
        showNotification('Laporan berhasil diexport ke CSV');
    };

    const handleDownloadPdf = async () => {
        if (isExportingPdf) return;
        setIsExportingPdf(true);
        try {
            await exportClientKpiPdf({
                clients,
                filteredClients: metrics.filteredClients,
                filteredProjects: metrics.filteredProjects,
                filteredLeads: metrics.filteredLeads,
                transactions,
                packages,
                profile,
                monthFilter,
                reportPeriodLabel: metrics.reportPeriodLabel,
                totalRevenue: metrics.totalRevenue,
                clientTableTotals: metrics.clientTableTotals,
                typeReportClients: metrics.typeReportClients,
                typeReportDirectClients: metrics.typeReportDirectClients,
                typeReportVendorClients: metrics.typeReportVendorClients,
                typeReportProjects: metrics.typeReportProjects,
                typeReportDirectProjects: metrics.typeReportDirectProjects,
                typeReportVendorProjects: metrics.typeReportVendorProjects,
                typeReportDirectRevenue: metrics.typeReportDirectRevenue,
                typeReportVendorRevenue: metrics.typeReportVendorRevenue,
                typeReportRevenue: metrics.typeReportRevenue,
                typeReportAvgDirectRevenue: metrics.typeReportAvgDirectRevenue,
                typeReportAvgVendorRevenue: metrics.typeReportAvgVendorRevenue,
                typeReportAvgRevenuePerClient: metrics.typeReportAvgRevenuePerClient,
                typeReportDirectRevenueShare: metrics.typeReportDirectRevenueShare,
                typeReportVendorRevenueShare: metrics.typeReportVendorRevenueShare,
                typeReportClientsInTable: metrics.typeReportClientsInTable,
                typeReportClientTableTotals: metrics.typeReportClientTableTotals,
                clientTransactionTotals: metrics.clientTransactionTotals,
                cityStats: metrics.cityStats,
                cityTableTotals: metrics.cityTableTotals,
                packageStats: metrics.packageStats,
                packageTableTotals: metrics.packageTableTotals,
                leadConversionStats: metrics.leadConversionStats,
            });
            showNotification('Laporan PDF berhasil diunduh.');
        } catch (error) {
            console.error('[ClientKPI] Gagal membuat laporan PDF:', error);
            showNotification('Gagal membuat laporan PDF. Silakan coba lagi.');
        } finally {
            setIsExportingPdf(false);
        }
    };

    const feedbackFormUrl = useMemo(() => `${window.location.origin}${window.location.pathname}#/feedback`, []);
    const copyToClipboard = () => {
        navigator.clipboard.writeText(feedbackFormUrl).then(
            () => {
                showNotification('Tautan berhasil disalin!');
                setIsShareModalOpen(false);
            },
            () => showNotification('Gagal menyalin tautan.'),
        );
    };

    const handleManualFeedbackChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        const { name, value } = e.target;
        setManualFeedbackForm(prev => ({ ...prev, [name]: name === 'rating' ? Number(value) : value }));
    };

    const handleManualFeedbackSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        const newFeedback: ClientFeedback = {
            id: generateUUID(),
            date: new Date().toISOString(),
            clientName: manualFeedbackForm.clientName,
            rating: manualFeedbackForm.rating,
            satisfaction: getSatisfactionFromRating(manualFeedbackForm.rating),
            feedback: manualFeedbackForm.feedback,
        };
        setFeedback(prev => [newFeedback, ...prev].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()));
        setIsFeedbackModalOpen(false);
        setManualFeedbackForm(emptyFeedbackForm);
        showNotification('Masukan berhasil ditambahkan.');
    };

    return (
        <div className="space-y-6 pb-8">
            <PageHeader
                title="Laporan Pengantin"
                subtitle="Analisis terpusat untuk performa akuisisi, konversi, dan kepuasan pengantin Anda."
            />

            <MobileCollapsibleSection
                title="Filter Periode Laporan"
                subtitle={dateFrom || dateTo ? `${dateFrom || '...'} s/d ${dateTo || '...'}` : 'Semua periode waktu'}
                badge={monthFilter ? formatMonthKeyLabel(monthFilter) : dateFrom || dateTo ? 'Aktif' : 'Semua'}
            >
                <div className="client-report-date-toolbar bg-brand-surface rounded-2xl border border-brand-border p-3 lg:p-3 flex flex-col gap-3 lg:flex-row lg:flex-nowrap lg:items-center lg:gap-3">
                    <div className="flex flex-wrap items-center justify-between gap-3 lg:flex-nowrap lg:justify-start lg:shrink-0">
                        <div className="flex items-center gap-2 text-sm font-medium text-brand-text-secondary shrink-0">
                            <CalendarIcon className="w-4 h-4 text-brand-accent" />
                            Pilih Periode:
                        </div>
                        <div className="flex items-center gap-1.5 flex-wrap lg:flex-nowrap">
                            <button
                                onClick={() => handleSetDatePreset('all')}
                                className={`client-report-period-button px-2 py-1 text-[11px] font-semibold rounded-lg transition-colors ${activePreset === 'all' && !dateFrom && !dateTo ? 'bg-brand-accent text-white' : 'bg-brand-bg text-brand-text-secondary hover:text-brand-text-primary border border-brand-border/60'}`}
                            >
                                Semua Waktu
                            </button>
                            <button
                                onClick={() => handleSetDatePreset('this-month')}
                                className={`client-report-period-button px-2 py-1 text-[11px] font-semibold rounded-lg transition-colors ${activePreset === 'this-month' ? 'bg-brand-accent text-white' : 'bg-brand-bg text-brand-text-secondary hover:text-brand-text-primary border border-brand-border/60'}`}
                            >
                                Bulan Ini
                            </button>
                            <button
                                onClick={() => handleSetDatePreset('this-quarter')}
                                className={`client-report-period-button px-2 py-1 text-[11px] font-semibold rounded-lg transition-colors ${activePreset === 'this-quarter' ? 'bg-brand-accent text-white' : 'bg-brand-bg text-brand-text-secondary hover:text-brand-text-primary border border-brand-border/60'}`}
                            >
                                Kuartal Ini
                            </button>
                            <button
                                onClick={() => handleSetDatePreset('this-year')}
                                className={`client-report-period-button px-2 py-1 text-[11px] font-semibold rounded-lg transition-colors ${activePreset === 'this-year' ? 'bg-brand-accent text-white' : 'bg-brand-bg text-brand-text-secondary hover:text-brand-text-primary border border-brand-border/60'}`}
                            >
                                Tahun Ini
                            </button>
                        </div>
                    </div>

                    <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-2 border-t border-brand-border/40 lg:min-w-0 lg:flex-1 lg:flex-nowrap lg:border-l lg:border-t-0 lg:pl-4 lg:pt-0">
                        <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto lg:min-w-0 lg:flex-nowrap">
                            <input
                                type="month"
                                value={monthFilter}
                                onChange={e => handleMonthChange(e.target.value)}
                                className="client-report-date-input input-field !rounded-lg !border !bg-brand-bg px-2 py-1.5 text-[11px] flex-1 sm:flex-none lg:w-[125px] lg:flex-none"
                                title="Filter per bulan"
                            />
                            <input
                                type="date"
                                value={dateFrom}
                                onChange={e => {
                                    setActivePreset('all');
                                    setMonthFilter('');
                                    handleDateChange(e.target.value, dateTo);
                                }}
                                className="client-report-date-input input-field !rounded-lg !border !bg-brand-bg px-2 py-1.5 text-[11px] flex-1 sm:flex-none lg:w-[125px] lg:flex-none"
                            />
                            <span className="text-brand-text-secondary text-sm font-medium">–</span>
                            <input
                                type="date"
                                value={dateTo}
                                onChange={e => {
                                    setActivePreset('all');
                                    setMonthFilter('');
                                    handleDateChange(dateFrom, e.target.value);
                                }}
                                className="client-report-date-input input-field !rounded-lg !border !bg-brand-bg px-2 py-1.5 text-[11px] flex-1 sm:flex-none lg:w-[125px] lg:flex-none"
                            />
                        </div>
                        <div className="client-report-export-actions flex items-center gap-1.5 w-full sm:w-auto justify-end lg:w-auto lg:shrink-0">
                            {(dateFrom || dateTo) && (
                                <button
                                    onClick={() => {
                                        setActivePreset('all');
                                        setMonthFilter('');
                                        handleDateChange('', '');
                                    }}
                                    className="button-secondary text-[11px] px-2 py-1 shrink-0"
                                >
                                    Reset Filter
                                </button>
                            )}
                            <button onClick={handleExportToCSV} className="button-secondary text-[11px] px-2 py-1 shrink-0 inline-flex items-center gap-1">
                                <DownloadIcon className="w-3 h-3" /> CSV
                            </button>
                            <button
                                onClick={handleDownloadPdf}
                                disabled={isExportingPdf}
                                className="button-primary text-[11px] px-2 py-1 shrink-0 inline-flex items-center gap-1 disabled:opacity-60"
                            >
                                <DownloadIcon className="w-3 h-3" /> {isExportingPdf ? 'Menyiapkan...' : 'Unduh PDF'}
                            </button>
                        </div>
                    </div>
                </div>
            </MobileCollapsibleSection>

            <div className="client-report-tab-switcher flex items-center gap-1.5 p-1.5 bg-brand-bg rounded-xl border border-brand-border/60 overflow-x-auto scrollbar-none">
                <button
                    onClick={() => setActiveReportTab('tipe')}
                    className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-all whitespace-nowrap shrink-0 ${activeReportTab === 'tipe' ? 'bg-brand-surface text-brand-text-light shadow-sm border border-brand-border/60' : 'text-brand-text-secondary hover:text-brand-text-primary'}`}
                >
                    Langsungan vs Vendor
                </button>
                <button
                    onClick={() => setActiveReportTab('daerah')}
                    className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-all whitespace-nowrap shrink-0 ${activeReportTab === 'daerah' ? 'bg-brand-surface text-brand-text-light shadow-sm border border-brand-border/60' : 'text-brand-text-secondary hover:text-brand-text-primary'}`}
                >
                    Daerah & Kota ({metrics.cityStats.length})
                </button>
                <button
                    onClick={() => setActiveReportTab('paket')}
                    className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-all whitespace-nowrap shrink-0 ${activeReportTab === 'paket' ? 'bg-brand-surface text-brand-text-light shadow-sm border border-brand-border/60' : 'text-brand-text-secondary hover:text-brand-text-primary'}`}
                >
                    Paket & Pricelist ({metrics.packageStats.length})
                </button>
                <button
                    onClick={() => setActiveReportTab('leads')}
                    className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-all whitespace-nowrap shrink-0 ${activeReportTab === 'leads' ? 'bg-brand-surface text-brand-text-light shadow-sm border border-brand-border/60' : 'text-brand-text-secondary hover:text-brand-text-primary'}`}
                >
                    Leads & Konversi
                </button>
            </div>

            {activeReportTab === 'tipe' && (
                <KpiClientTypeTab
                    clientTypeFilter={clientTypeFilter}
                    onSelectClientTypeFilter={setClientTypeFilter}
                    typeReportClients={metrics.typeReportClients}
                    typeReportDirectClients={metrics.typeReportDirectClients}
                    typeReportVendorClients={metrics.typeReportVendorClients}
                    typeReportProjects={metrics.typeReportProjects}
                    typeReportDirectRevenue={metrics.typeReportDirectRevenue}
                    typeReportVendorRevenue={metrics.typeReportVendorRevenue}
                    typeReportRevenue={metrics.typeReportRevenue}
                    typeReportAvgDirectRevenue={metrics.typeReportAvgDirectRevenue}
                    typeReportAvgVendorRevenue={metrics.typeReportAvgVendorRevenue}
                    typeReportAvgRevenuePerClient={metrics.typeReportAvgRevenuePerClient}
                    typeReportDirectShare={metrics.typeReportDirectShare}
                    typeReportVendorShare={metrics.typeReportVendorShare}
                    typeReportDirectRevenueShare={metrics.typeReportDirectRevenueShare}
                    typeReportVendorRevenueShare={metrics.typeReportVendorRevenueShare}
                    typeReportClientsInTable={metrics.typeReportClientsInTable}
                    typeReportClientTableTotals={metrics.typeReportClientTableTotals}
                    filteredProjects={metrics.filteredProjects}
                    packages={packages}
                    clientTransactionTotals={metrics.clientTransactionTotals}
                />
            )}

            {activeReportTab === 'daerah' && (
                <KpiCityReportTab
                    cityFilter={cityFilter}
                    onSelectCityFilter={setCityFilter}
                    cityStats={metrics.cityStats}
                    cityTableTotals={metrics.cityTableTotals}
                    cityReportClients={metrics.cityReportClients}
                    citySearchedClients={metrics.citySearchedClients}
                    filteredLeads={metrics.filteredLeads}
                    filteredProjects={metrics.filteredProjects}
                />
            )}

            {activeReportTab === 'paket' && (
                <KpiPackageReportTab
                    packageStats={metrics.packageStats}
                    topPackage={metrics.topPackage}
                    totalRevenue={metrics.totalRevenue}
                    filteredProjects={metrics.filteredProjects}
                    packageTableTotals={metrics.packageTableTotals}
                />
            )}

            {activeReportTab === 'leads' && (
                <KpiLeadsReportTab
                    filteredLeads={metrics.filteredLeads}
                    leadConversionStats={metrics.leadConversionStats}
                />
            )}

            {(false as boolean) && (
                <KpiRecentClientsSection
                    searchedAndSortedClients={metrics.searchedAndSortedClients}
                    paginatedClients={paginatedClients}
                    filteredProjects={metrics.filteredProjects}
                    searchQuery={searchQuery}
                    onSearchChange={value => {
                        setSearchQuery(value);
                        setCurrentPage(1);
                    }}
                    sortBy={sortBy}
                    onSortChange={value => {
                        setSortBy(value);
                        setCurrentPage(1);
                    }}
                    statusFilter={statusFilter}
                    onStatusFilterChange={value => {
                        setStatusFilter(value);
                        setCurrentPage(1);
                    }}
                    viewMode={viewMode}
                    onViewModeChange={setViewMode}
                    currentPage={currentPage}
                    totalPages={totalPages}
                    itemsPerPage={itemsPerPage}
                    onPageChange={setCurrentPage}
                    handleNavigation={handleNavigation}
                />
            )}

            <KpiSatisfactionSection
                avgRating={metrics.avgRating}
                totalFeedback={metrics.totalFeedback}
                satisfactionCounts={metrics.satisfactionCounts}
                filteredFeedback={metrics.filteredFeedback}
                onOpenShareModal={() => setIsShareModalOpen(true)}
                onOpenFeedbackModal={() => setIsFeedbackModalOpen(true)}
                onOpenStatModal={setActiveStatModal}
            />

            <KpiModals
                isFeedbackModalOpen={isFeedbackModalOpen}
                onCloseFeedbackModal={() => setIsFeedbackModalOpen(false)}
                manualFeedbackForm={manualFeedbackForm}
                onManualFeedbackChange={handleManualFeedbackChange}
                onRatingChange={rating => setManualFeedbackForm(p => ({ ...p, rating }))}
                onManualFeedbackSubmit={handleManualFeedbackSubmit}
                isShareModalOpen={isShareModalOpen}
                onCloseShareModal={() => setIsShareModalOpen(false)}
                feedbackFormUrl={feedbackFormUrl}
                onCopyFeedbackUrl={copyToClipboard}
                activeStatModal={activeStatModal}
                onCloseStatModal={() => setActiveStatModal(null)}
                filteredClients={metrics.filteredClients}
                activeClientsList={metrics.activeClientsList}
                filteredProjects={metrics.filteredProjects}
                directClients={metrics.directClients}
                vendorClients={metrics.vendorClients}
                directRevenue={metrics.directRevenue}
                vendorRevenue={metrics.vendorRevenue}
                avgDirectRevenue={metrics.avgDirectRevenue}
                avgVendorRevenue={metrics.avgVendorRevenue}
                directShare={metrics.directShare}
                vendorShare={metrics.vendorShare}
                cityStats={metrics.cityStats}
                cityTableTotals={metrics.cityTableTotals}
                packageStats={metrics.packageStats}
                packageTableTotals={metrics.packageTableTotals}
                totalRevenue={metrics.totalRevenue}
                leadConversionStats={metrics.leadConversionStats}
                feedbackBySatisfaction={metrics.feedbackBySatisfaction}
            />
        </div>
    );
};

export default ClientReports;
