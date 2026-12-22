import React, { useMemo, useState } from 'react';
import {
    Card,
    FinancialPocket,
    Profile,
    Project,
    Transaction,
    TransactionType,
} from '../../types';
import { DownloadIcon, PlusIcon } from '../../constants';
import { FinanceHeaderStats } from '../../features/finance/components/FinanceHeaderStats';
import { FinanceTabs } from '../../features/finance/components/FinanceTabs';
import TransactionsTab from '../../features/finance/components/TransactionsTab';
import PocketsTab from '../../features/finance/components/PocketsTab';
import CardsTab from '../../features/finance/components/CardsTab';
import CashflowTab from '../../features/finance/components/CashflowTab';
import FinanceReportsTab from '../../features/finance/components/FinanceReportsTab';
import FinanceFormModal from '../../features/finance/components/FinanceFormModal';
import FinanceHistoryModal from '../../features/finance/components/FinanceHistoryModal';
import FinanceStatDetailModal from '../../features/finance/components/FinanceStatDetailModal';
import { useFinance } from '../../features/finance/hooks/useFinance';
import { useFinanceCalculations } from '../../features/finance/hooks/useFinanceCalculations';
import { useFinanceOperations } from '../../features/finance/hooks/useFinanceOperations';
import {
    getTransactionSubDescription,
    pocketIcons,
} from '../../features/finance/utils/financeHelpers';
import { downloadFinanceReportPdf } from '../../features/finance/utils/financeReportPdfInput';

interface FinanceProps {
    transactions: Transaction[];
    setTransactions: React.Dispatch<React.SetStateAction<Transaction[]>>;
    pockets: FinancialPocket[];
    setPockets: React.Dispatch<React.SetStateAction<FinancialPocket[]>>;
    projects: Project[];
    setProjects: React.Dispatch<React.SetStateAction<Project[]>>;
    profile: Profile;
    cards: Card[];
    setCards: React.Dispatch<React.SetStateAction<Card[]>>;
    showNotification: (message: string, duration?: number) => void;
}

export type FinanceTabType =
    | 'transactions'
    | 'pockets'
    | 'cards'
    | 'cashflow'
    | 'laporan'
    | 'report-clients'
    | 'report-categories'
    | 'balance-sheet';

const WalletIcon = (props: React.SVGProps<SVGSVGElement>) => (
    <svg
        {...props}
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
    >
        <path d="M20 12V8a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-4z" />
        <path d="M12 2v4M6 2v4" />
        <circle cx="17" cy="12" r="1" fill="currentColor" />
    </svg>
);

