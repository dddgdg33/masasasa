import React from 'react';
import { Client, ClientStatus, Project, ViewType } from '../../../../types';
import { formatCurrency } from '../../../../utils/formatters';
import { ClientSortKey } from './kpiTypes';

interface KpiRecentClientsSectionProps {
    searchedAndSortedClients: Client[];
    paginatedClients: Client[];
    filteredProjects: Project[];
    searchQuery: string;
    onSearchChange: (value: string) => void;
    sortBy: ClientSortKey;
    onSortChange: (value: ClientSortKey) => void;
    statusFilter: ClientStatus | 'all';
    onStatusFilterChange: (value: ClientStatus | 'all') => void;
    viewMode: 'card' | 'table';
    onViewModeChange: (mode: 'card' | 'table') => void;
    currentPage: number;
    totalPages: number;
    itemsPerPage: number;
    onPageChange: React.Dispatch<React.SetStateAction<number>>;
    handleNavigation?: (view: ViewType, action?: unknown) => void;
}

export const KpiRecentClientsSection: React.FC<KpiRecentClientsSectionProps> = ({
    searchedAndSortedClients,
    paginatedClients,
    filteredProjects,
    searchQuery,
    onSearchChange,
    sortBy,
    onSortChange,
    statusFilter,
    onStatusFilterChange,
    viewMode,
    onViewModeChange,
    currentPage,
    totalPages,
    itemsPerPage,
    onPageChange,
    handleNavigation,
}) => {
    return (
        <div className="bg-brand-surface rounded-2xl border border-brand-border p-5 widget-animate" style={{ animationDelay: '350ms' }}>
            <div className="flex flex-col gap-4 mb-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div>
                        <h4 className="text-base font-bold text-gradient">Daftar Semua Pengantin</h4>
                        <p className="text-xs text-brand-text-secondary mt-0.5">{searchedAndSortedClients.length} pengantin ditampilkan</p>
                    </div>
                    <div className="flex items-center gap-2">
                        <span className="px-3 py-1 text-xs font-semibold rounded-full bg-brand-accent/15 text-brand-accent border border-brand-accent/25">
                            {searchedAndSortedClients.length} total
                        </span>
                        {handleNavigation && (
                            <button
                                onClick={() => handleNavigation(ViewType.CLIENTS)}
                                className="button-secondary text-xs px-3 py-1.5"
                            >
                                Lihat Detail
                            </button>
                        )}
                    </div>
                </div>

                <div className="flex flex-col sm:flex-row sm:flex-wrap gap-3">
                    <div className="flex-1 relative">
                        <input
                            type="text"
                            placeholder="Cari nama atau email..."
                            value={searchQuery}
                            onChange={e => onSearchChange(e.target.value)}
                            className="w-full min-w-[180px] input-field !rounded-xl !border !bg-brand-bg p-2.5 pl-10 text-sm"
                        />
                        <svg className="w-4 h-4 text-brand-text-secondary absolute left-3 top-1/2 -translate-y-1/2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                        </svg>
                    </div>

                    <select
                        value={sortBy}
                        onChange={e => onSortChange(e.target.value as ClientSortKey)}
                        className="input-field !rounded-xl !border !bg-brand-bg p-2.5 text-sm"
                    >
                        <option value="date">Urut: Terbaru</option>
                        <option value="name">Urut: Nama A-Z</option>
                        <option value="value">Urut: Nilai Tertinggi</option>
                        <option value="status">Urut: Status</option>
                    </select>

                    <select
                        value={statusFilter}
                        onChange={e => onStatusFilterChange(e.target.value as ClientStatus | 'all')}
                        aria-label="Filter berdasarkan status"
                        className="input-field !rounded-xl !border !bg-brand-bg p-2.5 text-sm"
                    >
                        <option value="all">Semua Status</option>
                        {Object.values(ClientStatus).map(status => (
                            <option key={status} value={status}>{status}</option>
                        ))}
                    </select>

                    <div className="flex items-center border border-brand-border rounded-xl overflow-hidden bg-brand-bg">
                        <button
                            onClick={() => onViewModeChange('card')}
                            className={`px-3 py-2 text-xs font-medium transition-colors ${viewMode === 'card' ? 'bg-brand-accent text-white' : 'text-brand-text-secondary hover:bg-brand-input'}`}
                        >
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />
                            </svg>
                        </button>
                        <button
                            onClick={() => onViewModeChange('table')}
                            className={`px-3 py-2 text-xs font-medium transition-colors ${viewMode === 'table' ? 'bg-brand-accent text-white' : 'text-brand-text-secondary hover:bg-brand-input'}`}
                        >
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 10h16M4 14h16M4 18h16" />
                            </svg>
                        </button>
                    </div>
                </div>
            </div>

            {viewMode === 'card' && (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
                    {paginatedClients.map(client => {
                        const totalValue = filteredProjects.filter(p => p.clientId === client.id).reduce((sum, p) => sum + p.totalCost, 0);
                        const statusColors: Record<ClientStatus, string> = {
                            [ClientStatus.ACTIVE]: 'bg-emerald-500/20 text-emerald-600 border-emerald-500/30',
                            [ClientStatus.INACTIVE]: 'bg-gray-500/20 text-gray-600 border-gray-500/30',
                            [ClientStatus.LEAD]: 'bg-blue-500/20 text-blue-600 border-blue-500/30',
                            [ClientStatus.LOST]: 'bg-red-500/20 text-red-600 border-red-500/30',
                        };

                        return (
                            <div key={client.id} className="bg-brand-bg rounded-xl border border-brand-border/40 p-4 hover:border-brand-border transition-all hover:shadow-lg group">
                                <div className="flex items-start justify-between mb-3">
                                    <div className="flex-1 min-w-0">
                                        <h5 className="font-semibold text-sm text-brand-text-light truncate group-hover:text-brand-accent transition-colors">
                                            {client.name}
                                        </h5>
                                        <p className="text-xs text-brand-text-secondary truncate mt-0.5">{client.email}</p>
                                    </div>
                                    <span className={`px-2 py-0.5 text-[10px] font-semibold rounded-full border ${statusColors[client.status] || 'bg-gray-500/20 text-gray-600'}`}>
                                        {client.status}
                                    </span>
                                </div>

                                <div className="space-y-2">
                                    <div className="flex items-center justify-between text-xs">
                                        <span className="text-brand-text-secondary">Terdaftar</span>
                                        <span className="text-brand-text-primary font-medium">{new Date(client.since).toLocaleDateString('id-ID')}</span>
                                    </div>
                                    <div className="flex items-center justify-between text-xs">
                                        <span className="text-brand-text-secondary">Total Nilai</span>
                                        <span className="font-bold text-brand-accent">{formatCurrency(totalValue)}</span>
                                    </div>
                                </div>

                                <div className="mt-3 pt-3 border-t border-brand-border/30 opacity-0 group-hover:opacity-100 transition-opacity">
                                    <button className="w-full text-xs font-medium text-brand-accent hover:text-brand-accent/80 transition-colors">
                                        Lihat Detail →
                                    </button>
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}

            {viewMode === 'table' && (
                <div className="overflow-x-auto rounded-xl border border-brand-border/50 max-h-[600px] overflow-y-auto">
                    <table className="w-full text-sm">
                        <thead className="sticky top-0 bg-brand-surface z-10">
                            <tr className="bg-brand-bg/80">
                                <th className="p-3 text-center font-semibold text-brand-text-secondary w-12 text-xs">#</th>
                                <th className="p-3 text-left font-semibold text-brand-text-secondary text-xs">Nama Pengantin</th>
                                <th className="p-3 text-left font-semibold text-brand-text-secondary text-xs">Email</th>
                                <th className="p-3 text-left font-semibold text-brand-text-secondary text-xs">Terdaftar</th>
                                <th className="p-3 text-left font-semibold text-brand-text-secondary text-xs">Status</th>
                                <th className="p-3 text-right font-semibold text-brand-text-secondary text-xs">Total Nilai</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-brand-border/30">
                            {paginatedClients.map((client, index) => {
                                const totalValue = filteredProjects.filter(p => p.clientId === client.id).reduce((sum, p) => sum + p.totalCost, 0);
                                const globalIndex = (currentPage - 1) * itemsPerPage + index + 1;
                                const statusColors: Record<ClientStatus, string> = {
                                    [ClientStatus.ACTIVE]: 'bg-emerald-500/20 text-emerald-600',
                                    [ClientStatus.INACTIVE]: 'bg-gray-500/20 text-gray-600',
                                    [ClientStatus.LEAD]: 'bg-blue-500/20 text-blue-600',
                                    [ClientStatus.LOST]: 'bg-red-500/20 text-red-600',
                                };

                                return (
                                    <tr key={client.id} className="hover:bg-brand-bg/40 transition-colors">
                                        <td className="p-3 text-center text-brand-text-secondary text-xs font-medium">{globalIndex}</td>
                                        <td className="p-3">
                                            <p className="font-semibold text-brand-text-light">{client.name}</p>
                                        </td>
                                        <td className="p-3 text-brand-text-secondary text-xs">{client.email}</td>
                                        <td className="p-3 text-brand-text-secondary text-sm">{new Date(client.since).toLocaleDateString('id-ID')}</td>
                                        <td className="p-3">
                                            <span className={`px-2.5 py-1 text-xs font-semibold rounded-full ${statusColors[client.status] || 'bg-gray-500/20 text-gray-600'}`}>{client.status}</span>
                                        </td>
                                        <td className="p-3 text-right font-bold text-brand-text-primary">{formatCurrency(totalValue)}</td>
                                    </tr>
                                );
                            })}
                            {paginatedClients.length === 0 && (
                                <tr><td colSpan={6} className="p-8 text-center text-brand-text-secondary text-sm">Tidak ada pengantin yang cocok dengan filter.</td></tr>
                            )}
                        </tbody>
                    </table>
                </div>
            )}

            {totalPages > 1 && (
                <div className="flex items-center justify-between mt-4 pt-4 border-t border-brand-border">
                    <div className="text-xs text-brand-text-secondary">
                        Menampilkan {((currentPage - 1) * itemsPerPage) + 1}-{Math.min(currentPage * itemsPerPage, searchedAndSortedClients.length)} dari {searchedAndSortedClients.length} pengantin
                    </div>
                    <div className="flex items-center gap-2">
                        <button
                            onClick={() => onPageChange(prev => Math.max(prev - 1, 1))}
                            disabled={currentPage === 1}
                            className="px-3 py-1.5 text-xs font-medium rounded-lg border border-brand-border bg-brand-bg text-brand-text-secondary hover:bg-brand-input disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                        >
                            ← Sebelumnya
                        </button>
                        <div className="flex items-center gap-1">
                            {Array.from({ length: Math.min(totalPages, 5) }, (_, i) => {
                                let pageNum;
                                if (totalPages <= 5) pageNum = i + 1;
                                else if (currentPage <= 3) pageNum = i + 1;
                                else if (currentPage >= totalPages - 2) pageNum = totalPages - 4 + i;
                                else pageNum = currentPage - 2 + i;
                                return (
                                    <button
                                        key={pageNum}
                                        onClick={() => onPageChange(pageNum)}
                                        className={`w-8 h-8 text-xs font-medium rounded-lg transition-colors ${
                                            currentPage === pageNum
                                                ? 'bg-brand-accent text-white'
                                                : 'bg-brand-bg text-brand-text-secondary hover:bg-brand-input border border-brand-border'
                                        }`}
                                    >
                                        {pageNum}
                                    </button>
                                );
                            })}
                        </div>
                        <button
                            onClick={() => onPageChange(prev => Math.min(prev + 1, totalPages))}
                            disabled={currentPage === totalPages}
                            className="px-3 py-1.5 text-xs font-medium rounded-lg border border-brand-border bg-brand-bg text-brand-text-secondary hover:bg-brand-input disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                        >
                            Selanjutnya →
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
};
