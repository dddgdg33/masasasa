import React from 'react';
import { Lead, LeadStatus } from '../../../types';
import {
    CalendarIcon,
    ChevronLeftIcon,
    ChevronRightIcon,
    MapPinIcon,
    PencilIcon,
    Trash2Icon,
    UsersIcon,
    WhatsappIcon,
    cleanPhoneNumber,
} from '../../../constants';
import { getContactChannelIcon, getDaysSince, statusConfig } from '../leadConfig';
import { getLeadInitials } from './LeadCard';

interface LeadColumnPageProps {
    status: LeadStatus;
    leadColumns: Record<LeadStatus, Lead[]>;
    onBack: () => void;
    onStatusChange: (status: LeadStatus) => void;
    onViewDetail: (lead: Lead) => void;
    onEdit: (lead: Lead) => void;
    onDelete: (lead: Lead) => void;
    onShare: (type: 'package' | 'booking', lead: Lead) => void;
}

const getShareAction = (status: LeadStatus): { type: 'package' | 'booking'; label: string } | null => {
    if (status === LeadStatus.DISCUSSION) return { type: 'package', label: 'Package WA' };
    if (status === LeadStatus.FOLLOW_UP) return { type: 'booking', label: 'Form WA' };
    return null;
};

const formatDate = (value: string) => {
    if (!value) return 'Baru';
    const date = new Date(value);
    return isNaN(date.getTime())
        ? value
        : date.toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' });
};

interface LeadRowProps {
    lead: Lead;
    onViewDetail: () => void;
    onEdit: () => void;
    onDelete: () => void;
    onShare: (type: 'package' | 'booking') => void;
}

