import React from 'react';
import { ChevronDown, Copy, ExternalLink, X } from 'lucide-react';
import { LinkIcon, WhatsappIcon, cleanPhoneNumber } from '../../../constants';
import Modal from '../../../shared/ui/Modal';
import { ContactChannel, Lead } from '../../../types';
import { statusConfig } from '../leadConfig';
import { ActiveLeadCardFilter } from '../hooks/useLeadsManager';
import { getLeadInitials } from './LeadCard';

interface LeadsAuxiliaryModalsProps {
    isShareModalOpen: boolean;
    onCloseShareModal: () => void;
    publicLeadFormUrl: string;
    activeStatModal: string | null;
    onCloseStatModal: () => void;
    modalTitle: string;
    modalGroups: Record<string, Lead[]>;
    onApplyStatFilter: (filter: ActiveLeadCardFilter) => void;
    onEditLeadFromStat: (lead: Lead) => void;
    isBookingLinksModalOpen: boolean;
    onCloseBookingLinksModal: () => void;
    unionRegions: { value: string; label: string }[];
    selectedLeadDetail: Lead | null;
    onCloseLeadDetail: () => void;
    onEditFromDetail: (lead: Lead) => void;
    onConvertFromDetail: (lead: Lead) => void;
    showNotification: (message: string) => void;
}

