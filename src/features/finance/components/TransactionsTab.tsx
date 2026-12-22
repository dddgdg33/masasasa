import React, { useState } from 'react';
import { FinancialPocket, Transaction, TransactionType } from '../../../types';
import { formatCurrency } from '../../../utils/currency';
import { DownloadIcon, FileTextIcon, PencilIcon, Trash2Icon } from '../../../constants';
import { SlidersHorizontal, ChevronDown, ChevronUp, Eye, FileSpreadsheet, Plus } from 'lucide-react';
import { MobileCollapsibleSection } from '../../../shared/ui/MobileProgressiveDisclosure';
import TablePagination from '../../../shared/ui/TablePagination';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { listTransactionsPaginated } from '../../../services/transactions';
import { TransactionDetailModal } from './TransactionDetailModal';

interface CategoryTotals {
    income: { [key: string]: number };
    expense: { [key: string]: number };
}

interface TransactionsTabProps {
    monthlyBudgetPocket?: FinancialPocket;
    onTutupAnggaran: () => void;
    categoryTotals: CategoryTotals;
    categoryFilter: { type: TransactionType | 'all'; category: string };
    setCategoryFilter: (filter: { type: TransactionType | 'all'; category: string }) => void;
    filters: { searchTerm: string; dateFrom: string; dateTo: string };
    handleFilterChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
    handleDownloadTransactionsCSV: () => void;
    handleDownloadTransactionsExcel: () => void;
    filteredSummary: { income: number; expense: number; net: number };
    filteredTransactions: Transaction[];
    getTransactionSubDescription: (t: Transaction) => string | null;
    onOpenModal: (type: 'transaction', mode: 'add' | 'edit', data?: any) => void;
    onDeleteTransaction: (id: string) => void;
    hasMore: boolean;
    loadMoreTransactions: () => void;
    isLoadingMore: boolean;
}

const CategoryButton: React.FC<{
    type: TransactionType;
    categoryName: string;
    amount: number;
    isActive: boolean;
    onClick: () => void;
}> = ({ type, categoryName, amount, isActive, onClick }) => {
    const isIncome = type === TransactionType.INCOME;

    return (
        <button
            onClick={onClick}
            className={`w-full min-h-[44px] min-w-0 flex flex-col justify-center items-start gap-0.5 text-left px-2 py-1.5 rounded-xl text-xs font-semibold transition-all border ${
                isActive
                    ? isIncome
                        ? 'bg-green-700/40 border-white/30 text-white shadow-sm'
                        : 'bg-orange-700/40 border-white/30 text-white shadow-sm'
                    : 'border-transparent text-white/85 hover:bg-white/10'
            }`}
        >
            <span className="w-full truncate">{categoryName}</span>
            <span
                className={`max-w-full truncate font-bold text-[10px] leading-tight ${
                    amount > 0
                        ? 'text-white'
                        : 'text-white/60'
                }`}
            >
                {formatCurrency(amount)}
            </span>
        </button>
    );
};

