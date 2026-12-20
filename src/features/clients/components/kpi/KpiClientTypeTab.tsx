import React from 'react';
import { Client, Package, PaymentStatus, Project } from '../../../../types';
import { UsersIcon } from '../../../../constants';
import { formatCurrency } from '../../../../utils/formatters';
import { buildClientLedger, extractCityFromAddress } from '../../utils/clientLedger';
import { ClientTableTotals, ClientTransactionTotal, ClientTypeFilter } from './kpiTypes';

interface KpiClientTypeTabProps {
    clientTypeFilter: ClientTypeFilter;
    onSelectClientTypeFilter: (filter: ClientTypeFilter) => void;
    typeReportClients: Client[];
    typeReportDirectClients: Client[];
    typeReportVendorClients: Client[];
    typeReportProjects: Project[];
    typeReportDirectRevenue: number;
    typeReportVendorRevenue: number;
    typeReportRevenue: number;
    typeReportAvgDirectRevenue: number;
    typeReportAvgVendorRevenue: number;
    typeReportAvgRevenuePerClient: number;
    typeReportDirectShare: string;
    typeReportVendorShare: string;
    typeReportDirectRevenueShare: string;
    typeReportVendorRevenueShare: string;
    typeReportClientsInTable: Client[];
    typeReportClientTableTotals: ClientTableTotals;
    filteredProjects: Project[];
    packages: Package[];
    clientTransactionTotals: Map<string, ClientTransactionTotal>;
}

