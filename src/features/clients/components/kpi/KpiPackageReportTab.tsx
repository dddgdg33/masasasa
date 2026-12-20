import React from 'react';
import { Project } from '../../../../types';
import { PackageIcon } from '../../../../constants';
import { formatCurrency } from '../../../../utils/formatters';
import { PackageStatItem, PackageTableTotals } from './kpiTypes';

interface KpiPackageReportTabProps {
    packageStats: PackageStatItem[];
    topPackage: PackageStatItem;
    totalRevenue: number;
    filteredProjects: Project[];
    packageTableTotals: PackageTableTotals;
}

export const KpiPackageReportTab: React.FC<KpiPackageReportTabProps> = ({
    packageStats,
    topPackage,
    totalRevenue,
    filteredProjects,
    packageTableTotals,
}) => {
    return (
        <div className="space-y-4 widget-animate">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 bg-brand-surface rounded-2xl border border-brand-border">
                <div>
                    <h3 className="text-base font-bold text-brand-text-light flex items-center gap-2">
                        <PackageIcon className="w-5 h-5 text-brand-accent" />
                        Rekap & Data: Pilihan Paket Layanan & Pricelist
                    </h3>
                    <p className="text-xs text-brand-text-secondary mt-0.5">
                        Analisis penjualan tiap paket wedding, perbandingan harga pricelist resmi dengan omzet riil, dan kontribusi omzet.
                    </p>
                </div>
                <div className="flex items-center gap-2">
                    <span className="text-xs font-semibold px-3 py-1.5 bg-brand-bg rounded-lg border border-brand-border/60 text-brand-text-secondary">
                        {packageStats.length} Paket Terdata
                    </span>
                </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                <div className="p-4 bg-brand-surface border border-brand-border rounded-2xl">
                    <p className="text-xs font-semibold text-brand-text-secondary">Paket Terlaris</p>
                    <p className="text-lg font-bold text-brand-text-light mt-1 truncate">{topPackage.name}</p>
                    <p className="text-xs text-emerald-600 font-semibold mt-1">{topPackage.orderCount}x pesanan</p>
                    <p className="text-[11px] text-brand-text-secondary mt-0.5">Omzet: {formatCurrency(topPackage.totalOmzet)}</p>
                </div>
                <div className="p-4 bg-brand-surface border border-brand-border rounded-2xl">
                    <p className="text-xs font-semibold text-brand-text-secondary">Total Omzet Paket</p>
                    <p className="text-lg font-bold text-brand-accent mt-1">{formatCurrency(totalRevenue)}</p>
                    <p className="text-xs text-brand-text-secondary mt-1">Dari {filteredProjects.length} total pesanan pengantin</p>
                </div>
                <div className="p-4 bg-brand-surface border border-brand-border rounded-2xl">
                    <p className="text-xs font-semibold text-brand-text-secondary">Pricelist Tertinggi</p>
                    <p className="text-lg font-bold text-brand-text-light mt-1">
                        {formatCurrency(Math.max(...packageStats.map(p => p.pricelistPrice), 0))}
                    </p>
                    <p className="text-xs text-brand-text-secondary mt-1">Katalog paket premium</p>
                </div>
                <div className="p-4 bg-brand-surface border border-brand-border rounded-2xl">
                    <p className="text-xs font-semibold text-brand-text-secondary">Rata-rata Nilai / Paket</p>
                    <p className="text-lg font-bold text-brand-text-light mt-1">
                        {formatCurrency(filteredProjects.length > 0 ? Math.round(totalRevenue / filteredProjects.length) : 0)}
                    </p>
                    <p className="text-xs text-brand-text-secondary mt-1">Realisasi per transaksi</p>
                </div>
            </div>

            <div className="bg-brand-surface rounded-2xl border border-brand-border overflow-hidden">
                <div className="p-4 border-b border-brand-border flex items-center justify-between gap-3">
                    <h4 className="text-sm font-bold text-brand-text-light">
                        Tabel Komparasi Paket & Pricelist
                    </h4>
                    <span className="text-xs text-brand-text-secondary whitespace-nowrap">{packageStats.length} paket terdata</span>
                </div>
                <div className="overflow-x-auto">
                    <table className="report-table w-full min-w-[900px] text-left text-xs">
                        <thead className="sticky top-0 z-10 bg-brand-accent text-white">
                            <tr>
                                <th className="p-3 text-center w-12 whitespace-nowrap">#</th>
                                <th className="p-3 font-semibold whitespace-nowrap">Nama Paket</th>
                                <th className="p-3 font-semibold whitespace-nowrap">Kategori</th>
                                <th className="p-3 font-semibold whitespace-nowrap">Region</th>
                                <th className="p-3 font-semibold whitespace-nowrap text-right">Pricelist Standar</th>
                                <th className="p-3 font-semibold whitespace-nowrap text-center">Pesanan</th>
                                <th className="p-3 font-semibold whitespace-nowrap text-right">Total Omzet</th>
                                <th className="p-3 font-semibold whitespace-nowrap text-right">Kontribusi Omzet</th>
                                <th className="p-3 font-semibold whitespace-nowrap text-right">Rata-rata Realisasi</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-brand-border/50">
                            {packageStats.map((pkg, idx) => (
                                <tr key={pkg.name} className="odd:bg-brand-surface even:bg-brand-bg/40 hover:bg-brand-accent/10 transition-colors align-top">
                                    <td className="p-3 text-center font-bold text-brand-text-secondary">{idx + 1}</td>
                                    <td className="p-3 font-bold text-brand-text-light">
                                        <span className="flex items-center gap-2">
                                            <PackageIcon className="w-3.5 h-3.5 shrink-0 text-brand-accent" />
                                            {pkg.name}
                                        </span>
                                    </td>
                                    <td className="p-3 text-brand-text-secondary">{pkg.category}</td>
                                    <td className="p-3 text-brand-text-secondary whitespace-nowrap">{pkg.region}</td>
                                    <td className="p-3 text-right text-brand-text-secondary tabular-nums whitespace-nowrap">{formatCurrency(pkg.pricelistPrice)}</td>
                                    <td className="p-3 text-center font-bold text-brand-text-primary tabular-nums whitespace-nowrap">{pkg.orderCount}x</td>
                                    <td className="p-3 text-right font-bold text-brand-accent tabular-nums whitespace-nowrap">{formatCurrency(pkg.totalOmzet)}</td>
                                    <td className="p-3 text-right text-brand-text-secondary tabular-nums whitespace-nowrap">{pkg.revenueContribution.toFixed(1)}%</td>
                                    <td className="p-3 text-right text-emerald-600 font-semibold tabular-nums whitespace-nowrap">{formatCurrency(pkg.avgRealizedPrice)}</td>
                                </tr>
                            ))}
                            {packageStats.length === 0 && (
                                <tr>
                                    <td colSpan={9} className="p-8 text-center text-brand-text-secondary">
                                        Belum ada data paket dan pricelist.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                        <tfoot>
                            <tr className="border-t-2 border-brand-accent bg-brand-bg font-bold text-brand-text-primary">
                                <td colSpan={4} className="p-3">TOTAL</td>
                                <td className="p-3 text-right tabular-nums whitespace-nowrap">{formatCurrency(packageTableTotals.pricelist)}</td>
                                <td className="p-3 text-center tabular-nums whitespace-nowrap">{packageTableTotals.orders}x</td>
                                <td className="p-3 text-right tabular-nums whitespace-nowrap">{formatCurrency(packageTableTotals.revenue)}</td>
                                <td className="p-3 text-right tabular-nums whitespace-nowrap">{totalRevenue > 0 ? `${((packageTableTotals.revenue / totalRevenue) * 100).toFixed(1)}%` : '-'}</td>
                                <td className="p-3 text-right tabular-nums whitespace-nowrap">{packageTableTotals.orders > 0 ? formatCurrency(packageTableTotals.revenue / packageTableTotals.orders) : '-'}</td>
                            </tr>
                        </tfoot>
                    </table>
                </div>
            </div>
        </div>
    );
};