const Finance: React.FC<FinanceProps> = ({
    transactions,
    setTransactions,
    pockets,
    setPockets,
    projects,
    setProjects,
    profile,
    cards,
    setCards,
    showNotification,
}) => {
    const { handleDelete, handleAddTransaction, handleUpdateTransaction } = useFinance(
        transactions,
        setTransactions,
        pockets,
        setPockets,
        cards,
        setCards,
        showNotification,
    );

    const [activeTab, setActiveTab] = useState<FinanceTabType>('transactions');
    const [historyModalState, setHistoryModalState] = useState<{
        type: 'card' | 'pocket';
        item: Card | FinancialPocket | null;
    } | null>(null);
    const [activeStatModal, setActiveStatModal] = useState<'assets' | 'pockets' | 'income' | 'expense' | null>(null);

    const [filters, setFilters] = useState({ searchTerm: '', dateFrom: '', dateTo: '' });
    const [categoryFilter, setCategoryFilter] = useState<{ type: TransactionType | 'all'; category: string }>({
        type: 'all',
        category: 'Semua',
    });
    const [reportFilters, setReportFilters] = useState({ client: 'all', dateFrom: '', dateTo: '' });
    const [profitReportFilters, setProfitReportFilters] = useState({
        year: new Date().getFullYear(),
        month: new Date().getMonth(),
    });
    const [transactionProjectMonthFilter, setTransactionProjectMonthFilter] = useState<string>(() => {
        const now = new Date();
        return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
    });
    const [projectionMonths, setProjectionMonths] = useState<number>(6);
    const [isExportingPdf, setIsExportingPdf] = useState(false);

    const {
        cashflowChartData,
        cashflowMetrics,
        summary,
        thisMonthIncome,
        thisMonthExpense,
        monthlyBudgetPocket,
        categoryTotals,
        filteredTransactions,
        filteredSummary,
        cashflowFilteredSummary,
        reportClientOptions,
        reportTransactions,
        projectProfitabilityData,
        profitReportMetrics,
        generalReportMetrics,
        cardStats,
        expenseDonutData,
        incomeDonutData,
        projectionDecisionInsights,
    } = useFinanceCalculations({
        transactions,
        cards,
        pockets,
        projects,
        filters,
        categoryFilter,
        reportFilters,
        profitReportFilters,
        projectionMonths,
    });

    const {
        modalState,
        isSubmitting,
        form,
        setForm,
        hasMore,
        isLoadingMore,
        loadMoreTransactions,
        handleOpenModal,
        handleCloseModal,
        handleSubmit,
        handleFormChange,
        handleFilterChange,
        handleTutupAnggaran,
    } = useFinanceOperations({
        transactions,
        setTransactions,
        pockets,
        setPockets,
        cards,
        setCards,
        projects,
        setProjects,
        handleAddTransaction,
        handleUpdateTransaction,
        showNotification,
        monthlyBudgetPocket,
        setFilters,
        setTransactionProjectMonthFilter,
    });

    const financeExportContext = useMemo(
        () => ({
            companyName: profile.companyName,
            cards,
            pockets,
            projects,
            transactions,
        }),
        [profile.companyName, cards, pockets, projects, transactions],
    );

    const withFinanceExport = (run: (mod: typeof import('../../features/finance/utils/financeExport')) => unknown) => {
        void import('../../features/finance/utils/financeExport')
            .then(run)
            .catch(error => {
                console.error('[FinancePage] Gagal memuat modul export:', error);
            });
    };

    const handleDownloadTransactionsCSVClick = () =>
        withFinanceExport(({ downloadTransactionsCSV }) =>
            downloadTransactionsCSV(filteredTransactions, transactions, filteredSummary, financeExportContext),
        );
    const handleDownloadProfitReportCSVClick = () =>
        withFinanceExport(({ downloadProfitReportCSV }) =>
            downloadProfitReportCSV(projectProfitabilityData, profitReportFilters),
        );
    const handleDownloadTransactionsExcelClick = (): void =>
        withFinanceExport(({ exportTransactionsToExcel }) =>
            exportTransactionsToExcel(filteredTransactions, transactions, filteredSummary, financeExportContext),
        );
    const handleDownloadReportExcelClick = (): void =>
        withFinanceExport(({ exportReportToExcel }) =>
            exportReportToExcel(reportTransactions, reportFilters, reportClientOptions, financeExportContext),
        );
    const handleDownloadProfitReportExcelClick = (): void =>
        withFinanceExport(({ exportProfitReportToExcel }) =>
            exportProfitReportToExcel(projectProfitabilityData, profitReportFilters, financeExportContext),
        );
    const handleDownloadCardsExcelClick = (): void =>
        withFinanceExport(({ exportCardsToExcel }) =>
            exportCardsToExcel(cards, pockets, cardStats, financeExportContext),
        );

    const financePeriodLabel = filters.dateFrom || filters.dateTo
        ? `${filters.dateFrom || '...'} s/d ${filters.dateTo || '...'}`
        : 'Semua Periode';

    const handleDownloadFinancePdf = async (
        transactionsToExport: Transaction[] = filteredTransactions,
        periodLabel: string = financePeriodLabel,
        clientLabel?: string,
    ) => {
        if (isExportingPdf) return;
        setIsExportingPdf(true);
        try {
            await downloadFinanceReportPdf({
                transactionsToExport,
                periodLabel,
                clientLabel,
                profile,
                projects,
                cards,
                pockets,
            });
        } catch (error) {
            console.error('[FinancePage] Gagal membuat laporan PDF:', error);
        } finally {
            setIsExportingPdf(false);
        }
    };

    const reportPdfPeriodLabel = reportFilters.dateFrom || reportFilters.dateTo
        ? `${reportFilters.dateFrom || '...'} s/d ${reportFilters.dateTo || '...'}`
        : 'Semua Periode';
    const reportPdfClientLabel = reportFilters.client === 'all'
        ? undefined
        : reportClientOptions.find(client => client.id === reportFilters.client)?.name || 'Pengantin terpilih';

    const handleDownloadFilteredReportPdf = () => {
        void handleDownloadFinancePdf(reportTransactions, reportPdfPeriodLabel, reportPdfClientLabel);
    };

    const renderTabContent = () => {
        switch (activeTab) {
            case 'transactions':
                return (
                    <TransactionsTab
                        monthlyBudgetPocket={monthlyBudgetPocket}
                        onTutupAnggaran={handleTutupAnggaran}
                        categoryTotals={categoryTotals}
                        categoryFilter={categoryFilter}
                        setCategoryFilter={setCategoryFilter}
                        filters={filters}
                        handleFilterChange={handleFilterChange}
                        handleDownloadTransactionsCSV={handleDownloadTransactionsCSVClick}
                        handleDownloadTransactionsExcel={handleDownloadTransactionsExcelClick}
                        filteredSummary={filteredSummary}
                        filteredTransactions={filteredTransactions}
                        getTransactionSubDescription={t => getTransactionSubDescription(t, cards, pockets, projects)}
                        onOpenModal={handleOpenModal}
                        onDeleteTransaction={id => handleDelete('transaction', id)}
                        hasMore={hasMore}
                        loadMoreTransactions={loadMoreTransactions}
                        isLoadingMore={isLoadingMore}
                    />
                );
            case 'pockets':
                return (
                    <PocketsTab
                        pockets={pockets}
                        cards={cards}
                        summary={summary}
                        onOpenModal={handleOpenModal}
                        onDeletePocket={id => handleDelete('pocket', id)}
                        onViewHistory={p => setHistoryModalState({ type: 'pocket', item: p })}
                    />
                );
            case 'cards':
                return (
                    <CardsTab
                        cards={cards}
                        pockets={pockets}
                        cardStats={cardStats}
                        onOpenModal={handleOpenModal}
                        onDeleteCard={id => handleDelete('card', id)}
                        onViewHistory={card => setHistoryModalState({ type: 'card', item: card })}
                        handleDownloadCardsExcel={handleDownloadCardsExcelClick}
                    />
                );
            case 'cashflow':
                return (
                    <CashflowTab
                        cashflowMetrics={cashflowMetrics}
                        filteredSummary={cashflowFilteredSummary}
                        cashflowChartData={cashflowChartData}
                        expenseDonutData={expenseDonutData}
                        incomeDonutData={incomeDonutData}
                        decisionInsights={projectionDecisionInsights}
                        projectionMonths={projectionMonths}
                        onProjectionMonthsChange={setProjectionMonths}
                    />
                );
            case 'laporan':
            case 'report-clients':
            case 'report-categories':
            case 'balance-sheet':
                return (
                    <FinanceReportsTab
                        reportView="all"
                        reportFilters={reportFilters}
                        setReportFilters={setReportFilters}
                        reportClientOptions={reportClientOptions}
                        handleDownloadReportExcel={handleDownloadReportExcelClick}
                        handleDownloadReportPDF={handleDownloadFilteredReportPdf}
                        isExportingReportPDF={isExportingPdf}
                        generalReportMetrics={generalReportMetrics}
                        reportTransactions={reportTransactions}
                        profile={profile}
                        projects={projects}
                        cards={cards}
                        profitReportFilters={profitReportFilters}
                        setProfitReportFilters={setProfitReportFilters}
                        profitReportMetrics={profitReportMetrics}
                        projectProfitabilityData={projectProfitabilityData}
                        handleDownloadProfitReportCSV={handleDownloadProfitReportCSVClick}
                        handleDownloadProfitReportExcel={handleDownloadProfitReportExcelClick}
                        onEditTransaction={t => handleOpenModal('transaction', 'edit', t)}
                        onDeleteTransaction={id => handleDelete('transaction', id)}
                        onAddTransaction={() => handleOpenModal('transaction', 'add')}
                    />
                );
            default:
                return null;
        }
    };

    const allTimeTotals = useMemo(() => {
        const income = transactions
            .filter(t => t.type === TransactionType.INCOME)
            .reduce((sum, t) => sum + t.amount, 0);
        const expense = transactions
            .filter(t => t.type === TransactionType.EXPENSE)
            .reduce((sum, t) => sum + t.amount, 0);
        return { income, expense };
    }, [transactions]);

    return (
        <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3 non-printable">
                <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-[#ECF2FF] border border-[#d8e6ff] flex items-center justify-center flex-shrink-0 shadow-xs">
                        <WalletIcon className="w-5 h-5 text-[#5D87FF]" />
                    </div>
                    <div>
                        <h1 className="text-xl font-bold text-[#2A3547] leading-tight">Keuangan</h1>
                        <p className="text-xs text-[#5A6A85] font-medium leading-tight hidden sm:block">
                            {transactions.length} transaksi &middot; {cards.length} kartu &middot; {pockets.length} kantong
                        </p>
                    </div>
                </div>
                <div className="flex items-center gap-2">
                    <button
                        onClick={() => {
                            void handleDownloadFinancePdf();
                        }}
                        disabled={isExportingPdf}
                        aria-label={isExportingPdf ? 'Menyiapkan laporan PDF' : 'Unduh laporan PDF'}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-[#EAEFF4] bg-white px-3 py-2.5 text-xs font-bold text-[#2A3547] transition-[background-color,transform] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] hover:bg-[#F4F6F9] active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5D87FF]/50 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60 sm:px-4 sm:text-sm"
                    >
                        <DownloadIcon className="w-4 h-4 flex-shrink-0" />
                        <span className="hidden sm:inline">{isExportingPdf ? 'Menyiapkan...' : 'Unduh PDF'}</span>
                    </button>
                    <button
                        onClick={() => handleOpenModal('transaction', 'add')}
                        className="inline-flex items-center gap-1.5 rounded-xl bg-[#5D87FF] px-4 py-2.5 text-xs font-bold text-white shadow-md shadow-[#5D87FF]/25 transition-[background-color,box-shadow,transform] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] hover:bg-[#4871e3] active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5D87FF]/50 focus-visible:ring-offset-2 sm:text-sm"
                    >
                        <PlusIcon className="w-4 h-4 flex-shrink-0" />
                        <span className="hidden sm:inline">Tambah Transaksi</span>
                        <span className="sm:hidden">+ Transaksi</span>
                    </button>
                </div>
            </div>

            <FinanceHeaderStats summary={summary} allTimeTotals={allTimeTotals} setActiveStatModal={setActiveStatModal} />
            <FinanceTabs activeTab={activeTab} setActiveTab={setActiveTab} />

            <div className="widget-animate">{renderTabContent()}</div>

            <FinanceFormModal
                modalState={modalState}
                onClose={handleCloseModal}
                onSubmit={handleSubmit}
                form={form}
                setForm={setForm}
                handleFormChange={handleFormChange}
                isSubmitting={isSubmitting}
                profile={profile}
                cards={cards}
                pockets={pockets}
                projects={projects}
                transactionProjectMonthFilter={transactionProjectMonthFilter}
                setTransactionProjectMonthFilter={setTransactionProjectMonthFilter}
                pocketIcons={pocketIcons}
            />

            <FinanceHistoryModal
                historyModalState={historyModalState}
                onClose={() => setHistoryModalState(null)}
                transactions={transactions}
                cards={cards}
            />

            <FinanceStatDetailModal
                activeStatModal={activeStatModal}
                onClose={() => setActiveStatModal(null)}
                cards={cards}
                pockets={pockets}
                thisMonthIncome={thisMonthIncome}
                thisMonthExpense={thisMonthExpense}
            />
        </div>
    );
};

export default Finance;