export const KpiClientTypeTab: React.FC<KpiClientTypeTabProps> = ({
    clientTypeFilter,
    onSelectClientTypeFilter,
    typeReportClients,
    typeReportDirectClients,
    typeReportVendorClients,
    typeReportProjects,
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
    typeReportClientTableTotals,
    filteredProjects,
    packages,
    clientTransactionTotals,
}) => {
    return (
        <div className="space-y-4 widget-animate">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 bg-brand-surface rounded-2xl border border-brand-border">
                <div>
                    <h3 className="text-base font-bold text-brand-text-light flex items-center gap-2">
                        <UsersIcon className="w-5 h-5 text-brand-accent" />
                        Rekap & Data: Pengantin Langsung vs Vendor
                    </h3>
                    <p className="text-xs text-brand-text-secondary mt-0.5">
                        Analisis perbandingan pengantin langsung (direct) vs rujukan vendor/WO, nilai transaksi, dan rincian data klien.
                    </p>
                </div>
                <div className="flex items-center gap-2">
                    <button
                        onClick={() => onSelectClientTypeFilter('all')}
                        className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors ${clientTypeFilter === 'all' ? 'bg-brand-accent text-white' : 'bg-brand-bg text-brand-text-secondary border border-brand-border/60'}`}
                    >
                        Semua ({typeReportClients.length})
                    </button>
                    <button
                        onClick={() => onSelectClientTypeFilter('direct')}
                        className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors ${clientTypeFilter === 'direct' ? 'bg-emerald-600 text-white' : 'bg-brand-bg text-brand-text-secondary border border-brand-border/60'}`}
                    >
                        Langsung ({typeReportDirectClients.length})
                    </button>
                    <button
                        onClick={() => onSelectClientTypeFilter('vendor')}
                        className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors ${clientTypeFilter === 'vendor' ? 'bg-sky-600 text-white' : 'bg-brand-bg text-brand-text-secondary border border-brand-border/60'}`}
                    >
                        Vendor ({typeReportVendorClients.length})
                    </button>
                </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                <div className="p-4 bg-emerald-600 text-white rounded-2xl">
                    <div className="flex justify-between items-start">
                        <p className="text-xs font-semibold text-white">Pengantin Langsung</p>
                        <span className="text-[10px] px-2 py-0.5 rounded-full bg-white text-emerald-700 font-bold whitespace-nowrap">{typeReportDirectShare}% Total</span>
                    </div>
                    <p className="text-2xl font-bold text-white mt-2">{typeReportDirectClients.length} <span className="text-xs font-normal text-white/80">pengantin</span></p>
                    <p className="text-xs text-white/85 mt-1">Omzet: <span className="font-semibold text-white">{formatCurrency(typeReportDirectRevenue)}</span> ({typeReportDirectRevenueShare}%)</p>
                    <p className="text-[11px] text-white/80 mt-0.5">Rata-rata: {formatCurrency(typeReportAvgDirectRevenue)} / acara</p>
                </div>

                <div className="p-4 bg-sky-600 text-white rounded-2xl">
                    <div className="flex justify-between items-start">
                        <p className="text-xs font-semibold text-white">Pengantin Vendor / WO</p>
                        <span className="text-[10px] px-2 py-0.5 rounded-full bg-white text-sky-700 font-bold whitespace-nowrap">{typeReportVendorShare}% Total</span>
                    </div>
                    <p className="text-2xl font-bold text-white mt-2">{typeReportVendorClients.length} <span className="text-xs font-normal text-white/80">pengantin</span></p>
                    <p className="text-xs text-white/85 mt-1">Omzet: <span className="font-semibold text-white">{formatCurrency(typeReportVendorRevenue)}</span> ({typeReportVendorRevenueShare}%)</p>
                    <p className="text-[11px] text-white/80 mt-0.5">Rata-rata: {formatCurrency(typeReportAvgVendorRevenue)} / acara</p>
                </div>

                <div className="p-4 bg-brand-surface border border-brand-border rounded-2xl">
                    <p className="text-xs font-semibold text-brand-text-secondary">Total Seluruh Acara</p>
                    <p className="text-2xl font-bold text-brand-accent mt-2">{typeReportProjects.length} <span className="text-xs font-normal text-brand-text-secondary">proyek</span></p>
                    <p className="text-xs text-brand-text-secondary mt-1">Total Omzet: <span className="font-semibold text-brand-text-light">{formatCurrency(typeReportRevenue)}</span></p>
                    <p className="text-[11px] text-brand-text-secondary mt-0.5">Rata-rata: {formatCurrency(typeReportAvgRevenuePerClient)} / klien</p>
                </div>

                <div className="p-4 bg-brand-surface border border-brand-border rounded-2xl">
                    <p className="text-xs font-semibold text-brand-text-secondary">Analisis Akuisisi</p>
                    <p className="text-2xl font-bold text-emerald-600 mt-2">{typeReportDirectClients.length >= typeReportVendorClients.length ? 'Direct Lebih Banyak' : 'Vendor Lebih Banyak'}</p>
                    <p className="text-xs text-brand-text-secondary mt-1">Direct: Margin optimal tanpa potongan mitra</p>
                    <p className="text-[11px] text-brand-text-secondary mt-0.5">Vendor: Volume kerja sama dengan WO</p>
                </div>
            </div>

            <div className="bg-brand-surface rounded-2xl border border-brand-border overflow-hidden">
                <div className="p-4 border-b border-brand-border flex items-center justify-between gap-3">
                    <h4 className="text-sm font-bold text-brand-text-light">
                        Rincian Pengantin ({clientTypeFilter === 'all' ? 'Semua Tipe' : clientTypeFilter === 'direct' ? 'Langsung' : 'Vendor'})
                    </h4>
                    <span className="text-xs text-brand-text-secondary whitespace-nowrap">{typeReportClientsInTable.length} data ditemukan</span>
                </div>
                <div className="overflow-x-auto">
                    <table className="report-table kpi-detail-table w-full min-w-[1552px] table-fixed text-left text-xs">
                        <colgroup>
                            <col className="w-[54px]" />
                            <col className="w-[108px]" />
                            <col className="w-[170px]" />
                            <col className="w-[92px]" />
                            <col className="w-[110px]" />
                            <col className="w-[320px]" />
                            <col className="w-[130px]" />
                            <col className="w-[320px]" />
                            <col className="w-[130px]" />
                            <col className="w-[118px]" />
                        </colgroup>
                        <thead className="sticky top-0 z-10 bg-brand-accent text-white">
                            <tr>
                                <th className="p-3 font-semibold whitespace-nowrap text-center">No</th>
                                <th className="p-3 font-semibold whitespace-nowrap">Tanggal Acara</th>
                                <th className="p-3 font-semibold whitespace-nowrap">Pengantin</th>
                                <th className="p-3 font-semibold whitespace-nowrap">Tipe</th>
                                <th className="p-3 font-semibold whitespace-nowrap">Kota / Daerah</th>
                                <th className="p-3 font-semibold whitespace-nowrap">Paket Acara</th>
                                <th className="p-3 font-semibold whitespace-nowrap text-right">Nilai Total</th>
                                <th className="p-3 font-semibold whitespace-nowrap text-right">Biaya Produksi</th>
                                <th
                                    className="p-3 font-semibold whitespace-nowrap text-right"
                                    title="Nilai Total dikurangi Biaya Produksi dari transaksi pengantin ini"
                                >
                                    Laba Bersih
                                </th>
                                <th className="p-3 font-semibold whitespace-nowrap">Status Bayar</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-brand-border/50">
                            {typeReportClientsInTable.map((c, rowIndex) => {
                                const {
                                    isDirect,
                                    totalVal,
                                    eventDates,
                                    projectCostDetails,
                                    expenseByProject,
                                    expenseTotal,
                                    netProfit,
                                    payStatus,
                                } = buildClientLedger(
                                    c,
                                    filteredProjects,
                                    packages,
                                    clientTransactionTotals.get(c.id) || { income: 0, expense: 0, expenses: [] },
                                );
                                return (
                                    <tr key={c.id} className="odd:bg-brand-surface even:bg-brand-bg/40 hover:bg-brand-accent/10 transition-colors align-top">
                                        <td className="p-3 text-center font-semibold text-brand-text-secondary tabular-nums">{rowIndex + 1}</td>
                                        <td className="p-3 text-brand-text-secondary tabular-nums whitespace-nowrap">
                                            {eventDates.length > 0 ? (
                                                <div className="space-y-1">
                                                    {eventDates.map((date, index) => (
                                                        <p key={`${date}-${index}`}>{new Date(date).toLocaleDateString('id-ID')}</p>
                                                    ))}
                                                </div>
                                            ) : '-'}
                                        </td>
                                        <td className="p-3">
                                            <p className="font-bold text-brand-text-light">{c.name}</p>
                                            <p className="text-[11px] text-brand-text-secondary">{c.phone || c.email || '-'}</p>
                                        </td>
                                        <td className="p-3">
                                            <span className={`inline-block px-2.5 py-0.5 rounded-md font-semibold text-[10px] text-white ${isDirect ? 'bg-emerald-600' : 'bg-sky-600'}`}>
                                                {isDirect ? 'Langsung' : 'Vendor'}
                                            </span>
                                        </td>
                                        <td className="p-3 text-brand-text-secondary whitespace-nowrap">
                                            {extractCityFromAddress(c.address || c.homeAddress || '')}
                                        </td>
                                        <td className="p-3 font-medium text-brand-text-light">
                                            {projectCostDetails.length > 0 ? (
                                                <div className="w-full space-y-3">
                                                    {projectCostDetails.map(project => (
                                                        <div key={project.id}>
                                                            <p className="mb-1 truncate text-[11px] font-bold text-brand-text-light" title={project.name}>{project.name}</p>
                                                            <div className="space-y-0.5">
                                                                {project.items.map((item, index) => (
                                                                    <p key={`${project.id}-item-${index}`} className="flex items-center justify-between gap-3 text-[10px] leading-snug text-brand-text-secondary">
                                                                        <span className="min-w-0 truncate text-left" title={item.label}>{item.label}</span>
                                                                        <span className="shrink-0 font-semibold tabular-nums text-brand-text-light">{formatCurrency(item.amount)}</span>
                                                                    </p>
                                                                ))}
                                                            </div>
                                                            {projectCostDetails.length > 1 && (
                                                                <p className="mt-1 border-t border-brand-border pt-1 text-right text-[10px] font-bold text-brand-accent whitespace-nowrap">
                                                                    Subtotal {formatCurrency(project.total)}
                                                                </p>
                                                            )}
                                                        </div>
                                                    ))}
                                                </div>
                                            ) : '-'}
                                        </td>
                                        <td className="p-3 text-right font-bold text-brand-accent tabular-nums whitespace-nowrap">
                                            {formatCurrency(totalVal)}
                                        </td>
                                        <td className="p-3 font-semibold text-amber-700">
                                            {expenseByProject.length > 0 ? (
                                                <div className="w-full space-y-3">
                                                    {expenseByProject.map(project => (
                                                        <div key={project.id}>
                                                            {expenseByProject.length > 1 && (
                                                                <p className="mb-1 truncate text-[10px] font-bold text-brand-text-light" title={project.name}>
                                                                    {project.name}
                                                                </p>
                                                            )}
                                                            <div className="space-y-0.5">
                                                                {project.items.map((item, index) => (
                                                                    <p key={`${project.id}-expense-${index}`} className="flex items-center justify-between gap-3 text-[10px] leading-snug text-brand-text-secondary">
                                                                        <span className="min-w-0 truncate text-left" title={item.label}>{item.label}</span>
                                                                        <span className="shrink-0 font-semibold tabular-nums text-amber-700">{formatCurrency(item.amount)}</span>
                                                                    </p>
                                                                ))}
                                                            </div>
                                                            <p className="mt-1 border-t border-brand-border pt-1 text-right text-[11px] font-bold text-amber-700 whitespace-nowrap">
                                                                Total {formatCurrency(project.total)}
                                                            </p>
                                                        </div>
                                                    ))}
                                                </div>
                                            ) : (
                                                <span className="block text-right tabular-nums whitespace-nowrap">{formatCurrency(expenseTotal)}</span>
                                            )}
                                        </td>
                                        <td className={`p-3 text-right font-bold tabular-nums whitespace-nowrap ${netProfit >= 0 ? 'text-emerald-700' : 'text-red-700'}`}>
                                            {formatCurrency(netProfit)}
                                        </td>
                                        <td className="p-3">
                                            <span className={`px-2 py-0.5 rounded-full text-[10px] font-semibold whitespace-nowrap ${payStatus === PaymentStatus.LUNAS ? 'bg-emerald-600 text-white' : 'bg-amber-500 text-slate-950'}`}>
                                                {payStatus}
                                            </span>
                                        </td>
                                    </tr>
                                );
                            })}
                            {typeReportClientsInTable.length === 0 && (
                                <tr>
                                    <td colSpan={10} className="p-8 text-center text-brand-text-secondary">
                                        Tidak ada data pengantin untuk filter ini.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                        <tfoot>
                            <tr className="border-t-2 border-brand-accent bg-brand-bg font-bold text-brand-text-primary">
                                <td colSpan={6} className="p-3">TOTAL ({typeReportClientsInTable.length} pengantin)</td>
                                <td className="p-3 text-right tabular-nums whitespace-nowrap">{formatCurrency(typeReportClientTableTotals.projectValue)}</td>
                                <td className="p-3 text-right tabular-nums whitespace-nowrap">{formatCurrency(typeReportClientTableTotals.expense)}</td>
                                <td className={`p-3 text-right tabular-nums whitespace-nowrap ${typeReportClientTableTotals.netProfit >= 0 ? 'text-emerald-700' : 'text-red-700'}`}>
                                    {formatCurrency(typeReportClientTableTotals.netProfit)}
                                </td>
                                <td className="p-3" />
                            </tr>
                        </tfoot>
                    </table>
                </div>
            </div>
        </div>
    );
};