const TransactionsTab: React.FC<TransactionsTabProps> = ({
    monthlyBudgetPocket,
    onTutupAnggaran,
    categoryTotals,
    categoryFilter,
    setCategoryFilter,
    filters,
    handleFilterChange,
    handleDownloadTransactionsCSV,
    handleDownloadTransactionsExcel,
    filteredSummary,
    filteredTransactions,
    getTransactionSubDescription,
    onOpenModal,
    onDeleteTransaction,
    hasMore,
    loadMoreTransactions,
    isLoadingMore
}) => {
    const [mobileDateFilterOpen, setMobileDateFilterOpen] = useState(false);
    const [selectedTransaction, setSelectedTransaction] = useState<Transaction | null>(null);
    const [currentPage, setCurrentPage] = useState(1);
    const [itemsPerPage, setItemsPerPage] = useState(10);
    const queryClient = useQueryClient();

    React.useEffect(() => {
        setCurrentPage(1);
    }, [filters.searchTerm, filters.dateFrom, filters.dateTo, categoryFilter]);

    React.useEffect(() => {
        void queryClient.invalidateQueries({ queryKey: ['transactions', 'page'] });
    }, [filteredTransactions, queryClient]);

    const transactionPageQuery = useQuery({
        queryKey: ['transactions', 'page', currentPage, itemsPerPage, filters.searchTerm, filters.dateFrom, filters.dateTo, categoryFilter],
        queryFn: () => listTransactionsPaginated(currentPage, itemsPerPage, {
            search: filters.searchTerm,
            dateFrom: filters.dateFrom,
            dateTo: filters.dateTo,
            type: categoryFilter.type,
            category: categoryFilter.type !== 'all' && categoryFilter.category !== 'Semua'
                ? categoryFilter.category
                : undefined,
        }),
        placeholderData: previous => previous,
    });
    const paginatedTransactions = transactionPageQuery.data?.transactions || [];
    const transactionTotal = transactionPageQuery.data?.total || 0;

    const allIncomeTotal: number = Object.keys(categoryTotals.income).reduce(
        (sum: number, key: string) => sum + categoryTotals.income[key],
        0
    );
    const allExpenseTotal: number = Object.keys(categoryTotals.expense).reduce(
        (sum: number, key: string) => sum + categoryTotals.expense[key],
        0
    );

    const activeDateCount = [filters.dateFrom, filters.dateTo].filter(Boolean).length;

    return (
        <div className="space-y-4 sm:space-y-5">
            <MobileCollapsibleSection
                title="Filter Kategori & Anggaran"
                subtitle={
                    categoryFilter.type === 'all'
                        ? 'Semua Kategori'
                        : `${categoryFilter.type === TransactionType.INCOME ? 'Pemasukan' : 'Pengeluaran'}: ${categoryFilter.category}`
                }
                variant="filter"
                actionLabelOpen="Lihat Kategori"
                actionLabelClose="Tutup"
            >
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {monthlyBudgetPocket && (
                            <div className="md:col-span-2 bg-white p-3 sm:p-5 rounded-2xl shadow-[0_9px_17.5px_rgba(0,0,0,0.05)] border border-[#EAEFF4]">
                                <h4 className="font-bold text-sm text-[#2A3547] mb-2">{monthlyBudgetPocket.name}</h4>
                                <p className="text-2xl font-bold text-brand-accent">{formatCurrency(monthlyBudgetPocket.amount)}</p>
                                <p className="text-xs text-[#5A6A85] font-medium mt-1">
                                    dari {formatCurrency(monthlyBudgetPocket.goalAmount || 0)}
                                </p>
                                <button onClick={onTutupAnggaran} className="w-full min-h-[44px] mt-3 bg-brand-accent hover:bg-brand-accent/90 text-white font-bold rounded-xl py-2 text-xs transition-all">
                                    Tutup & Simpan Sisa
                                </button>
                            </div>
                        )}
                        <div className="grad-green text-white p-3 sm:p-4 rounded-2xl shadow-[0_9px_17.5px_rgba(0,0,0,0.05)] border border-white/10">
                            <h4 className="font-black text-xs uppercase tracking-wider text-white mb-2 px-2">Pemasukan</h4>
                            <div className="grid grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4 gap-1">
                                <CategoryButton
                                    type={TransactionType.INCOME}
                                    categoryName="Semua"
                                    amount={allIncomeTotal}
                                    isActive={categoryFilter.type === TransactionType.INCOME && categoryFilter.category === 'Semua'}
                                    onClick={() => setCategoryFilter({ type: TransactionType.INCOME, category: 'Semua' })}
                                />
                                {Object.entries(categoryTotals.income).map(([name, amount]: [string, number]) => (
                                    <CategoryButton
                                        key={name}
                                        type={TransactionType.INCOME}
                                        categoryName={name}
                                        amount={amount}
                                        isActive={categoryFilter.type === TransactionType.INCOME && categoryFilter.category === name}
                                        onClick={() => setCategoryFilter({ type: TransactionType.INCOME, category: name })}
                                    />
                                ))}
                            </div>
                        </div>
                        <div className="grad-orange text-white p-3 sm:p-4 rounded-2xl shadow-[0_9px_17.5px_rgba(0,0,0,0.05)] border border-white/10">
                            <h4 className="font-black text-xs uppercase tracking-wider text-white mb-2 px-2">Pengeluaran</h4>
                            <div className="grid grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4 gap-1">
                                <CategoryButton
                                    type={TransactionType.EXPENSE}
                                    categoryName="Semua"
                                    amount={allExpenseTotal}
                                    isActive={categoryFilter.type === TransactionType.EXPENSE && categoryFilter.category === 'Semua'}
                                    onClick={() => setCategoryFilter({ type: TransactionType.EXPENSE, category: 'Semua' })}
                                />
                                {Object.entries(categoryTotals.expense).map(([name, amount]: [string, number]) => (
                                    <CategoryButton
                                        key={name}
                                        type={TransactionType.EXPENSE}
                                        categoryName={name}
                                        amount={amount}
                                        isActive={categoryFilter.type === TransactionType.EXPENSE && categoryFilter.category === name}
                                        onClick={() => setCategoryFilter({ type: TransactionType.EXPENSE, category: name })}
                                    />
                                ))}
                            </div>
                        </div>
                    </div>
            </MobileCollapsibleSection>

            {/* Main Content */}
            <div className="w-full bg-white p-3 sm:p-6 rounded-2xl shadow-[0_9px_17.5px_rgba(0,0,0,0.05)] border border-[#EAEFF4]">
                {/* Mobile Compact Search & Filter Toggle */}
                <div className="flex sm:hidden items-center gap-2 mb-3">
                    <input
                        name="searchTerm"
                        value={filters.searchTerm}
                        onChange={handleFilterChange}
                        placeholder="Cari deskripsi, kategori..."
                        className="flex-1 min-w-0 bg-[#F4F6F9] border border-[#EAEFF4] rounded-xl px-2.5 py-2 text-xs text-[#2A3547] placeholder:text-[#5A6A85]/60 focus:outline-none focus:border-brand-accent"
                    />
                    <button
                        type="button"
                        onClick={() => setMobileDateFilterOpen(prev => !prev)}
                        className={`px-2.5 py-2 rounded-xl border text-xs font-bold inline-flex items-center gap-1 shrink-0 transition-all ${
                            mobileDateFilterOpen || activeDateCount > 0
                                ? 'bg-brand-accent/10 border-brand-accent/30 text-brand-accent'
                                : 'bg-[#F4F6F9] border-[#EAEFF4] text-[#5A6A85]'
                        }`}
                    >
                        <SlidersHorizontal className="w-3.5 h-3.5" />
                        <span>{mobileDateFilterOpen ? 'Tutup' : 'Tanggal'}</span>
                        {activeDateCount > 0 && (
                            <span className="px-1.5 py-0.2 rounded-full bg-brand-accent text-white text-[9px] font-bold">
                                {activeDateCount}
                            </span>
                        )}
                        {mobileDateFilterOpen ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
                    </button>
                    <button
                        onClick={handleDownloadTransactionsCSV}
                        className="bg-brand-accent text-white p-2 rounded-xl inline-flex items-center justify-center shrink-0"
                        title="Unduh CSV"
                    >
                        <DownloadIcon className="w-3.5 h-3.5" />
                    </button>
                    <button
                        onClick={handleDownloadTransactionsExcel}
                        className="bg-green-600 text-white p-2 rounded-xl inline-flex items-center justify-center shrink-0"
                        title="Unduh Excel"
                    >
                        <FileSpreadsheet className="w-3.5 h-3.5" />
                    </button>
                </div>

                {mobileDateFilterOpen && (
                    <div className="sm:hidden grid grid-cols-2 gap-2 mb-3 pb-3 border-b border-[#EAEFF4] animate-fade-in">
                        <input
                            name="dateFrom"
                            value={filters.dateFrom}
                            onChange={handleFilterChange}
                            type="date"
                            className="w-full min-w-0 bg-[#F4F6F9] border border-[#EAEFF4] rounded-xl px-2 py-2 text-xs text-[#2A3547]"
                            title="Dari Tanggal"
                        />
                        <input
                            name="dateTo"
                            value={filters.dateTo}
                            onChange={handleFilterChange}
                            type="date"
                            className="w-full min-w-0 bg-[#F4F6F9] border border-[#EAEFF4] rounded-xl px-2 py-2 text-xs text-[#2A3547]"
                            title="Sampai Tanggal"
                        />
                    </div>
                )}

                {/* Desktop Filter Row (Unchanged) */}
                <div className="hidden sm:grid grid-cols-2 md:grid-cols-4 gap-2 sm:gap-3 mb-3 sm:mb-4 items-end">
                    <input
                        name="searchTerm"
                        value={filters.searchTerm}
                        onChange={handleFilterChange}
                        placeholder="Cari deskripsi, kategori..."
                        className="col-span-2 md:col-span-1 min-w-0 bg-white border border-[#EAEFF4] rounded-xl px-3 py-2 text-xs sm:text-sm text-[#2A3547] placeholder:text-[#5A6A85]/60 focus:outline-none focus:border-brand-accent transition-all"
                    />
                    <input
                        name="dateFrom"
                        value={filters.dateFrom}
                        onChange={handleFilterChange}
                        type="date"
                        className="w-full min-w-0 bg-white border border-[#EAEFF4] rounded-xl px-2 sm:px-3 py-2 text-xs sm:text-sm text-[#2A3547] focus:outline-none focus:border-brand-accent transition-all"
                        title="Dari Tanggal"
                        aria-label="Dari Tanggal"
                    />
                    <input
                        name="dateTo"
                        value={filters.dateTo}
                        onChange={handleFilterChange}
                        type="date"
                        className="w-full min-w-0 bg-white border border-[#EAEFF4] rounded-xl px-2 sm:px-3 py-2 text-xs sm:text-sm text-[#2A3547] focus:outline-none focus:border-brand-accent transition-all"
                        title="Sampai Tanggal"
                        aria-label="Sampai Tanggal"
                    />
                    <div className="non-printable col-span-2 flex gap-2 md:col-span-1 md:justify-end">
                        <button
                            onClick={handleDownloadTransactionsCSV}
                            className="bg-brand-accent hover:bg-brand-accent/90 text-white font-bold rounded-xl inline-flex items-center justify-center gap-2 flex-1 md:flex-none md:w-auto px-3 sm:px-4 py-2 text-xs sm:text-sm transition-all"
                        >
                            <DownloadIcon className="w-4 h-4 flex-shrink-0" /> Unduh CSV
                        </button>
                        <button
                            onClick={handleDownloadTransactionsExcel}
                            className="bg-green-600 hover:bg-green-700 text-white font-bold rounded-xl inline-flex items-center justify-center gap-2 flex-1 md:flex-none md:w-auto px-3 sm:px-4 py-2 text-xs sm:text-sm transition-all"
                        >
                            <FileSpreadsheet className="w-4 h-4 flex-shrink-0" /> Unduh Excel
                        </button>
                    </div>
                </div>

                {/* Summary strip: compact 3-col on mobile */}
                <div className="grid grid-cols-3 gap-2 sm:gap-3 mb-4 sm:mb-6 p-2.5 sm:p-4 bg-[#F4F6F9] rounded-xl border border-[#EAEFF4]">
                    <div className="min-w-0">
                        <p className="text-[10px] sm:text-xs font-semibold text-[#5A6A85] truncate">Pemasukan</p>
                        <p className="text-xs sm:text-lg font-bold text-[#166534] truncate">{formatCurrency(filteredSummary.income)}</p>
                    </div>
                    <div className="min-w-0">
                        <p className="text-[10px] sm:text-xs font-semibold text-[#5A6A85] truncate">Pengeluaran</p>
                        <p className="text-xs sm:text-lg font-bold text-[#DC2626] truncate">{formatCurrency(filteredSummary.expense)}</p>
                    </div>
                    <div className="min-w-0">
                        <p className="text-[10px] sm:text-xs font-semibold text-[#5A6A85] truncate">Laba/Rugi</p>
                        <p className={`text-xs sm:text-lg font-bold truncate ${filteredSummary.net >= 0 ? 'text-[#166534]' : 'text-[#DC2626]'}`}>{formatCurrency(filteredSummary.net)}</p>
                    </div>
                </div>

                {/* Mobile: kartu transaksi dengan target sentuh penuh */}
                <div className="md:hidden">
                    {transactionPageQuery.isLoading ? (
                        <div className="space-y-2" aria-hidden="true">
                            {[0, 1, 2].map(item => (
                                <div key={item} className="rounded-xl border border-[#EAEFF4] bg-white p-3">
                                    <div className="h-2.5 w-20 animate-pulse rounded bg-slate-200" />
                                    <div className="mt-2 h-3 w-3/4 animate-pulse rounded bg-slate-200" />
                                    <div className="mt-3 h-9 w-full animate-pulse rounded-lg bg-slate-100" />
                                </div>
                            ))}
                        </div>
                    ) : transactionPageQuery.isError ? (
                        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-center">
                            <p className="text-xs font-bold text-red-700">Gagal memuat transaksi.</p>
                            <button
                                type="button"
                                onClick={() => void transactionPageQuery.refetch()}
                                className="mt-2 min-h-10 rounded-lg bg-red-600 px-3 text-xs font-bold text-white transition-transform duration-150 active:scale-[0.97]"
                            >
                                Coba lagi
                            </button>
                        </div>
                    ) : paginatedTransactions.length === 0 ? (
                        <div className="rounded-xl border border-dashed border-[#EAEFF4] bg-white p-6 text-center">
                            <FileTextIcon className="mx-auto h-6 w-6 text-[#5A6A85]" />
                            <p className="mt-2 text-xs font-bold text-[#2A3547]">Tidak ada transaksi yang cocok.</p>
                            <p className="mt-0.5 text-[11px] text-[#5A6A85]">Ubah filter atau tambahkan transaksi baru.</p>
                            <button
                                type="button"
                                onClick={() => onOpenModal('transaction', 'add')}
                                className="mt-3 inline-flex min-h-11 items-center gap-1.5 rounded-xl bg-brand-accent px-4 text-xs font-bold text-white transition-transform duration-150 active:scale-[0.97]"
                            >
                                <Plus className="h-4 w-4" /> Tambah Transaksi
                            </button>
                        </div>
                    ) : (
                        <ul className="space-y-2">
                            {paginatedTransactions.map(t => {
                                const subDescription = getTransactionSubDescription(t);
                                const isIncome = t.type === TransactionType.INCOME;
                                return (
                                    <li key={t.id} className="rounded-xl border border-[#EAEFF4] bg-white p-3">
                                        <div className="flex items-start justify-between gap-2">
                                            <span className="text-[10px] font-medium text-[#5A6A85]">
                                                {new Date(t.date).toLocaleDateString('id-ID')}
                                            </span>
                                            <span className={`text-[11px] font-bold tabular-nums ${isIncome ? 'text-[#166534]' : 'text-[#DC2626]'}`}>
                                                {formatCurrency(t.amount)}
                                            </span>
                                        </div>
                                        <p className="mt-1 break-words text-[12px] font-bold leading-snug text-[#2A3547]">{t.description}</p>
                                        <p className="mt-0.5 break-words text-[10px] leading-snug text-[#5A6A85]">
                                            {t.category || '-'}{subDescription ? ` • ${subDescription}` : ''}
                                        </p>
                                        <div className="mt-2 grid grid-cols-3 gap-1.5 border-t border-[#EAEFF4] pt-2">
                                            <button
                                                type="button"
                                                onClick={() => setSelectedTransaction(t)}
                                                className="inline-flex min-h-11 items-center justify-center gap-1 rounded-lg border border-[#EAEFF4] bg-white text-[10px] font-bold text-brand-accent transition-[background-color,transform] duration-150 active:scale-[0.97]"
                                            >
                                                <Eye className="h-3.5 w-3.5" /> Detail
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => onOpenModal('transaction', 'edit', t)}
                                                className="inline-flex min-h-11 items-center justify-center gap-1 rounded-lg border border-[#EAEFF4] bg-white text-[10px] font-bold text-orange-600 transition-[background-color,transform] duration-150 active:scale-[0.97]"
                                            >
                                                <PencilIcon className="h-3.5 w-3.5" /> Edit
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => onDeleteTransaction(t.id)}
                                                className="inline-flex min-h-11 items-center justify-center gap-1 rounded-lg border border-[#EAEFF4] bg-white text-[10px] font-bold text-red-600 transition-[background-color,transform] duration-150 active:scale-[0.97]"
                                            >
                                                <Trash2Icon className="h-3.5 w-3.5" /> Hapus
                                            </button>
                                        </div>
                                    </li>
                                );
                            })}
                        </ul>
                    )}
                </div>
                {/* Desktop table */}
                <div className="hidden md:block overflow-x-auto">
                    {transactionPageQuery.isLoading ? (
                        <p className="py-10 text-center text-sm text-[#5A6A85]">Memuat transaksi...</p>
                    ) : transactionPageQuery.isError ? (
                        <div className="py-8 text-center">
                            <p className="text-sm font-bold text-red-600">Gagal memuat transaksi.</p>
                            <button
                                type="button"
                                onClick={() => void transactionPageQuery.refetch()}
                                className="mt-2 min-h-10 rounded-lg bg-red-600 px-3 text-xs font-bold text-white transition-transform duration-150 active:scale-[0.97]"
                            >
                                Coba lagi
                            </button>
                        </div>
                    ) : (
                    <>
                    <table className="w-full text-xs lg:text-sm">
                        <thead className="text-xs text-[#5A6A85] uppercase bg-[#F4F6F9]/80 border-b border-[#EAEFF4]">
                            <tr>
                                <th className="p-3 font-bold text-center w-12">No</th>
                                <th className="p-3 font-bold text-left">Tanggal</th>
                                <th className="p-3 font-bold text-left">Deskripsi</th>
                                <th className="p-3 font-bold text-left">Kategori</th>
                                <th className="p-3 font-bold text-right">Jumlah</th>
                                <th className="p-3 font-bold text-center">Aksi</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-[#EAEFF4]">
                            {paginatedTransactions.map((t, index) => {
                                const subDescription = getTransactionSubDescription(t);
                                return (
                                    <tr key={t.id} className="hover:bg-[#F4F6F9]/50 transition-colors">
                                        <td className="p-3 text-center text-[#5A6A85] font-bold">{(currentPage - 1) * itemsPerPage + index + 1}</td>
                                        <td className="p-3 text-[#5A6A85] font-medium whitespace-nowrap">{new Date(t.date).toLocaleDateString('id-ID')}</td>
                                        <td className="p-3">
                                            <p className="font-bold text-[#2A3547]">{t.description}</p>
                                            {subDescription && <p className="text-xs text-[#5A6A85] font-medium">{subDescription}</p>}
                                        </td>
                                        <td className="p-3">
                                            <span className="px-2.5 py-0.5 text-xs font-bold bg-[#F4F6F9] text-[#5A6A85] rounded-full">
                                                {t.category}
                                            </span>
                                        </td>
                                        <td
                                            className={`p-3 text-right font-bold ${
                                                t.type === TransactionType.INCOME ? 'text-[#166534]' : 'text-[#DC2626]'
                                            }`}
                                        >
                                            {formatCurrency(t.amount)}
                                        </td>
                                        <td className="p-3 text-center">
                                            <div className="flex items-center justify-center gap-1.5">
                                                <button
                                                    type="button"
                                                    onClick={() => setSelectedTransaction(t)}
                                                    className="w-8 h-8 rounded-xl bg-brand-accent/10 hover:bg-brand-accent text-brand-accent hover:text-white flex items-center justify-center transition-all"
                                                    title="Detail Transaksi"
                                                    aria-label="Detail Transaksi"
                                                >
                                                    <Eye className="w-4 h-4 flex-shrink-0" />
                                                </button>
                                                <button
                                                    type="button"
                                                    onClick={(e) => { e.stopPropagation(); onOpenModal('transaction', 'edit', t); }}
                                                    className="w-8 h-8 rounded-xl bg-orange-600/10 hover:bg-orange-600 text-orange-600 hover:text-white flex items-center justify-center transition-all"
                                                    title="Edit Transaksi"
                                                >
                                                    <PencilIcon className="w-4 h-4 flex-shrink-0" />
                                                </button>
                                                <button
                                                    type="button"
                                                    onClick={(e) => { e.stopPropagation(); onDeleteTransaction(t.id); }}
                                                    className="w-8 h-8 rounded-xl bg-red-600/10 hover:bg-red-600 text-red-600 hover:text-white flex items-center justify-center transition-all"
                                                    title="Hapus Transaksi"
                                                >
                                                    <Trash2Icon className="w-4 h-4 flex-shrink-0" />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                    {transactionTotal === 0 && (
                        <p className="text-center py-10 text-[#5A6A85] text-sm">Tidak ada transaksi yang cocok.</p>
                    )}
                    </>
                    )}
                </div>

                <TablePagination
                    currentPage={currentPage}
                    totalItems={transactionTotal}
                    itemsPerPage={itemsPerPage}
                    onPageChange={setCurrentPage}
                    onItemsPerPageChange={setItemsPerPage}
                    label="transaksi"
                    pageSizeOptions={[10, 20, 50]}
                />
            </div>

            {selectedTransaction && (
                <TransactionDetailModal
                    transaction={selectedTransaction}
                    onClose={() => setSelectedTransaction(null)}
                    onEdit={(transaction) => onOpenModal('transaction', 'edit', transaction)}
                />
            )}
        </div>
    );
};

export default TransactionsTab;