const LeadRow: React.FC<LeadRowProps> = ({ lead, onViewDetail, onEdit, onDelete, onShare }) => {
    const conf = statusConfig[lead.status];
    const shareAction = getShareAction(lead.status);

    return (
        <div className="rounded-2xl border border-[#EAEFF4] bg-white shadow-sm p-3 sm:p-4">
            <div className="flex items-start gap-3">
                <div
                    className="flex h-10 w-10 items-center justify-center rounded-xl text-sm font-bold shrink-0 text-white"
                    style={{ backgroundColor: conf.color }}
                >
                    {getLeadInitials(lead.name)}
                </div>
                <div className="min-w-0 flex-1">
                    <p className="font-bold text-[13px] sm:text-sm text-[#2A3547] truncate">{lead.name}</p>
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-0.5 text-[11px] text-[#5A6A85] mt-1">
                        <span className="inline-flex items-center gap-1">
                            {getContactChannelIcon(lead.contactChannel)}
                            <span>{lead.contactChannel}</span>
                        </span>
                        <span className="inline-flex items-center gap-1">
                            <CalendarIcon className="w-3.5 h-3.5 text-[#5D87FF]" />
                            <span>{formatDate(lead.date)} ({getDaysSince(lead.date)})</span>
                        </span>
                        {lead.location && (
                            <span className="inline-flex items-center gap-1 min-w-0">
                                <MapPinIcon className="w-3.5 h-3.5 shrink-0" />
                                <span className="truncate">{lead.location}</span>
                            </span>
                        )}
                    </div>
                </div>
            </div>

            <div className="mt-3 flex flex-wrap items-center gap-2">
                <button
                    type="button"
                    onClick={onViewDetail}
                    className="mobile-touch-target inline-flex items-center gap-1.5 px-3 rounded-lg bg-[#5D87FF] text-white text-xs font-bold cursor-pointer"
                >
                    <span>Detail</span>
                    <ChevronRightIcon className="w-3.5 h-3.5" />
                </button>

                {lead.whatsapp && (
                    <a
                        href={`https://wa.me/${cleanPhoneNumber(lead.whatsapp)}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mobile-touch-target inline-flex items-center gap-1.5 px-3 rounded-lg bg-emerald-600 text-white text-xs font-semibold"
                    >
                        <WhatsappIcon className="w-3.5 h-3.5 shrink-0" />
                        <span>WhatsApp</span>
                    </a>
                )}

                {shareAction && (
                    <button
                        type="button"
                        onClick={() => onShare(shareAction.type)}
                        className="mobile-touch-target inline-flex items-center gap-1.5 px-3 rounded-lg border border-[#CFE0FF] bg-[#ECF2FF] text-[#2348C7] text-xs font-semibold cursor-pointer"
                    >
                        <span>{shareAction.label}</span>
                    </button>
                )}

                <button
                    type="button"
                    onClick={onEdit}
                    aria-label="Edit calon pengantin"
                    title="Edit"
                    className="mobile-touch-target-icon h-10 w-10 inline-flex items-center justify-center rounded-lg border border-[#EAEFF4] bg-white text-[#42526B] hover:bg-[#F4F6F9] transition-colors cursor-pointer"
                >
                    <PencilIcon className="w-4 h-4" />
                </button>

                <button
                    type="button"
                    onClick={onDelete}
                    aria-label="Hapus calon pengantin"
                    title="Hapus"
                    className="mobile-touch-target-icon h-10 w-10 inline-flex items-center justify-center rounded-lg text-[#C63F31] bg-[#FCECEC] border border-[#F7C8CC] hover:bg-[#F9DEDE] transition-colors cursor-pointer"
                >
                    <Trash2Icon className="w-4 h-4" />
                </button>
            </div>
        </div>
    );
};

export const LeadColumnPage: React.FC<LeadColumnPageProps> = ({
    status,
    leadColumns,
    onBack,
    onStatusChange,
    onViewDetail,
    onEdit,
    onDelete,
    onShare,
}) => {
    const conf = statusConfig[status];
    const leads = leadColumns[status] || [];

    return (
        <div className="space-y-3 sm:space-y-4">
            <div className="flex items-center gap-3">
                <button
                    type="button"
                    onClick={onBack}
                    aria-label="Kembali ke papan"
                    title="Kembali"
                    className="mobile-touch-target-icon h-10 w-10 inline-flex items-center justify-center rounded-xl border border-[#EAEFF4] bg-white text-[#5A6A85] hover:text-[#2A3547] hover:bg-[#F4F6F9] transition-colors cursor-pointer shrink-0"
                >
                    <ChevronLeftIcon className="w-5 h-5" />
                </button>
                <div className="min-w-0 flex-1">
                    <h2 className="text-base sm:text-lg font-bold text-[#2A3547] truncate flex items-center gap-2">
                        <span>{conf.title}</span>
                        <span
                            className="inline-flex min-w-6 justify-center rounded-full px-2 py-0.5 text-[10px] font-bold text-white"
                            style={{ backgroundColor: conf.color }}
                        >
                            {leads.length}
                        </span>
                    </h2>
                    <p className="text-[11px] text-[#5A6A85]">Kelola seluruh calon pengantin di tahap ini</p>
                </div>
            </div>

            <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none">
                {Object.values(LeadStatus).map(st => {
                    const stConf = statusConfig[st];
                    const isActive = st === status;
                    const count = leadColumns[st]?.length || 0;
                    return (
                        <button
                            key={st}
                            type="button"
                            onClick={() => onStatusChange(st)}
                            className="mobile-touch-target px-3 rounded-xl text-xs font-bold shrink-0 inline-flex items-center gap-1.5 cursor-pointer"
                            style={{
                                backgroundColor: isActive ? stConf.color : stConf.softBg,
                                color: isActive ? '#ffffff' : stConf.color,
                                border: `1px solid ${stConf.border}`,
                            }}
                        >
                            <span>{stConf.title}</span>
                            <span className={`inline-flex min-w-5 justify-center rounded-full px-1.5 text-[10px] font-extrabold ${isActive ? 'bg-white/25 text-white' : 'bg-white text-[#2A3547]'}`}>
                                {count}
                            </span>
                        </button>
                    );
                })}
            </div>

            <div className="space-y-2.5">
                {leads.map(lead => (
                    <LeadRow
                        key={lead.id}
                        lead={lead}
                        onViewDetail={() => onViewDetail(lead)}
                        onEdit={() => onEdit(lead)}
                        onDelete={() => onDelete(lead)}
                        onShare={(type) => onShare(type, lead)}
                    />
                ))}

                {leads.length === 0 && (
                    <div className="text-center py-14 rounded-2xl border border-dashed border-[#EAEFF4] bg-white">
                        <UsersIcon className="mx-auto h-8 w-8 text-[#B4BFD0]" />
                        <p className="mt-3 text-sm font-semibold text-[#2A3547]">Belum ada calon pengantin di tahap ini</p>
                        <p className="mt-1 text-xs text-[#5A6A85]">Kartu yang dipindahkan ke "{conf.title}" akan muncul di sini.</p>
                    </div>
                )}
            </div>
        </div>
    );
};
