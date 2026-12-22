import React, { useMemo } from 'react';
import { getInitials as buildInitials } from '../../../utils/formatters';
import {
    CalendarIcon,
    ChevronRightIcon,
    WhatsappIcon,
} from '../../../constants';
import { Lead, LeadStatus } from '../../../types';
import { getDaysSince, statusConfig } from '../leadConfig';

export const getLeadInitials = (name: string) => buildInitials(name, '');

interface LeadCardProps {
    lead: Lead;
    onDragStart: (e: React.DragEvent<HTMLDivElement>, leadId: string) => void;
    onViewDetail: () => void;
    onShare: (type: 'package' | 'booking') => void;
}

// Aksi kontekstual tunggal pada kartu, mengikuti tahap lead.
const getQuickShare = (status: LeadStatus): { type: 'package' | 'booking'; label: string; title: string } | null => {
    if (status === LeadStatus.DISCUSSION) {
        return { type: 'package', label: 'Package WA', title: 'Bagikan Package via WA' };
    }
    if (status === LeadStatus.FOLLOW_UP) {
        return { type: 'booking', label: 'Form WA', title: 'Kirim Form Booking via WA' };
    }
    return null;
};

export const LeadCard: React.FC<LeadCardProps> = ({ lead, onDragStart, onViewDetail, onShare }) => {
    const conf = statusConfig[lead.status];
    const quickShare = getQuickShare(lead.status);

    const formattedInputDate = useMemo(() => {
        try {
            if (!lead.date) return 'Baru';
            return new Date(lead.date).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' });
        } catch {
            return lead.date || 'Baru';
        }
    }, [lead.date]);

    const daysSince = useMemo(() => {
        try {
            return getDaysSince(lead.date);
        } catch {
            return '';
        }
    }, [lead.date]);

    return (
        <div
            draggable
            onDragStart={e => onDragStart(e, lead.id)}
            onClick={onViewDetail}
            className="group rounded-xl border border-brand-border bg-white shadow-sm transition-all hover:shadow-md hover:border-[#5D87FF]/40 leads-card select-none cursor-pointer"
        >
            <div className="p-2.5 flex items-center gap-2.5">
                <div
                    className="flex h-9 w-9 items-center justify-center rounded-lg text-xs font-bold shrink-0 text-white"
                    style={{ backgroundColor: conf.color }}
                >
                    {getLeadInitials(lead.name)}
                </div>

                <div className="min-w-0 flex-1">
                    <p className="font-bold text-[13px] text-[#2A3547] truncate leading-snug">{lead.name}</p>
                    <div className="flex items-center gap-1 text-[10px] text-[#5A6A85] mt-0.5 min-w-0">
                        <CalendarIcon className="w-3 h-3 text-[#5D87FF] shrink-0" />
                        <span className="truncate">{formattedInputDate}{daysSince ? ` (${daysSince})` : ''}</span>
                    </div>
                </div>

                <ChevronRightIcon className="w-4 h-4 text-[#B4BFD0] shrink-0 transition-colors group-hover:text-[#5D87FF]" />
            </div>

            <div className="px-2.5 pb-2.5 flex items-center justify-between gap-2">
                <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-bold ${conf.badgeClass}`}>
                    {conf.title}
                </span>
                {quickShare && (
                    <button
                        type="button"
                        onClick={(e) => { e.stopPropagation(); onShare(quickShare.type); }}
                        className="btn-box-wa text-xs px-2.5 py-1 inline-flex items-center gap-1.5 cursor-pointer"
                        title={quickShare.title}
                    >
                        <WhatsappIcon className="w-3.5 h-3.5 flex-shrink-0 text-white" />
                        <span>{quickShare.label}</span>
                    </button>
                )}
            </div>
        </div>
    );
};
