import React from 'react';
import { Client, Lead, Project } from '../../../../types';
import { MapPinIcon } from '../../../../constants';
import { formatCurrency } from '../../../../utils/formatters';
import { extractCityFromAddress } from '../../utils/clientLedger';
import { CityStatItem, CityTableTotals } from './kpiTypes';

interface KpiCityReportTabProps {
    cityFilter: string;
    onSelectCityFilter: (city: string) => void;
    cityStats: CityStatItem[];
    cityTableTotals: CityTableTotals;
    cityReportClients: Client[];
    citySearchedClients: Client[];
    filteredLeads: Lead[];
    filteredProjects: Project[];
}

export const KpiCityReportTab: React.FC<KpiCityReportTabProps> = ({
    cityFilter,
    onSelectCityFilter,
    cityStats,
    cityTableTotals,
    cityReportClients,
    citySearchedClients,
    filteredLeads,
    filteredProjects,
}) => {
    const filteredLeadsInCity = filteredLeads.filter(
        l => cityFilter === 'all' || extractCityFromAddress(l.location || l.address || '') === cityFilter,
    );

    return (
        <div className="space-y-4 widget-animate">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 bg-brand-surface rounded-2xl border border-brand-border">
                <div>
                    <h3 className="text-base font-bold text-brand-text-light flex items-center gap-2">
                        <MapPinIcon className="w-5 h-5 text-brand-accent" />
                        Rekap & Data: Sebaran Daerah & Kota Pengantin
                    </h3>
                    <p className="text-xs text-brand-text-secondary mt-0.5">
                        Menampilkan perbandingan jumlah pengantin & calon pengantin (leads) di setiap kota, total omzet, dan rincian klien per kota.
                    </p>
                </div>
                <div className="flex items-center gap-2">
                    <span className="text-xs font-semibold px-3 py-1.5 bg-brand-bg rounded-lg border border-brand-border/60 text-brand-text-secondary">
                        {cityStats.length} Kota Terdata
                    </span>
                </div>
            </div>

            {/* Quick City Filter Pills */}
            <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-4 gap-2">
                <button
                    onClick={() => onSelectCityFilter('all')}
                    className={`flex min-h-[68px] flex-col items-start justify-center gap-1 rounded-xl border px-3 py-2 text-left transition-colors ${cityFilter === 'all' ? 'border-brand-accent bg-brand-accent text-white shadow-sm' : 'border-brand-border bg-brand-surface text-brand-text-primary hover:border-brand-accent'}`}
                >
                    <span className="font-semibold">Semua Kota</span>
                    <span className={`text-[11px] ${cityFilter === 'all' ? 'text-white/85' : 'text-brand-text-secondary'}`}>
                        {cityReportClients.length} pengantin · {filteredLeads.length} calon
                    </span>
                </button>
                {cityStats.map(c => (
                    <button
                        key={c.name}
                        onClick={() => onSelectCityFilter(c.name)}
                        className={`flex min-h-[68px] min-w-0 flex-col items-start justify-center gap-1 rounded-xl border px-3 py-2 text-left transition-colors ${cityFilter === c.name ? 'border-brand-accent bg-brand-accent text-white shadow-sm' : 'border-brand-border bg-brand-surface text-brand-text-primary hover:border-brand-accent'}`}
                    >
                        <span className="flex min-w-0 items-center gap-1.5 font-semibold">
                            <MapPinIcon className="h-3.5 w-3.5 shrink-0" />
                            <span className="truncate">{c.name}</span>
                        </span>
                        <span className={`text-[11px] ${cityFilter === c.name ? 'text-white/85' : 'text-brand-text-secondary'}`}>
                            {c.clientCount} pengantin · {c.leadCount} calon
                        </span>
                    </button>
                ))}
            </div>

            {/* City Table */}
            <div className="bg-brand-surface rounded-2xl border border-brand-border overflow-hidden">
                <div className="p-4 border-b border-brand-border flex items-center justify-between gap-3">
                    <h4 className="text-sm font-bold text-brand-text-light">
                        Peringkat Kota / Daerah Pengantin & Calon Pengantin
                    </h4>
                    <span className="text-xs text-brand-text-secondary whitespace-nowrap">{cityStats.length} kota terdata</span>
                </div>
                <div className="overflow-x-auto">
                    <table className="report-table w-full min-w-[900px] text-left text-xs">
                        <thead className="sticky top-0 z-10 bg-brand-accent text-white">
                            <tr>
                                <th className="p-3 text-center w-12 whitespace-nowrap">#</th>
                                <th className="p-3 font-semibold whitespace-nowrap">Nama Daerah / Kota</th>
                                <th className="p-3 font-semibold whitespace-nowrap text-center">Pengantin (Client)</th>
                                <th className="p-3 font-semibold whitespace-nowrap text-center">Calon Pengantin (Leads)</th>
                                <th className="p-3 font-semibold whitespace-nowrap text-center">Total Acara</th>
                                <th className="p-3 font-semibold whitespace-nowrap text-right">Total Nilai Acara</th>
                                <th className="p-3 font-semibold whitespace-nowrap text-right">Share %</th>
                                <th className="p-3 font-semibold whitespace-nowrap text-center">Filter Kota</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-brand-border/50">
                            {cityStats.map((city, idx) => (
                                <tr key={city.name} className={`odd:bg-brand-surface even:bg-brand-bg/40 hover:bg-brand-accent/10 transition-colors align-top ${cityFilter === city.name ? 'outline outline-1 -outline-offset-1 outline-brand-accent' : ''}`}>
                                    <td className="p-3 text-center font-bold text-brand-text-secondary">{idx + 1}</td>
                                    <td className="p-3 font-bold text-brand-text-light">
                                        <span className="flex items-center gap-2">
                                            <MapPinIcon className="w-3.5 h-3.5 shrink-0 text-brand-accent" />
                                            {city.name}
                                        </span>
                                    </td>
                                    <td className="p-3 text-center font-bold text-emerald-600 tabular-nums">
                                        {city.clientCount}
                                    </td>
                                    <td className="p-3 text-center font-bold text-blue-600 tabular-nums">
                                        {city.leadCount}
                                    </td>
                                    <td className="p-3 text-center text-brand-text-secondary tabular-nums">
                                        {city.projectCount}
                                    </td>
                                    <td className="p-3 text-right font-bold text-brand-accent tabular-nums">
                                        {formatCurrency(city.totalRevenue)}
                                    </td>
                                    <td className="p-3 text-right text-brand-text-secondary tabular-nums">
                                        {city.percentage.toFixed(1)}%
                                    </td>
                                    <td className="p-3 text-center">
                                        <button
                                            onClick={() => onSelectCityFilter(cityFilter === city.name ? 'all' : city.name)}
                                            className={`px-2.5 py-1 text-[11px] font-semibold rounded-lg transition-colors ${cityFilter === city.name ? 'bg-brand-accent text-white' : 'border border-brand-border bg-brand-surface text-brand-text-primary hover:border-brand-accent'}`}
                                        >
                                            {cityFilter === city.name ? 'Aktif' : 'Pilih'}
                                        </button>
                                    </td>
                                </tr>
                            ))}
                            {cityStats.length === 0 && (
                                <tr>
                                    <td colSpan={8} className="p-8 text-center text-brand-text-secondary">
                                        Belum ada data daerah/kota pengantin.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                        <tfoot>
                            <tr className="border-t-2 border-brand-accent bg-brand-bg font-bold text-brand-text-primary">
                                <td colSpan={2} className="p-3">TOTAL</td>
                                <td className="p-3 text-center tabular-nums whitespace-nowrap">{cityTableTotals.clients}</td>
                                <td className="p-3 text-center tabular-nums whitespace-nowrap">{cityTableTotals.leads}</td>
                                <td className="p-3 text-center tabular-nums whitespace-nowrap">{cityTableTotals.projects}</td>
                                <td className="p-3 text-right tabular-nums whitespace-nowrap">{formatCurrency(cityTableTotals.revenue)}</td>
                                <td className="p-3 text-right tabular-nums whitespace-nowrap">{cityTableTotals.clients > 0 ? '100.0%' : '-'}</td>
                                <td className="p-3" />
                            </tr>
                        </tfoot>
                    </table>
                </div>
            </div>

            {/* Split cards: Pengantin vs Calon Pengantin in Selected City */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                <div className="bg-brand-surface rounded-2xl border border-brand-border p-4">
                    <h4 className="text-sm font-bold text-brand-text-light mb-3 flex items-center justify-between">
                        <span>Pengantin di {cityFilter === 'all' ? 'Semua Kota' : `Kota "${cityFilter}"`}</span>
                        <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-emerald-600 text-white">
                            {citySearchedClients.length} pengantin
                        </span>
                    </h4>
                    <div className="space-y-2 max-h-[360px] overflow-y-auto pr-1">
                        {citySearchedClients.map(c => {
                            const cProjects = filteredProjects.filter(p => p.clientId === c.id);
                            const totalVal = cProjects.reduce((sum, p) => sum + p.totalCost, 0);
                            return (
                                <div key={c.id} className="p-3 bg-brand-bg rounded-xl border border-brand-border/40 flex items-center justify-between">
                                    <div>
                                        <p className="font-semibold text-xs text-brand-text-light">{c.name}</p>
                                        <p className="text-[11px] text-brand-text-secondary">{c.address || c.homeAddress || 'Alamat belum diisi'}</p>
                                    </div>
                                    <div className="text-right">
                                        <p className="text-xs font-bold text-brand-accent">{formatCurrency(totalVal)}</p>
                                        <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-emerald-600 text-white">
                                            {c.clientType || 'Langsung'}
                                        </span>
                                    </div>
                                </div>
                            );
                        })}
                        {citySearchedClients.length === 0 && (
                            <p className="text-center text-xs text-brand-text-secondary py-8">Tidak ada pengantin di kota ini.</p>
                        )}
                    </div>
                </div>

                <div className="bg-brand-surface rounded-2xl border border-brand-border p-4">
                    <h4 className="text-sm font-bold text-brand-text-light mb-3 flex items-center justify-between">
                        <span>Calon Pengantin (Leads) di {cityFilter === 'all' ? 'Semua Kota' : `Kota "${cityFilter}"`}</span>
                        <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-blue-600 text-white">
                            {filteredLeadsInCity.length} calon
                        </span>
                    </h4>
                    <div className="space-y-2 max-h-[360px] overflow-y-auto pr-1">
                        {filteredLeadsInCity.map(l => (
                            <div key={l.id} className="p-3 bg-brand-bg rounded-xl border border-brand-border/40 flex items-center justify-between">
                                <div>
                                    <p className="font-semibold text-xs text-brand-text-light">{l.name}</p>
                                    <p className="text-[11px] text-brand-text-secondary">{l.location || l.address || '-'} · Dari {l.contactChannel}</p>
                                </div>
                                <div className="text-right">
                                    <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-blue-600 text-white">
                                        {l.status}
                                    </span>
                                    <p className="text-[10px] text-brand-text-secondary mt-1">{l.whatsapp || '-'}</p>
                                </div>
                            </div>
                        ))}
                        {filteredLeadsInCity.length === 0 && (
                            <p className="text-center text-xs text-brand-text-secondary py-8">Tidak ada calon pengantin di kota ini.</p>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};
