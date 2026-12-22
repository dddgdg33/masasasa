import React from 'react';
import { Lead, LeadStatus } from '../../../types';
import Modal from '../../../shared/ui/Modal';
import {
    CalendarIcon,
    CheckCircleIcon,
    FileTextIcon,
    MapPinIcon,
    PencilIcon,
    Trash2Icon,
    WhatsappIcon,
    cleanPhoneNumber,
} from '../../../constants';
import { getContactChannelIcon, getDaysSince, statusConfig } from '../leadConfig';
import { getLeadInitials } from './LeadCard';

interface LeadDetailModalProps {
    lead: Lead;
    onClose: () => void;
    onEdit: (lead: Lead) => void;
    onConvert: (lead: Lead) => void;
    onDelete: (lead: Lead) => void;
    onShare: (type: 'package' | 'booking', lead: Lead) => void;
    onMoveStatus: (leadId: string, status: LeadStatus) => void;
}

const getShareAction = (status: LeadStatus): { type: 'package' | 'booking'; label: string } | null => {
    if (status === LeadStatus.DISCUSSION) return { type: 'package', label: 'Bagikan Package' };
    if (status === LeadStatus.FOLLOW_UP) return { type: 'booking', label: 'Kirim Form Booking' };
    return null;
};

interface InfoFieldProps {
    icon: React.ReactNode;
    label: string;
    value: React.ReactNode;
    className?: string;
}

const InfoField: React.FC<InfoFieldProps> = ({ icon, label, value, className = '' }) => (
    <div className={`flex items-start gap-2 ${className}`}>
        <span className="shrink-0 mt-0.5 text-[#8896AB]">{icon}</span>
        <div className="min-w-0">
            <dt className="text-[10px] font-semibold uppercase tracking-wide text-[#5A6A85]">{label}</dt>
            <dd className="text-[11px] font-medium leading-relaxed text-[#2A3547] break-words whitespace-pre-wrap">
                {value}
            </dd>
        </div>
    </div>
);

