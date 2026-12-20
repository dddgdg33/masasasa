import React from 'react';
import {
    Client,
    ClientFeedback,
    ClientStatus,
    ClientType,
    Project,
    SatisfactionLevel,
} from '../../../../types';
import { Share2Icon, StarIcon } from '../../../../constants';
import { formatCurrency } from '../../../../utils/formatters';
import Modal from '../../../../shared/ui/Modal';
import { extractCityFromAddress } from '../../utils/clientLedger';
import { StarRatingDisplay } from './KpiSharedBadges';
import {
    CityStatItem,
    CityTableTotals,
    ClientKpiStatModalKey,
    LeadConversionStats,
    ManualFeedbackFormState,
    PackageStatItem,
    PackageTableTotals,
} from './kpiTypes';

const STAT_MODAL_TITLES: Record<ClientKpiStatModalKey, string> = {
    total: 'Daftar Semua Pengantin',
    active: 'Daftar Pengantin Aktif',
    'direct-vendor': 'Rekap Pengantin Langsung vs Vendor',
    'top-cities': 'Rekap Pengantin Berdasarkan Daerah & Kota',
    'top-packages': 'Rekap Pilihan Paket Layanan & Pricelist',
    'lead-conversion': 'Rekap Leads & Konversi Menjadi Pengantin',
    'very-satisfied': 'Masukan: Sangat Puas',
    satisfied: 'Masukan: Puas',
    neutral: 'Masukan: Biasa Saja',
    unsatisfied: 'Masukan: Tidak Puas',
};

interface KpiModalsProps {
    isFeedbackModalOpen: boolean;
    onCloseFeedbackModal: () => void;
    manualFeedbackForm: ManualFeedbackFormState;
    onManualFeedbackChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => void;
    onRatingChange: (rating: number) => void;
    onManualFeedbackSubmit: (e: React.FormEvent) => void;

    isShareModalOpen: boolean;
    onCloseShareModal: () => void;
    feedbackFormUrl: string;
    onCopyFeedbackUrl: () => void;

    activeStatModal: ClientKpiStatModalKey | null;
    onCloseStatModal: () => void;
    filteredClients: Client[];
    activeClientsList: Client[];
    filteredProjects: Project[];
    directClients: Client[];
    vendorClients: Client[];
    directRevenue: number;
    vendorRevenue: number;
    avgDirectRevenue: number;
    avgVendorRevenue: number;
    directShare: string;
    vendorShare: string;
    cityStats: CityStatItem[];
    cityTableTotals: CityTableTotals;
    packageStats: PackageStatItem[];
    packageTableTotals: PackageTableTotals;
    totalRevenue: number;
    leadConversionStats: LeadConversionStats;
    feedbackBySatisfaction: Record<SatisfactionLevel, ClientFeedback[]>;
}

