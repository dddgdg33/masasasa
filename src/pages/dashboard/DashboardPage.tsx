import React, { useMemo, useState } from 'react';
import {
    Card,
    Client,
    ClientFeedback,
    FinancialPocket,
    Lead,
    NavigationAction,
    PaymentStatus,
    Profile,
    Project,
    ProjectStatusConfig,
    Transaction,
    TransactionType,
    ViewType,
} from '../../types';
import {
    AlertCircleIcon,
    CalendarIcon,
    DollarSignIcon,
    FolderKanbanIcon,
    TrendingUpIcon,
    UsersIcon,
} from '../../constants';
import { ModernStatCard } from '../../components/modernize';
import { MobileCollapsibleSection } from '../../shared/ui/MobileProgressiveDisclosure';
import { formatCurrency } from '../../utils/currency';
import { IncomeChartWidget } from './components/IncomeChartWidget';
import {
    ProjectStatusWidget,
    RecentTransactionsWidget,
    UpcomingCalendarWidget,
} from './components/OperationalWidgets';
import {
    BusinessHealthWidget,
    ClientSatisfactionWidget,
    ConversionFunnelWidget,
    LatestLeadsWidget,
    LeadSourceWidget,
    PackageDistributionWidget,
} from './components/CrmAnalyticsWidgets';
import DashboardDetailModals from './components/DashboardDetailModals';

const EMPTY_DASHBOARD_TOTALS = {
    projects: 0,
    activeProjects: 0,
    clients: 0,
    activeClients: 0,
    leads: 0,
    discussionLeads: 0,
    followUpLeads: 0,
    transactions: 0,
    revenue: 0,
    expense: 0,
};

interface DashboardProps {
    projects: Project[];
    clients: Client[];
    transactions: Transaction[];
    cards: Card[];
    pockets: FinancialPocket[];
    handleNavigation: (view: ViewType, action?: NavigationAction) => void;
    leads: Lead[];
    clientFeedback: ClientFeedback[];
    projectStatusConfig: ProjectStatusConfig[];
    profile: Profile;
    totals?: typeof EMPTY_DASHBOARD_TOTALS;
}