export const LeadDetailModal: React.FC<LeadDetailModalProps> = ({
    lead,
    onClose,
    onEdit,
    onConvert,
    onDelete,
    onShare,
    onMoveStatus,
}) => {
    const conf = statusConfig[lead.status];
    const shareAction = getShareAction(lead.status);

    const formattedEventDate = lead.eventDate
        ? new Date(lead.eventDate).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })
        : '-';

    const handleStatusClick = (status: LeadStatus) => {
        if (status === lead.status) return;
        if (status === LeadStatus.CONVERTED) {
            onConvert(lead);
            return;
        }
        onMoveStatus(lead.id, status);
    };

    return (
        <Modal
            isOpen={true}
            onClose={onClose}
            title="Detail Calon Pengantin"
            footer={
                <div className="flex flex-wrap items-center gap-2 w-full">
                    <button
                        type="button"
                        onClick={() => onDelete(lead)}
                        className="mr-auto inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg border border-[#F0C9C9] text-xs font-semibold text-[#C63F31] hover:bg-[#FCECEC] transition-colors cursor-pointer"
                    >
                        <Trash2Icon className="w-3.5 h-3.5" />
                        <span>Hapus</span>
                    </button>

                    <button
                        type="button"
                        onClick={() => onEdit(lead)}
                        className="button-secondary text-xs cursor-pointer"
                    >
                        <PencilIcon className="w-3.5 h-3.5" />
                        <span>Edit</span>
                    </button>

                    {shareAction && (
                        <button
                            type="button"
                            onClick={() => onShare(shareAction.type, lead)}
                            className="btn-box-wa share-wa-labeled-button text-xs px-3 py-2 inline-flex items-center gap-1.5 cursor-pointer"
                        >
                            <WhatsappIcon className="w-3.5 h-3.5 flex-shrink-0 text-white" />
                            <span>{shareAction.label}</span>
                        </button>
                    )}
                </div>
            }
        >
            <div className="space-y-3">
                <div className="flex items-center gap-3 p-3 rounded-xl bg-[#F7F9FC]">
                    <div
                        className="w-11 h-11 rounded-xl flex items-center justify-center text-white font-bold text-base shrink-0"
                        style={{ backgroundColor: conf.color }}
                    >
                        {getLeadInitials(lead.name)}
                    </div>
                    <div className="min-w-0 flex-1">
                        <h3 className="text-base font-bold text-[#2A3547] break-words">{lead.name}</h3>
                        <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 mt-1 text-[11px] text-[#5A6A85]">
                            <span className="inline-flex items-center gap-1">
                                {getContactChannelIcon(lead.contactChannel)}
                                <span>{lead.contactChannel}</span>
                            </span>
                            <span className="inline-flex items-center gap-1">
                                <CalendarIcon className="w-3.5 h-3.5 text-[#5D87FF]" />
                                <span>
                                    Masuk {new Date(lead.date).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })} ({getDaysSince(lead.date)})
                                </span>
                            </span>
                        </div>
                    </div>
                </div>

                <div className="space-y-2">
                    <p className="text-[10px] font-bold uppercase tracking-wide text-[#5A6A85]">Status</p>
                    <div className="grid grid-cols-2 gap-1.5">
                        {Object.values(LeadStatus).map((st) => {
                            const stConf = statusConfig[st];
                            const isCurrent = lead.status === st;
                            const base = 'px-2 py-2 rounded-lg text-xs font-bold inline-flex items-center justify-center gap-1.5 border';

                            if (isCurrent) {
                                return (
                                    <span
                                        key={st}
                                        aria-current="true"
                                        className={`${base} border-transparent`}
                                        style={{ backgroundColor: stConf.color, color: '#ffffff' }}
                                        title={`Status saat ini: ${stConf.title}`}
                                    >
                                        <CheckCircleIcon className="w-3.5 h-3.5 shrink-0" />
                                        <span>{stConf.title}</span>
                                    </span>
                                );
                            }

                            return (
                                <button
                                    key={st}
                                    type="button"
                                    onClick={() => handleStatusClick(st)}
                                    className={`${base} cursor-pointer transition-colors hover:shadow-xs active:scale-95`}
                                    style={{ backgroundColor: stConf.softBg, color: stConf.color, borderColor: stConf.border }}
                                    title={`Pindahkan ke ${stConf.title}`}
                                >
                                    <span>{stConf.title}</span>
                                </button>
                            );
                        })}
                    </div>
                </div>

                <div className="rounded-xl border border-[#EAEFF4] bg-white p-3">
                    <h5 className="text-xs font-bold text-[#111827] mb-2.5">Informasi Pengantin</h5>
                    <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-2.5">
                        <InfoField
                            icon={<MapPinIcon className="w-3.5 h-3.5" />}
                            label="Lokasi"
                            value={lead.location || '-'}
                        />
                        <InfoField
                            icon={<CalendarIcon className="w-3.5 h-3.5" />}
                            label="Tanggal Acara"
                            value={formattedEventDate}
                        />
                        {lead.whatsapp && (
                            <InfoField
                                icon={<WhatsappIcon className="w-3.5 h-3.5" />}
                                label="WhatsApp"
                                value={
                                    <span className="flex min-w-0 items-center gap-2">
                                        <span className="truncate">{lead.whatsapp}</span>
                                        <a
                                            href={`https://wa.me/${cleanPhoneNumber(lead.whatsapp)}`}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="shrink-0 text-[10px] font-semibold text-[#5D87FF] hover:underline"
                                        >
                                            Chat
                                        </a>
                                    </span>
                                }
                            />
                        )}
                        {lead.address && (
                            <InfoField
                                className="sm:col-span-2"
                                icon={<MapPinIcon className="w-3.5 h-3.5" />}
                                label="Alamat"
                                value={lead.address}
                            />
                        )}
                        {lead.notes && (
                            <InfoField
                                className="sm:col-span-2"
                                icon={<FileTextIcon className="w-3.5 h-3.5" />}
                                label="Catatan"
                                value={lead.notes}
                            />
                        )}
                    </dl>
                </div>
            </div>
        </Modal>
    );
};
