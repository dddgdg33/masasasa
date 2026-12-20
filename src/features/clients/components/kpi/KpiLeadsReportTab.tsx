import React from 'react';
import { Lead, LeadStatus } from '../../../../types';
import { resolveLeadStatus, TargetIcon } from '../../../../constants';
import { LeadConversionStats } from './kpiTypes';

interface KpiLeadsReportTabProps {
    filteredLeads: Lead[];
    leadConversionStats: LeadConversionStats;
}

export const KpiLeadsReportTab: React.FC<KpiLeadsReportTabProps> = ({
    filteredLeads,
    leadConversionStats,
}) => {
    return (
        <div className="space-y-4 widget-animate">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 bg-brand-surface rounded-2xl border border-brand-border">
                <div>
                    <h3 className="text-base font-bold text-brand-text-light flex items-center gap-2">
                        <TargetIcon className="w-5 h-5 text-brand-accent" />
                        Rekap & Data: Calon Pengantin (Leads) & Konversi
                    </h3>
                    <p className="text-xs text-brand-text-secondary mt-0.5">
                        Funnel akuisisi calon pengantin, rasio konversi per channel promosi, dan status tindak lanjut calon klien.
                    </p>
                </div>
                <div className="flex items-center gap-2">
                    <span className="text-xs font-semibold px-3 py-1.5 bg-brand-bg rounded-lg border border-brand-border/60 text-brand-text-secondary">
                        {filteredLeads.length} Total Calon Pengantin
                    </span>
                </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="p-4 bg-blue-600 text-white rounded-2xl text-center">
                    <p className="text-xs font-semibold text-white">Sedang Diskusi</p>
                    <p className="text-2xl font-bold text-white mt-1 tabular-nums">{leadConversionStats.discussion}</p>
                    <p className="text-[10px] text-white/85 mt-1">Konsultasi paket & tanggal</p>
                </div>
                <div className="p-4 bg-violet-600 text-white rounded-2xl text-center">
                    <p className="text-xs font-semibold text-white">Menunggu Follow Up</p>
                    <p className="text-2xl font-bold text-white mt-1 tabular-nums">{leadConversionStats.followUp}</p>
                    <p className="text-[10px] text-white/85 mt-1">Menunggu respon calon</p>
                </div>
                <div className="p-4 bg-emerald-600 text-white rounded-2xl text-center">
                    <p className="text-xs font-semibold text-white">Berhasil Dikonversi</p>
                    <p className="text-2xl font-bold text-white mt-1 tabular-nums">{leadConversionStats.converted}</p>
                    <p className="text-[10px] text-white/85 mt-1">Closing jadi pengantin ({leadConversionStats.rate}%)</p>
                </div>
                <div className="p-4 bg-red-600 text-white rounded-2xl text-center">
                    <p className="text-xs font-semibold text-white">Ditolak / Batal</p>
                    <p className="text-2xl font-bold text-white mt-1 tabular-nums">{leadConversionStats.rejected}</p>
                    <p className="text-[10px] text-white/85 mt-1">Tidak cocok budget / jadwal</p>
                </div>
            </div>

            <div className="bg-brand-surface rounded-2xl border border-brand-border overflow-hidden">
                <div className="p-4 border-b border-brand-border flex items-center justify-between gap-3">
                    <h4 className="text-sm font-bold text-brand-text-light">
                        Efektivitas Channel Promosi Calon Pengantin
                    </h4>
                    <span className="text-xs text-brand-text-secondary whitespace-nowrap">{leadConversionStats.channels.length} channel terdata</span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 p-4">
                    {leadConversionStats.channels.map(ch => (
                        <div key={ch.channel} className="p-3 bg-brand-bg rounded-xl border border-brand-border/40 flex items-center justify-between">
                            <div>
                                <p className="font-bold text-xs text-brand-text-light">{ch.channel}</p>
                                <p className="text-[11px] text-brand-text-secondary mt-0.5">{ch.converted} dari {ch.total} calon berhasil closing</p>
                            </div>
                            <span className="px-2.5 py-1 text-xs font-bold rounded-lg bg-emerald-600 text-white tabular-nums">
                                {ch.rate}% Konversi
                            </span>
                        </div>
                    ))}
                    {leadConversionStats.channels.length === 0 && (
                        <p className="text-center text-xs text-brand-text-secondary col-span-3 py-4">Belum ada channel promosi yang tercatat.</p>
                    )}
                </div>
            </div>

            <div className="bg-brand-surface rounded-2xl border border-brand-border overflow-hidden">
                <div className="p-4 border-b border-brand-border flex items-center justify-between gap-3">
                    <h4 className="text-sm font-bold text-brand-text-light">
                        Daftar Calon Pengantin (Leads)
                    </h4>
                    <span className="text-xs text-brand-text-secondary whitespace-nowrap">{filteredLeads.length} calon terdata</span>
                </div>
                <div className="overflow-x-auto">
                    <table className="report-table w-full min-w-[1000px] text-left text-xs">
                        <thead className="sticky top-0 z-10 bg-brand-accent text-white">
                            <tr>
                                <th className="p-3 font-semibold whitespace-nowrap">Nama Calon</th>
                                <th className="p-3 font-semibold whitespace-nowrap">Status</th>
                                <th className="p-3 font-semibold whitespace-nowrap">Channel</th>
                                <th className="p-3 font-semibold whitespace-nowrap">Lokasi / Kota</th>
                                <th className="p-3 font-semibold whitespace-nowrap">WhatsApp</th>
                                <th className="p-3 font-semibold whitespace-nowrap">Rencana Acara</th>
                                <th className="p-3 font-semibold whitespace-nowrap">Tanggal Masuk</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-brand-border/50">
                            {filteredLeads.map(l => (
                                <tr key={l.id} className="odd:bg-brand-surface even:bg-brand-bg/40 hover:bg-brand-accent/10 transition-colors align-top">
                                    <td className="p-3 font-bold text-brand-text-light">{l.name}</td>
                                    <td className="p-3">
                                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-semibold whitespace-nowrap text-white ${resolveLeadStatus(l) === LeadStatus.CONVERTED ? 'bg-emerald-600' : resolveLeadStatus(l) === LeadStatus.DISCUSSION ? 'bg-blue-600' : resolveLeadStatus(l) === LeadStatus.FOLLOW_UP ? 'bg-violet-600' : 'bg-red-600'}`}>
                                            {resolveLeadStatus(l)}
                                        </span>
                                    </td>
                                    <td className="p-3 text-brand-text-secondary">{l.contactChannel}</td>
                                    <td className="p-3 text-brand-text-secondary">{l.location || l.address || '-'}</td>
                                    <td className="p-3 text-brand-text-light font-mono text-[11px] whitespace-nowrap">{l.whatsapp || '-'}</td>
                                    <td className="p-3 text-brand-text-secondary tabular-nums whitespace-nowrap">{l.eventDate ? new Date(l.eventDate).toLocaleDateString('id-ID') : '-'}</td>
                                    <td className="p-3 text-brand-text-secondary tabular-nums whitespace-nowrap">{l.date ? new Date(l.date).toLocaleDateString('id-ID') : '-'}</td>
                                </tr>
                            ))}
                            {filteredLeads.length === 0 && (
                                <tr>
                                    <td colSpan={7} className="p-8 text-center text-brand-text-secondary">
                                        Tidak ada data calon pengantin untuk periode ini.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                        <tfoot>
                            <tr className="border-t-2 border-brand-accent bg-brand-bg font-bold text-brand-text-primary">
                                <td className="p-3">TOTAL</td>
                                <td className="p-3 text-center tabular-nums whitespace-nowrap">{filteredLeads.length} calon</td>
                                <td colSpan={5} className="p-3" />
                            </tr>
                        </tfoot>
                    </table>
                </div>
            </div>
        </div>
    );
};
