import React from 'react';
import {
    CalendarIcon,
    CheckCircleIcon,
    ChevronRightIcon,
    LightbulbIcon,
    MapPinIcon,
    PencilIcon,
    Trash2Icon,
    WhatsappIcon,
    cleanPhoneNumber,
} from '../../../constants';
import TablePagination from '../../../shared/ui/TablePagination';
import { Lead, LeadStatus } from '../../../types';
import { getContactChannelIcon, sourceColors, statusConfig } from '../leadConfig';

interface LeadsTableViewProps {
    filteredLeads: Lead[];
    totalLeadsCount: number;
    paginatedLeads: Lead[];
    currentPage: number;
    leadPageTotal: number;
    itemsPerPage: number;
    onPageChange: (page: number) => void;
    onItemsPerPageChange: (size: number) => void;
    onEditLead: (lead: Lead) => void;
    onConvertLead: (lead: Lead) => void;
    onDeleteLead: (leadId: string) => void;
    onNextStatus: (leadId: string, currentStatus: LeadStatus) => void;
    onShareLead: (type: 'package' | 'booking', lead: Lead) => void;
}

export const LeadsTableView: React.FC<LeadsTableViewProps> = ({
    filteredLeads,
    totalLeadsCount,
    paginatedLeads,
    currentPage,
    leadPageTotal,
    itemsPerPage,
    onPageChange,
    onItemsPerPageChange,
    onEditLead,
    onConvertLead,
    onDeleteLead,
    onNextStatus,
    onShareLead,
}) => (
    <div className="bg-brand-surface rounded-2xl border border-brand-border shadow-lg overflow-hidden">
        <div className="px-4 py-3 border-b border-brand-border flex items-center justify-between gap-2 flex-wrap">
            <p className="text-sm font-semibold text-brand-text-light">
                {filteredLeads.length} Calon Pengantin
                {filteredLeads.length !== totalLeadsCount && (
                    <span className="text-brand-text-secondary font-normal"> dari {totalLeadsCount} total</span>
                )}
            </p>
            <div className="flex items-center gap-2 flex-wrap">
                {Object.values(LeadStatus).map(s => {
                    const sc = statusConfig[s];
                    if (!sc) return null;
                    const count = filteredLeads.filter(l => l.status === s).length;
                    return count > 0 ? (
                        <span key={s} className="text-[10px] font-bold px-2 py-0.5 rounded-full text-white" style={{ backgroundColor: sc.color }}>
                            {sc.title}: {count}
                        </span>
                    ) : null;
                })}
            </div>
        </div>
        <div className="overflow-x-auto">
            <table className="w-full text-sm !border-0">
                <thead>
                    <tr className="bg-brand-bg text-left">
                        <th className="px-4 py-3 text-xs font-bold text-brand-text-secondary uppercase tracking-wider !border-0 border-b border-brand-border w-10">{'#'}</th>
                        <th className="px-4 py-3 text-xs font-bold text-brand-text-secondary uppercase tracking-wider !border-0 border-b border-brand-border">{'Nama'}</th>
                        <th className="px-4 py-3 text-xs font-bold text-brand-text-secondary uppercase tracking-wider !border-0 border-b border-brand-border hidden sm:table-cell">{'WA / Kontak'}</th>
                        <th className="px-4 py-3 text-xs font-bold text-brand-text-secondary uppercase tracking-wider !border-0 border-b border-brand-border hidden md:table-cell">{'Lokasi'}</th>
                        <th className="px-4 py-3 text-xs font-bold text-brand-text-secondary uppercase tracking-wider !border-0 border-b border-brand-border hidden lg:table-cell">{'Sumber'}</th>
                        <th className="px-4 py-3 text-xs font-bold text-brand-text-secondary uppercase tracking-wider !border-0 border-b border-brand-border hidden lg:table-cell">{'Tgl Kontak'}</th>
                        <th className="px-4 py-3 text-xs font-bold text-brand-text-secondary uppercase tracking-wider !border-0 border-b border-brand-border hidden xl:table-cell">{'Tgl Acara'}</th>
                        <th className="px-4 py-3 text-xs font-bold text-brand-text-secondary uppercase tracking-wider !border-0 border-b border-brand-border">{'Status'}</th>
                        <th className="px-4 py-3 text-xs font-bold text-brand-text-secondary uppercase tracking-wider !border-0 border-b border-brand-border text-right">{'Aksi'}</th>
                    </tr>
                </thead>
                <tbody>
                    {filteredLeads.length === 0 ? (
                        <tr>
                            <td colSpan={9} className="px-4 py-12 text-center text-brand-text-secondary !border-0">
                                <LightbulbIcon className="mx-auto w-8 h-8 mb-2 opacity-40" />
                                <p>Tidak ada Calon Pengantin yang cocok dengan filter.</p>
                            </td>
                        </tr>
                    ) : paginatedLeads.map((lead, idx) => {
                        const sc = statusConfig[lead.status] ?? { color: '#64748b', title: lead.status };
                        const isHot = new Date(lead.date) > new Date(Date.now() - 24 * 60 * 60 * 1000);
                        return (
                            <tr
                                key={lead.id}
                                className="border-t border-brand-border/50 hover:bg-brand-bg/60 transition-colors cursor-pointer group"
                                onClick={() => onEditLead(lead)}
                            >
                                <td className="px-4 py-3 text-brand-text-secondary text-xs !border-0">{(currentPage - 1) * itemsPerPage + idx + 1}</td>
                                <td className="px-4 py-3 !border-0">
                                    <div className="flex items-center gap-2">
                                        <div className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold text-white flex-shrink-0" style={{ backgroundColor: sc.color }}>
                                            {lead.name.split(' ').map(n => n[0]).slice(0, 2).join('').toUpperCase()}
                                        </div>
                                        <div className="min-w-0">
                                            <p className="font-semibold text-brand-text-light text-sm truncate max-w-[160px] flex items-center gap-1.5">
                                                <span className="truncate">{lead.name}</span>
                                                {isHot && <span className="px-1.5 py-0.5 text-[9px] font-bold rounded bg-orange-100 text-orange-700 shrink-0" title="Baru 24 jam">Baru</span>}
                                            </p>
                                            {lead.notes && <p className="text-xs text-brand-text-secondary truncate max-w-[160px]">{lead.notes}</p>}
                                        </div>
                                    </div>
                                </td>
                                <td className="px-4 py-3 hidden sm:table-cell !border-0">
                                    {lead.whatsapp ? (
                                        <a
                                            href={`https://wa.me/${cleanPhoneNumber(lead.whatsapp)}`}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            onClick={e => e.stopPropagation()}
                                            className="btn-box-wa px-2 py-1 text-xs inline-flex items-center gap-1"
                                        >
                                            <WhatsappIcon className="w-3 h-3" />
                                            {lead.whatsapp}
                                        </a>
                                    ) : (
                                        <span className="text-brand-text-secondary text-xs">—</span>
                                    )}
                                </td>
                                <td className="px-4 py-3 hidden md:table-cell !border-0">
                                    {lead.location ? (
                                        <span className="flex items-center gap-1 text-xs text-brand-text-primary">
                                            <MapPinIcon className="w-3 h-3 text-brand-accent flex-shrink-0" />
                                            {lead.location}
                                        </span>
                                    ) : <span className="text-brand-text-secondary text-xs">—</span>}
                                </td>
                                <td className="px-4 py-3 hidden lg:table-cell !border-0">
                                    <span className="flex items-center gap-1.5 text-xs text-brand-text-primary">
                                        <span style={{ color: sourceColors[lead.contactChannel] }}>
                                            {getContactChannelIcon(lead.contactChannel)}
                                        </span>
                                        {lead.contactChannel}
                                    </span>
                                </td>
                                <td className="px-4 py-3 hidden lg:table-cell !border-0">
                                    <span className="text-xs text-brand-text-primary">{new Date(lead.date).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })}</span>
                                </td>
                                <td className="px-4 py-3 hidden xl:table-cell !border-0">
                                    {lead.eventDate ? (
                                        <span className="flex items-center gap-1 text-xs text-brand-text-primary">
                                            <CalendarIcon className="w-3 h-3 text-brand-accent flex-shrink-0" />
                                            {new Date(lead.eventDate).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })}
                                        </span>
                                    ) : <span className="text-brand-text-secondary text-xs">—</span>}
                                </td>
                                <td className="px-4 py-3 !border-0">
                                    <span className="inline-flex items-center px-2.5 py-1 rounded-full text-[10px] font-bold text-white whitespace-nowrap" style={{ backgroundColor: sc.color }}>
                                        {sc.title}
                                    </span>
                                </td>
                                <td className="px-4 py-3 !border-0" onClick={e => e.stopPropagation()}>
                                    <div className="flex items-center justify-end gap-1.5">
                                        {lead.status === LeadStatus.DISCUSSION && (
                                            <>
                                                <button
                                                    onClick={() => onShareLead('package', lead)}
                                                    className="hidden sm:inline-flex items-center gap-1 rounded-lg bg-[#25D366] px-2.5 py-1.5 text-[10px] font-bold text-white shadow-sm transition hover:bg-[#1EBF5A]"
                                                    title="Kirim Package WA"
                                                >
                                                    <WhatsappIcon className="w-3 h-3" />
                                                    <span>Pkg</span>
                                                </button>
                                                <button
                                                    onClick={() => onNextStatus(lead.id, lead.status)}
                                                    className="hidden sm:inline-flex items-center gap-1 rounded-lg bg-[#5D87FF] px-2.5 py-1.5 text-[10px] font-bold text-white shadow-sm transition hover:bg-[#4570EA]"
                                                    title="Pindah ke Follow Up"
                                                >
                                                    <span>FU</span>
                                                    <ChevronRightIcon className="w-3 h-3" />
                                                </button>
                                            </>
                                        )}
                                        {lead.status === LeadStatus.FOLLOW_UP && (
                                            <>
                                                <button
                                                    onClick={() => onShareLead('booking', lead)}
                                                    className="hidden sm:inline-flex items-center gap-1 rounded-lg bg-[#25D366] px-2.5 py-1.5 text-[10px] font-bold text-white shadow-sm transition hover:bg-[#1EBF5A]"
                                                    title="Kirim Form Booking WA"
                                                >
                                                    <WhatsappIcon className="w-3 h-3" />
                                                    <span>Booking</span>
                                                </button>
                                                <button
                                                    onClick={() => onConvertLead(lead)}
                                                    className="hidden sm:inline-flex items-center gap-1 rounded-lg bg-[#14A76C] px-2.5 py-1.5 text-[10px] font-bold text-white shadow-sm transition hover:bg-[#118E5C]"
                                                    title="Konversi"
                                                >
                                                    <CheckCircleIcon className="w-3 h-3" />
                                                    <span>Konversi</span>
                                                </button>
                                            </>
                                        )}
                                        <button
                                            onClick={() => onEditLead(lead)}
                                            className="inline-flex h-7 w-7 items-center justify-center rounded-md border border-[#D8E1F0] bg-white text-[#42526B] shadow-sm transition hover:border-[#BFD1F9] hover:text-[#2348C7]"
                                            title="Edit"
                                        >
                                            <PencilIcon className="w-3.5 h-3.5" />
                                        </button>
                                        <button
                                            onClick={() => onDeleteLead(lead.id)}
                                            className="inline-flex h-7 w-7 items-center justify-center rounded-md bg-[#EA5A47] text-white shadow-sm transition hover:bg-[#D94F3C]"
                                            title="Hapus"
                                        >
                                            <Trash2Icon className="w-3.5 h-3.5 text-white" />
                                        </button>
                                    </div>
                                </td>
                            </tr>
                        );
                    })}
                </tbody>
            </table>
        </div>
        <TablePagination
            currentPage={currentPage}
            totalItems={leadPageTotal}
            itemsPerPage={itemsPerPage}
            onPageChange={onPageChange}
            onItemsPerPageChange={onItemsPerPageChange}
            label="calon pengantin"
            pageSizeOptions={[10, 20]}
        />
    </div>
);