export const KpiModals: React.FC<KpiModalsProps> = ({
    isFeedbackModalOpen,
    onCloseFeedbackModal,
    manualFeedbackForm,
    onManualFeedbackChange,
    onRatingChange,
    onManualFeedbackSubmit,
    isShareModalOpen,
    onCloseShareModal,
    feedbackFormUrl,
    onCopyFeedbackUrl,
    activeStatModal,
    onCloseStatModal,
    filteredClients,
    activeClientsList,
    filteredProjects,
    directClients,
    vendorClients,
    directRevenue,
    vendorRevenue,
    avgDirectRevenue,
    avgVendorRevenue,
    directShare,
    vendorShare,
    cityStats,
    cityTableTotals,
    packageStats,
    packageTableTotals,
    totalRevenue,
    leadConversionStats,
    feedbackBySatisfaction,
}) => {
    let modalContent: React.ReactNode = null;
    if (activeStatModal) {
        if (activeStatModal === 'total' || activeStatModal === 'active') {
            const list = activeStatModal === 'total' ? filteredClients : activeClientsList;
            modalContent = (
                <div className="space-y-2">
                    {list.length > 0 ? (
                        list.map(client => {
                            const totalVal = filteredProjects.filter(p => p.clientId === client.id).reduce((sum, p) => sum + p.totalCost, 0);
                            const isDirect = !client.clientType || (client.clientType as string) === ClientType.DIRECT;
                            return (
                                <div key={client.id} className="p-3 bg-brand-bg rounded-xl flex justify-between items-center border border-brand-border/50 hover:border-brand-border transition-colors">
                                    <div>
                                        <div className="flex items-center gap-2">
                                            <p className="font-semibold text-brand-text-light">{client.name}</p>
                                            <span className={`px-2 py-0.5 text-[10px] font-semibold rounded-md text-white ${isDirect ? 'bg-emerald-600' : 'bg-sky-600'}`}>
                                                {isDirect ? 'Langsung' : 'Vendor'}
                                            </span>
                                        </div>
                                        <p className="text-xs text-brand-text-secondary mt-0.5">{client.email} · {extractCityFromAddress(client.address || '')}</p>
                                    </div>
                                    <div className="text-right">
                                        <p className="text-xs font-bold text-brand-accent tabular-nums">{formatCurrency(totalVal)}</p>
                                        <span className={`px-2 py-0.5 text-[10px] font-semibold rounded-full text-white ${client.status === ClientStatus.ACTIVE ? 'bg-emerald-600' : 'bg-gray-600'}`}>{client.status}</span>
                                    </div>
                                </div>
                            );
                        })
                    ) : (
                        <p className="text-center text-brand-text-secondary py-10">Tidak ada pengantin dalam periode ini.</p>
                    )}
                </div>
            );
        } else if (activeStatModal === 'direct-vendor') {
            modalContent = (
                <div className="space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div className="p-4 bg-emerald-600 text-white rounded-xl">
                            <div className="flex items-center justify-between">
                                <span className="text-xs font-semibold text-white">Pengantin Langsung (Direct)</span>
                                <span className="text-xs font-bold text-white tabular-nums">{directShare}%</span>
                            </div>
                            <p className="text-2xl font-black text-white mt-1 tabular-nums">{directClients.length} <span className="text-xs font-normal text-white/85">klien</span></p>
                            <p className="text-xs text-white/85 mt-1">Total Omzet: <span className="font-semibold text-white tabular-nums">{formatCurrency(directRevenue)}</span></p>
                            <p className="text-xs text-white/85">Rata-rata: <span className="font-semibold text-white tabular-nums">{formatCurrency(avgDirectRevenue)}</span></p>
                        </div>
                        <div className="p-4 bg-sky-600 text-white rounded-xl">
                            <div className="flex items-center justify-between">
                                <span className="text-xs font-semibold text-white">Pengantin Vendor (Partner)</span>
                                <span className="text-xs font-bold text-white tabular-nums">{vendorShare}%</span>
                            </div>
                            <p className="text-2xl font-black text-white mt-1 tabular-nums">{vendorClients.length} <span className="text-xs font-normal text-white/85">klien</span></p>
                            <p className="text-xs text-white/85 mt-1">Total Omzet: <span className="font-semibold text-white tabular-nums">{formatCurrency(vendorRevenue)}</span></p>
                            <p className="text-xs text-white/85">Rata-rata: <span className="font-semibold text-white tabular-nums">{formatCurrency(avgVendorRevenue)}</span></p>
                        </div>
                    </div>
                    <div className="space-y-2 mt-4">
                        <h5 className="text-xs font-bold text-brand-text-light uppercase tracking-wider">Daftar Pengantin Langsung vs Vendor</h5>
                        <div className="max-h-[350px] overflow-y-auto space-y-2 pr-1">
                            {filteredClients.map(client => {
                                const isDirect = !client.clientType || (client.clientType as string) === ClientType.DIRECT;
                                const totalVal = filteredProjects.filter(p => p.clientId === client.id).reduce((sum, p) => sum + p.totalCost, 0);
                                return (
                                    <div key={client.id} className="p-3 bg-brand-bg rounded-xl flex items-center justify-between border border-brand-border/40">
                                        <div className="min-w-0 flex-1 pr-3">
                                            <div className="flex items-center gap-2">
                                                <p className="font-semibold text-sm text-brand-text-light truncate">{client.name}</p>
                                                <span className={`px-2 py-0.5 text-[10px] font-semibold rounded-md text-white ${isDirect ? 'bg-emerald-600' : 'bg-sky-600'}`}>
                                                    {isDirect ? 'Langsung' : 'Vendor'}
                                                </span>
                                            </div>
                                            <p className="text-xs text-brand-text-secondary truncate mt-0.5">{client.email} · {extractCityFromAddress(client.address || '')}</p>
                                        </div>
                                        <div className="text-right shrink-0">
                                            <p className="font-bold text-sm text-brand-accent tabular-nums">{formatCurrency(totalVal)}</p>
                                            <p className="text-[10px] text-brand-text-secondary">{new Date(client.since).toLocaleDateString('id-ID')}</p>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                </div>
            );
        } else if (activeStatModal === 'top-cities') {
            modalContent = (
                <div className="space-y-3">
                    <p className="text-xs text-brand-text-secondary">Peringkat kota/daerah berdasarkan jumlah pengantin dan kontribusi omzet acara.</p>
                    <div className="overflow-x-auto rounded-xl border border-brand-border/50">
                        <table className="w-full text-sm">
                            <thead className="bg-brand-bg/80 text-xs text-brand-text-secondary">
                                <tr>
                                    <th className="p-3 text-center w-10">#</th>
                                    <th className="p-3 text-left">Nama Daerah / Kota</th>
                                    <th className="p-3 text-center">Jumlah Pengantin</th>
                                    <th className="p-3 text-center">Total Proyek</th>
                                    <th className="p-3 text-right">Total Nilai Acara</th>
                                    <th className="p-3 text-right">Share %</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-brand-border/30 text-xs">
                                {cityStats.map((city, idx) => (
                                    <tr key={city.name} className="hover:bg-brand-bg/40">
                                        <td className="p-3 text-center font-bold text-brand-text-secondary">{idx + 1}</td>
                                        <td className="p-3 font-semibold whitespace-nowrap text-brand-text-light">{city.name}</td>
                                        <td className="p-3 text-center font-bold text-brand-text-primary tabular-nums">{city.clientCount}</td>
                                        <td className="p-3 text-center text-brand-text-secondary tabular-nums">{city.projectCount}</td>
                                        <td className="p-3 text-right font-bold text-brand-accent tabular-nums">{formatCurrency(city.totalRevenue)}</td>
                                        <td className="p-3 text-right text-brand-text-secondary tabular-nums">{city.percentage.toFixed(1)}%</td>
                                    </tr>
                                ))}
                                <tr className="border-t-2 border-brand-accent bg-brand-bg font-bold text-brand-text-primary">
                                    <td colSpan={2} className="p-3">TOTAL</td>
                                    <td className="p-3 text-center tabular-nums whitespace-nowrap">{cityTableTotals.clients}</td>
                                    <td className="p-3 text-center tabular-nums whitespace-nowrap">{cityTableTotals.projects}</td>
                                    <td className="p-3 text-right tabular-nums whitespace-nowrap">{formatCurrency(cityTableTotals.revenue)}</td>
                                    <td className="p-3 text-right tabular-nums whitespace-nowrap">{cityTableTotals.clients > 0 ? '100.0%' : '-'}</td>
                                </tr>
                            </tbody>
                        </table>
                    </div>
                </div>
            );
        } else if (activeStatModal === 'top-packages') {
            modalContent = (
                <div className="space-y-3">
                    <p className="text-xs text-brand-text-secondary">Rekap paket layanan yang paling sering dipilih pengantin beserta pricelist dan omzetnya.</p>
                    <div className="overflow-x-auto rounded-xl border border-brand-border/50">
                        <table className="w-full text-sm">
                            <thead className="bg-brand-bg/80 text-xs text-brand-text-secondary">
                                <tr>
                                    <th className="p-3 text-center w-10">#</th>
                                    <th className="p-3 text-left">Nama Paket</th>
                                    <th className="p-3 text-left">Kategori</th>
                                    <th className="p-3 text-right">Pricelist Standar</th>
                                    <th className="p-3 text-center">Pesanan</th>
                                    <th className="p-3 text-right">Total Omzet</th>
                                    <th className="p-3 text-right">Kontribusi</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-brand-border/30 text-xs">
                                {packageStats.map((pkg, idx) => (
                                    <tr key={pkg.name} className="hover:bg-brand-bg/40">
                                        <td className="p-3 text-center font-bold text-brand-text-secondary">{idx + 1}</td>
                                        <td className="p-3 font-semibold whitespace-nowrap text-brand-text-light">{pkg.name}</td>
                                        <td className="p-3 text-brand-text-secondary">{pkg.category}</td>
                                        <td className="p-3 text-right text-brand-text-secondary tabular-nums">{formatCurrency(pkg.pricelistPrice)}</td>
                                        <td className="p-3 text-center font-bold text-brand-text-primary tabular-nums">{pkg.orderCount}x</td>
                                        <td className="p-3 text-right font-bold text-brand-accent tabular-nums">{formatCurrency(pkg.totalOmzet)}</td>
                                        <td className="p-3 text-right text-brand-text-secondary tabular-nums">{pkg.revenueContribution.toFixed(1)}%</td>
                                    </tr>
                                ))}
                                <tr className="border-t-2 border-brand-accent bg-brand-bg font-bold text-brand-text-primary">
                                    <td colSpan={3} className="p-3">TOTAL</td>
                                    <td className="p-3 text-right tabular-nums whitespace-nowrap">{formatCurrency(packageTableTotals.pricelist)}</td>
                                    <td className="p-3 text-center tabular-nums whitespace-nowrap">{packageTableTotals.orders}x</td>
                                    <td className="p-3 text-right tabular-nums whitespace-nowrap">{formatCurrency(packageTableTotals.revenue)}</td>
                                    <td className="p-3 text-right tabular-nums whitespace-nowrap">{totalRevenue > 0 ? `${((packageTableTotals.revenue / totalRevenue) * 100).toFixed(1)}%` : '-'}</td>
                                </tr>
                            </tbody>
                        </table>
                    </div>
                </div>
            );
        } else if (activeStatModal === 'lead-conversion') {
            modalContent = (
                <div className="space-y-4">
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                        <div className="p-3 bg-blue-600 text-white rounded-xl text-center">
                            <p className="text-xs text-white font-semibold">Sedang Diskusi</p>
                            <p className="text-xl font-bold text-white tabular-nums mt-1">{leadConversionStats.discussion}</p>
                        </div>
                        <div className="p-3 bg-violet-600 text-white rounded-xl text-center">
                            <p className="text-xs text-white font-semibold">Follow Up</p>
                            <p className="text-xl font-bold text-white tabular-nums mt-1">{leadConversionStats.followUp}</p>
                        </div>
                        <div className="p-3 bg-emerald-600 text-white rounded-xl text-center">
                            <p className="text-xs text-white font-semibold">Dikonversi</p>
                            <p className="text-xl font-bold text-white tabular-nums mt-1">{leadConversionStats.converted}</p>
                        </div>
                        <div className="p-3 bg-red-600 text-white rounded-xl text-center">
                            <p className="text-xs text-white font-semibold">Ditolak</p>
                            <p className="text-xl font-bold text-white tabular-nums mt-1">{leadConversionStats.rejected}</p>
                        </div>
                    </div>
                    <div className="space-y-2">
                        <h5 className="text-xs font-bold text-brand-text-light uppercase tracking-wider">Performa Channel Promosi</h5>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                            {leadConversionStats.channels.map(ch => (
                                <div key={ch.channel} className="p-3 bg-brand-bg rounded-xl border border-brand-border/40 flex items-center justify-between">
                                    <div>
                                        <p className="font-semibold text-xs text-brand-text-light">{ch.channel}</p>
                                        <p className="text-[10px] text-brand-text-secondary">{ch.converted} dari {ch.total} leads dikonversi</p>
                                    </div>
                                    <span className="px-2 py-0.5 text-xs font-bold rounded-full bg-emerald-600 text-white tabular-nums">
                                        {ch.rate}% Konversi
                                    </span>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            );
        } else {
            const lvl =
                activeStatModal === 'very-satisfied'
                    ? SatisfactionLevel.VERY_SATISFIED
                    : activeStatModal === 'satisfied'
                      ? SatisfactionLevel.SATISFIED
                      : activeStatModal === 'neutral'
                        ? SatisfactionLevel.NEUTRAL
                        : SatisfactionLevel.UNSATISFIED;
            const list = feedbackBySatisfaction[lvl] || [];
            modalContent = (
                <div className="space-y-3">
                    {list.length > 0 ? (
                        list.map(fb => (
                            <div key={fb.id} className="p-3 bg-brand-bg rounded-xl border border-brand-border/50">
                                <div className="flex justify-between items-center mb-2">
                                    <p className="font-semibold text-brand-text-light">{fb.clientName}</p>
                                    <StarRatingDisplay rating={fb.rating} size="sm" />
                                </div>
                                <p className="text-sm text-brand-text-primary italic">"{fb.feedback}"</p>
                                <p className="text-right text-xs text-brand-text-secondary mt-2">{new Date(fb.date).toLocaleDateString('id-ID')}</p>
                            </div>
                        ))
                    ) : (
                        <p className="text-center text-brand-text-secondary py-10">Tidak ada masukan dalam kategori ini.</p>
                    )}
                </div>
            );
        }
    }

    return (
        <>
            <Modal isOpen={isFeedbackModalOpen} onClose={onCloseFeedbackModal} title="Tambah Masukan Pengantin">
                <form onSubmit={onManualFeedbackSubmit} className="space-y-4">
                    <div className="input-group">
                        <input
                            type="text"
                            id="clientName"
                            name="clientName"
                            value={manualFeedbackForm.clientName}
                            onChange={onManualFeedbackChange}
                            className="input-field"
                            placeholder=" "
                            required
                        />
                        <label htmlFor="clientName" className="input-label">Nama Pengantin</label>
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-brand-text-secondary mb-2">Rating</label>
                        <div className="flex items-center gap-2">
                            {[1, 2, 3, 4, 5].map(star => (
                                <button
                                    key={star}
                                    type="button"
                                    onClick={() => onRatingChange(star)}
                                    className={`p-2 rounded-xl transition-all ${manualFeedbackForm.rating >= star ? 'bg-amber-500 scale-110' : 'bg-brand-input hover:bg-brand-input/80'}`}
                                >
                                    <StarIcon className={`w-6 h-6 transition-colors ${manualFeedbackForm.rating >= star ? 'text-white fill-current' : 'text-gray-500'}`} />
                                </button>
                            ))}
                            <span className="text-xs text-brand-text-secondary ml-1">({manualFeedbackForm.rating}/5)</span>
                        </div>
                    </div>
                    <div className="input-group">
                        <textarea
                            id="feedback"
                            name="feedback"
                            value={manualFeedbackForm.feedback}
                            onChange={onManualFeedbackChange}
                            className="input-field"
                            placeholder=" "
                            required
                            rows={4}
                        />
                        <label htmlFor="feedback" className="input-label">Saran / Masukan</label>
                    </div>
                    <div className="flex justify-end items-center gap-3 pt-4 border-t border-brand-border">
                        <button type="button" onClick={onCloseFeedbackModal} className="button-secondary">Batal</button>
                        <button type="submit" className="button-primary">Simpan Masukan</button>
                    </div>
                </form>
            </Modal>

            <Modal isOpen={isShareModalOpen} onClose={onCloseShareModal} title="Bagikan Formulir Masukan" size="lg">
                <div className="space-y-4">
                    <div className="p-4 bg-brand-accent rounded-xl">
                        <div className="flex items-start gap-3">
                            <Share2Icon className="w-5 h-5 text-white shrink-0 mt-0.5" />
                            <p className="text-sm text-white leading-relaxed">
                                Bagikan tautan ini kepada pengantin setelah acara selesai. Mereka dapat memberikan peringkat dan masukan yang langsung tampil di dasbor.
                            </p>
                        </div>
                    </div>
                    <div className="input-group">
                        <input type="text" readOnly value={feedbackFormUrl} className="input-field !bg-brand-input cursor-text select-all" />
                        <label className="input-label">Tautan Formulir</label>
                    </div>
                    <div className="flex items-center gap-2 justify-end">
                        <button onClick={onCloseShareModal} className="button-secondary">Tutup</button>
                        <button onClick={onCopyFeedbackUrl} className="button-primary inline-flex items-center gap-2">
                            <Share2Icon className="w-4 h-4" /> Salin Tautan
                        </button>
                    </div>
                </div>
            </Modal>

            <Modal
                isOpen={!!activeStatModal}
                onClose={onCloseStatModal}
                title={activeStatModal ? (STAT_MODAL_TITLES[activeStatModal] ?? '') : ''}
                size="2xl"
            >
                <div className="max-h-[65vh] overflow-y-auto pr-1 custom-scrollbar">
                    {modalContent}
                </div>
            </Modal>
        </>
    );
};