export const LeadsAuxiliaryModals: React.FC<LeadsAuxiliaryModalsProps> = ({
    isShareModalOpen,
    onCloseShareModal,
    publicLeadFormUrl,
    activeStatModal,
    onCloseStatModal,
    modalTitle,
    modalGroups,
    onApplyStatFilter,
    onEditLeadFromStat,
    isBookingLinksModalOpen,
    onCloseBookingLinksModal,
    unionRegions,
    selectedLeadDetail,
    onCloseLeadDetail,
    onEditFromDetail,
    onConvertFromDetail,
    showNotification,
}) => (
    <>
        <Modal isOpen={isShareModalOpen} onClose={onCloseShareModal} title="Bagikan Formulir Calon Pengantin Publik" size="sm">
            <div className="text-center p-4">
                <div id="lead-form-qrcode" className="p-4 bg-white rounded-lg inline-block mx-auto" />
                <p className="text-xs text-brand-text-secondary mt-4 break-all">{publicLeadFormUrl}</p>
                <div className="flex items-center gap-2 mt-6">
                    <button
                        onClick={() => {
                            navigator.clipboard.writeText(publicLeadFormUrl);
                            showNotification('Tautan berhasil disalin!');
                        }}
                        className="button-secondary w-full"
                    >
                        Salin Tautan
                    </button>
                    <a
                        href={`https://wa.me/?text=Silakan%20isi%20formulir%20berikut%20untuk%20memulai%3A%20${encodeURIComponent(publicLeadFormUrl)}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn-box-wa w-full py-2.5 text-xs sm:text-sm"
                    >
                        Bagikan ke WA
                    </a>
                </div>
            </div>
        </Modal>

        <Modal isOpen={!!activeStatModal} onClose={onCloseStatModal} title={modalTitle} size="2xl">
            <div className="max-h-[65vh] overflow-y-auto pr-1 space-y-3">
                {Object.entries(modalGroups).length > 0 ? (
                    <div className="space-y-3">
                        {Object.entries(modalGroups).map(([group, items]) => (
                            <div key={group} className="rounded-xl border border-slate-200 bg-slate-50/70 p-3">
                                <div className="flex items-start gap-2">
                                    <details className="group min-w-0 flex-1">
                                        <summary className="flex cursor-pointer list-none items-center justify-between gap-2 border-b border-slate-200 pb-2 [&::-webkit-details-marker]:hidden">
                                            <span className="min-w-0 truncate font-bold text-sm text-[#2A3547]">{group}</span>
                                            <span className="flex shrink-0 items-center gap-2">
                                                <span className="text-xs bg-[#5D87FF]/10 text-[#5D87FF] px-2 py-0.5 rounded-full font-bold">
                                                    {items.length} prospek
                                                </span>
                                                <ChevronDown className="h-4 w-4 text-slate-500 transition-transform group-open:rotate-180" />
                                            </span>
                                        </summary>
                                        <div className="mt-2 space-y-1.5">
                                            {items.map(lead => {
                                                const st = statusConfig[lead.status] || {
                                                    title: lead.status,
                                                    badgeClass: 'bg-slate-100 text-slate-700 border border-slate-200',
                                                };
                                                return (
                                                    <div
                                                        key={lead.id}
                                                        onClick={() => {
                                                            onCloseStatModal();
                                                            onEditLeadFromStat(lead);
                                                        }}
                                                        className="p-2.5 bg-white hover:bg-blue-50/40 rounded-lg border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-2 cursor-pointer transition-colors"
                                                    >
                                                        <div className="min-w-0">
                                                            <div className="flex items-center gap-2 flex-wrap">
                                                                <p className="font-semibold text-xs text-[#2A3547] truncate">{lead.name}</p>
                                                                <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded-full ${st.badgeClass}`}>{st.title}</span>
                                                            </div>
                                                            <p className="text-[11px] text-[#5A6A85] flex items-center gap-2 mt-0.5 flex-wrap">
                                                                <span>{lead.location || 'Lokasi -'}</span>
                                                                {lead.eventDate && <span>• {new Date(lead.eventDate).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })}</span>}
                                                                <span>• {lead.contactChannel || ContactChannel.OTHER}</span>
                                                                <span>• Masuk {new Date(lead.date).toLocaleDateString('id-ID', { day: 'numeric', month: 'short' })}</span>
                                                            </p>
                                                        </div>
                                                        <div className="flex shrink-0 items-center gap-2 self-end sm:self-center" onClick={e => e.stopPropagation()}>
                                                            {lead.whatsapp && (
                                                                <a
                                                                    href={`https://wa.me/${cleanPhoneNumber(lead.whatsapp)}`}
                                                                    target="_blank"
                                                                    rel="noopener noreferrer"
                                                                    className="btn-box-wa px-2.5 py-1 text-xs rounded-lg font-semibold inline-flex items-center gap-1"
                                                                    title="Chat WhatsApp"
                                                                >
                                                                    <WhatsappIcon className="h-3.5 w-3.5" />
                                                                    <span>WA</span>
                                                                </a>
                                                            )}
                                                            <button
                                                                type="button"
                                                                onClick={() => {
                                                                    onCloseStatModal();
                                                                    onEditLeadFromStat(lead);
                                                                }}
                                                                className="button-secondary text-xs px-2.5 py-1"
                                                            >
                                                                Detail
                                                            </button>
                                                        </div>
                                                    </div>
                                                );
                                            })}
                                        </div>
                                    </details>
                                    {(activeStatModal === 'location' || activeStatModal === 'all_source') && (
                                        <button
                                            type="button"
                                            onClick={() => {
                                                onCloseStatModal();
                                                if (activeStatModal === 'location') {
                                                    onApplyStatFilter({ type: 'city', label: `Kota "${group}"`, value: group });
                                                } else {
                                                    onApplyStatFilter({ type: 'source', label: `Sumber "${group}"`, value: group });
                                                }
                                            }}
                                            className="mt-0.5 shrink-0 rounded-full bg-slate-200 px-2 py-0.5 text-[10px] font-bold text-slate-700 transition-colors hover:bg-slate-300"
                                        >
                                            Filter
                                        </button>
                                    )}
                                </div>
                            </div>
                        ))}
                    </div>
                ) : (
                    <p className="text-center text-[#5A6A85] py-8 text-sm">Tidak ada data untuk ditampilkan.</p>
                )}
            </div>
        </Modal>

        {isBookingLinksModalOpen && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/50 backdrop-blur-sm animate-fade-in overflow-y-auto">
                <div className="bg-white rounded-2xl border border-[#EAEFF4] shadow-2xl max-w-lg w-full p-5 sm:p-6 space-y-4 sm:space-y-5 animate-scale-up my-auto max-h-[90vh] flex flex-col">
                    <div className="flex items-center justify-between pb-3 border-b border-[#EAEFF4]">
                        <div className="flex items-center gap-2">
                            <div className="w-8 h-8 rounded-xl bg-[#5D87FF]/10 flex items-center justify-center text-[#5D87FF]">
                                <LinkIcon className="w-4 h-4" />
                            </div>
                            <h3 className="font-bold text-sm sm:text-base text-[#2A3547]">
                                Tautan Booking & Paket per Wilayah
                            </h3>
                        </div>
                        <button
                            type="button"
                            onClick={onCloseBookingLinksModal}
                            className="p-1.5 rounded-lg text-[#5A6A85] hover:text-[#2A3547] hover:bg-[#F4F6F9] cursor-pointer"
                        >
                            <X className="w-5 h-5" />
                        </button>
                    </div>

                    <div className="space-y-4 overflow-y-auto flex-1 pr-1 text-sm text-[#5A6A85]">
                        <p className="text-xs sm:text-sm text-[#5A6A85] leading-relaxed">
                            Bagikan tautan booking publik khusus ke calon pengantin. Setiap tautan akan menyaring paket & add-on sesuai dengan wilayah yang dipilih.
                        </p>

                        <div className="space-y-3">
                            {unionRegions.map((r) => {
                                const regionUrl = typeof window !== 'undefined'
                                    ? `${window.location.origin}/#/public-packages?region=${r.value}`
                                    : `/#/public-packages?region=${r.value}`;
                                return (
                                    <div
                                        key={r.value}
                                        className="border border-[#EAEFF4] rounded-xl p-3.5 bg-[#F9FBFC] hover:border-[#5D87FF]/40 transition-all space-y-2"
                                    >
                                        <div className="flex items-center justify-between">
                                            <p className="font-bold text-xs sm:text-sm text-[#2A3547]">
                                                Khusus Wilayah: {r.label}
                                            </p>
                                            <span className="text-[10px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200 px-2 py-0.5 rounded-md">
                                                Wilayah {r.label}
                                            </span>
                                        </div>
                                        <p className="text-[11px] text-[#5A6A85] font-mono break-all bg-white px-2 py-1 rounded border border-[#EAEFF4]">
                                            {regionUrl}
                                        </p>
                                        <div className="flex items-center gap-2 pt-1">
                                            <a
                                                href={`/#/public-packages?region=${r.value}`}
                                                target="_blank"
                                                rel="noreferrer"
                                                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#5D87FF] hover:bg-[#4570EA] text-white text-xs font-bold transition-colors cursor-pointer"
                                            >
                                                <ExternalLink className="w-3.5 h-3.5" />
                                                <span>Buka Halaman</span>
                                            </a>
                                            <button
                                                type="button"
                                                onClick={() => {
                                                    navigator.clipboard.writeText(regionUrl);
                                                    showNotification(`Tautan ${r.label} berhasil disalin!`);
                                                }}
                                                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-[#EAEFF4] bg-white hover:bg-[#F4F6F9] text-[#2A3547] text-xs font-semibold transition-colors cursor-pointer"
                                            >
                                                <Copy className="w-3.5 h-3.5 text-[#5A6A85]" />
                                                <span>Salin Tautan</span>
                                            </button>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </div>

                    <div className="pt-2 border-t border-[#EAEFF4]">
                        <button
                            type="button"
                            onClick={onCloseBookingLinksModal}
                            className="w-full py-2.5 px-4 rounded-xl bg-[#5D87FF] hover:bg-[#4570EA] text-white font-bold text-xs shadow-xs transition-colors cursor-pointer"
                        >
                            Tutup
                        </button>
                    </div>
                </div>
            </div>
        )}

        {selectedLeadDetail && (
            <Modal isOpen={true} onClose={onCloseLeadDetail} title="Detail Calon Pengantin">
                <div className="space-y-6">
                    <div className="flex items-center gap-4 p-4 bg-brand-bg rounded-xl border border-brand-border">
                        <div className="w-12 h-12 rounded-xl flex items-center justify-center text-white font-bold text-lg" style={{ backgroundColor: statusConfig[selectedLeadDetail.status].color }}>
                            {getLeadInitials(selectedLeadDetail.name)}
                        </div>
                        <div className="min-w-0 flex-1">
                            <h3 className="text-lg font-bold text-[#2A3547]">{selectedLeadDetail.name}</h3>
                            <p className="text-xs text-[#5A6A85] flex items-center gap-1.5 mt-1">
                                <span>Sumber: {selectedLeadDetail.contactChannel}</span>
                                <span>•</span>
                                <span>Status: {statusConfig[selectedLeadDetail.status].title}</span>
                            </p>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                        <div className="p-3 bg-brand-input/40 rounded-xl">
                            <p className="text-xs text-[#5A6A85]">Lokasi / Kota</p>
                            <p className="font-semibold text-[#2A3547] mt-0.5">{selectedLeadDetail.location || '-'}</p>
                        </div>
                        <div className="p-3 bg-brand-input/40 rounded-xl">
                            <p className="text-xs text-[#5A6A85]">Tanggal Acara / Masuk</p>
                            <p className="font-semibold text-[#2A3547] mt-0.5">{selectedLeadDetail.eventDate || selectedLeadDetail.date || '-'}</p>
                        </div>
                        <div className="p-3 bg-brand-input/40 rounded-xl">
                            <p className="text-xs text-[#5A6A85]">Nomor WhatsApp</p>
                            <p className="font-semibold text-[#2A3547] mt-0.5">{selectedLeadDetail.whatsapp || '-'}</p>
                        </div>
                        <div className="p-3 bg-brand-input/40 rounded-xl">
                            <p className="text-xs text-[#5A6A85]">Alamat</p>
                            <p className="font-semibold text-[#2A3547] mt-0.5">{selectedLeadDetail.address || '-'}</p>
                        </div>
                    </div>

                    {selectedLeadDetail.notes && (
                        <div className="p-4 bg-brand-bg rounded-xl border border-brand-border">
                            <p className="text-xs font-semibold text-[#5A6A85] mb-1">Catatan</p>
                            <p className="text-sm text-[#2A3547] whitespace-pre-wrap">{selectedLeadDetail.notes}</p>
                        </div>
                    )}

                    <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-brand-border">
                        {selectedLeadDetail.whatsapp && (
                            <a
                                href={`https://wa.me/${cleanPhoneNumber(selectedLeadDetail.whatsapp)}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="button-primary bg-emerald-600 hover:bg-emerald-700 inline-flex items-center gap-2"
                            >
                                <WhatsappIcon className="w-4 h-4 text-white" />
                                <span>Chat WhatsApp</span>
                            </a>
                        )}
                        <div className="flex items-center gap-2 ml-auto">
                            <button
                                type="button"
                                onClick={() => onEditFromDetail(selectedLeadDetail)}
                                className="button-secondary text-xs"
                            >
                                Edit
                            </button>
                            <button
                                type="button"
                                onClick={() => onConvertFromDetail(selectedLeadDetail)}
                                className="button-primary text-xs"
                            >
                                Konversi ke Pengantin
                            </button>
                        </div>
                    </div>
                </div>
            </Modal>
        )}
    </>
);