const Dashboard: React.FC<DashboardProps> = ({
    projects = [],
    clients = [],
    transactions = [],
    cards = [],
    pockets = [],
    handleNavigation,
    leads = [],
    clientFeedback = [],
    projectStatusConfig = [],
    profile,
    totals,
}) => {
    const [activeModal, setActiveModal] = useState<'balance' | 'projects' | 'clients' | null>(null);
    const safeTotals = totals ?? EMPTY_DASHBOARD_TOTALS;

    const summary = useMemo(() => {
        const now = new Date();
        const currentMonth = now.getMonth();
        const currentYear = now.getFullYear();

        const eventsThisMonth = projects.filter(p => {
            const d = new Date(p.date);
            return d.getMonth() === currentMonth && d.getFullYear() === currentYear;
        }).length;

        const incomeThisMonth = transactions
            .filter(t => {
                const d = new Date(t.date);
                return t.type === TransactionType.INCOME && d.getMonth() === currentMonth && d.getFullYear() === currentYear;
            })
            .reduce((sum, t) => sum + t.amount, 0);

        const unpaidInvoices = projects.filter(p => p.paymentStatus !== PaymentStatus.LUNAS && p.status !== 'Dibatalkan').length;

        return {
            totalBalance: cards.reduce((sum, c) => sum + c.balance, 0),
            activeProjects: safeTotals.activeProjects,
            activeClients: safeTotals.activeClients,
            eventsThisMonth,
            incomeThisMonth,
            unpaidInvoices,
        };
    }, [cards, safeTotals.activeProjects, safeTotals.activeClients, projects, transactions]);

    return (
        <div className="space-y-3 sm:space-y-6">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 sm:gap-4 bg-white p-3.5 sm:p-5 md:p-6 rounded-xl sm:rounded-2xl border border-[#EAEFF4] shadow-[0_9px_17.5px_rgba(0,0,0,0.05)]">
                <div>
                    <h1 className="text-base sm:text-2xl font-extrabold text-[#2A3547] tracking-tight">
                        {'{companyName} Dashboard'.replaceAll('{companyName}', profile.companyName || 'Studio')}
                    </h1>
                    <p className="text-[11px] sm:text-sm text-[#5A6A85] mt-0.5 sm:mt-1">
                        Pusat kendali operasional, agenda pernikahan, dan kesehatan finansial studio.
                    </p>
                </div>
                <div className="flex w-full flex-col items-stretch gap-2 sm:w-auto sm:flex-row sm:items-center sm:gap-2.5">
                    <button
                        onClick={() => handleNavigation(ViewType.CLIENTS)}
                        className="min-w-0 flex-1 sm:flex-none inline-flex items-center justify-center gap-1.5 sm:gap-2 text-[11px] sm:text-sm font-semibold py-2 sm:py-2.5 px-3 sm:px-4 rounded-lg sm:rounded-xl grad-brand text-white hover:opacity-90 shadow-xs transition-opacity"
                    >
                        <FolderKanbanIcon className="w-3.5 h-3.5 sm:w-4 sm:h-4 flex-shrink-0" />
                        <span>+ Acara Pernikahan</span>
                    </button>
                    <button
                        onClick={() => handleNavigation(ViewType.FINANCE)}
                        className="min-w-0 flex-1 sm:flex-none inline-flex items-center justify-center gap-1.5 sm:gap-2 text-[11px] sm:text-sm font-semibold py-2 sm:py-2.5 px-3 sm:px-4 rounded-lg sm:rounded-xl bg-brand-accent/10 text-brand-accent hover:bg-brand-accent/20 transition-colors"
                    >
                        <DollarSignIcon className="w-3.5 h-3.5 sm:w-4 sm:h-4 flex-shrink-0" />
                        <span>+ Catat Transaksi</span>
                    </button>
                </div>
            </div>

            <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-4 md:gap-5">
                <ModernStatCard
                    icon={<DollarSignIcon className="w-6 h-6" />}
                    title="Total Saldo Kas & Bank"
                    value={formatCurrency(summary.totalBalance)}
                    subtitle="Saldo semua kartu & kas tunai"
                    iconColorVariant="primary"
                    compactOnMobile
                    onClick={() => setActiveModal('balance')}
                />
                <ModernStatCard
                    icon={<TrendingUpIcon className="w-6 h-6" />}
                    title="Pendapatan Bulan Ini"
                    value={formatCurrency(summary.incomeThisMonth)}
                    valueClassName="!text-[#166534]"
                    subtitle="Pemasukan yang tercatat bulan ini"
                    iconColorVariant="success"
                    compactOnMobile
                />
                <ModernStatCard
                    icon={<FolderKanbanIcon className="w-6 h-6" />}
                    title="Acara Aktif"
                    value={summary.activeProjects.toString()}
                    subtitle="Project sedang berjalan"
                    iconColorVariant="secondary"
                    compactOnMobile
                    onClick={() => setActiveModal('projects')}
                />
                <ModernStatCard
                    icon={<UsersIcon className="w-6 h-6" />}
                    title="Pengantin Aktif"
                    value={summary.activeClients.toString()}
                    subtitle="Pengantin dengan acara berjalan"
                    iconColorVariant="warning"
                    compactOnMobile
                    onClick={() => setActiveModal('clients')}
                />
            </div>

            <div className="bg-white p-4 md:p-5 rounded-2xl border border-[#EAEFF4] shadow-[0_9px_17.5px_rgba(0,0,0,0.05)]">
                <div className="dashboard-action-grid grid min-w-0 grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                    <button
                        onClick={() => handleNavigation(ViewType.CALENDAR)}
                        className="dashboard-action-card min-w-0 flex items-center gap-3 p-3 rounded-xl bg-[#F4F6F9] hover:bg-brand-accent/5 border border-[#EAEFF4] hover:border-brand-accent/30 transition-all text-left group"
                    >
                        <div className="p-2.5 rounded-xl solid-orange text-white group-hover:scale-105 transition-transform flex-shrink-0">
                            <CalendarIcon className="w-4 h-4" />
                        </div>
                        <div className="min-w-0 flex-1">
                            <p className="text-[10px] uppercase font-bold text-[#5A6A85] tracking-wider">Jadwal Bulan Ini</p>
                            <p className="text-sm font-extrabold text-[#2A3547]">{summary.eventsThisMonth} Acara</p>
                        </div>
                    </button>

                    <button
                        onClick={() => handleNavigation(ViewType.CLIENTS)}
                        className="dashboard-action-card min-w-0 flex items-center gap-3 p-3 rounded-xl bg-[#F4F6F9] hover:bg-red-600/5 border border-[#EAEFF4] hover:border-red-600/30 transition-all text-left group"
                    >
                        <div className="p-2.5 rounded-xl bg-red-600 text-white group-hover:scale-105 transition-transform flex-shrink-0">
                            <AlertCircleIcon className="w-4 h-4" />
                        </div>
                        <div className="min-w-0 flex-1">
                            <p className="text-[10px] uppercase font-bold text-[#5A6A85] tracking-wider">Invoice Belum Lunas</p>
                            <p className="text-sm font-extrabold text-red-600">{summary.unpaidInvoices} Invoice</p>
                        </div>
                    </button>
                </div>
            </div>

            <div className="space-y-3">
                <div className="flex items-center gap-2">
                    <CalendarIcon className="w-4 h-4 text-brand-accent" />
                    <h2 className="text-xs font-bold uppercase tracking-wider text-[#5A6A85]">
                        Operasional & Agenda
                    </h2>
                </div>
                <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
                    <div className="col-span-1 xl:col-span-7">
                        <UpcomingCalendarWidget projects={projects} handleNavigation={handleNavigation} />
                    </div>
                    <div className="col-span-1 xl:col-span-5">
                        <ProjectStatusWidget projects={projects} projectStatusConfig={projectStatusConfig} handleNavigation={handleNavigation} />
                    </div>
                </div>
            </div>

            <MobileCollapsibleSection
                title="Kesehatan Finansial & Arus Kas"
                subtitle={`${cards.length} kartu · ${transactions.length} transaksi`}
                variant="stats"
                actionLabelOpen="Lihat Finansial"
                actionLabelClose="Tutup"
            >
                <div className="space-y-3">
                    <div className="hidden md:flex items-center gap-2">
                        <DollarSignIcon className="w-4 h-4 text-brand-accent" />
                        <h2 className="text-xs font-bold uppercase tracking-wider text-[#5A6A85]">
                            Kesehatan Finansial & Kas
                        </h2>
                    </div>
                    <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
                        <div className="col-span-1 xl:col-span-8">
                            <IncomeChartWidget transactions={transactions} projects={projects} />
                        </div>
                        <div className="col-span-1 xl:col-span-4">
                            <BusinessHealthWidget transactions={transactions} />
                        </div>
                        <div className="col-span-1 xl:col-span-12">
                            <RecentTransactionsWidget transactions={transactions} handleNavigation={handleNavigation} />
                        </div>
                    </div>
                </div>
            </MobileCollapsibleSection>

            <MobileCollapsibleSection
                title="Pipeline Pengantin & Analitik Penjualan"
                subtitle={`${leads.length} prospek · ${projects.length} acara`}
                variant="stats"
                actionLabelOpen="Lihat Analitik"
                actionLabelClose="Tutup"
            >
                <div className="space-y-3">
                    <div className="hidden md:flex items-center gap-2">
                        <UsersIcon className="w-4 h-4 text-brand-accent" />
                        <h2 className="text-xs font-bold uppercase tracking-wider text-[#5A6A85]">
                            Pipeline Pengantin & Penjualan
                        </h2>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
                        <div className="col-span-1">
                            <LeadSourceWidget leads={leads} />
                        </div>
                        <div className="col-span-1">
                            <ConversionFunnelWidget leads={leads} />
                        </div>
                        <div className="col-span-1">
                            <PackageDistributionWidget projects={projects} />
                        </div>
                        <div className="col-span-1">
                            <LatestLeadsWidget leads={leads} handleNavigation={handleNavigation} />
                        </div>
                        <div className="col-span-1">
                            <ClientSatisfactionWidget feedback={clientFeedback} handleNavigation={handleNavigation} />
                        </div>
                    </div>
                </div>
            </MobileCollapsibleSection>

            <DashboardDetailModals
                activeModal={activeModal}
                onClose={() => setActiveModal(null)}
                summary={summary}
                cards={cards}
                pockets={pockets}
                projects={projects}
                clients={clients}
                handleNavigation={handleNavigation}
            />
        </div>
    );
};

export default Dashboard;
