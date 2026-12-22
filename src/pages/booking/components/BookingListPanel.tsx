import React from 'react';
import { BookingStatus, Client, Lead, NavigationAction, Project, ViewType } from '../../../types';
import { MobileExpandableExtra } from '../../../shared/ui/MobileProgressiveDisclosure';
import { PencilIcon, Trash2Icon, WhatsappIcon } from '../../../constants';
import { formatCurrency, formatDateForCsv as formatDate } from '../../../utils/formatters';
import BookingFilterBar from './BookingFilterBar';

export interface BookingEntry {
    lead: Lead;
    project: Project;
}

interface BookingListPanelProps {
    mode: 'new' | 'confirmed' | 'rejected';
    bookings: BookingEntry[];
    totalCount: number;
    clients: Client[];
    searchQuery: string;
    setSearchQuery: (value: string) => void;
    dateFrom: string;
    setDateFrom: (value: string) => void;
    dateTo: string;
    setDateTo: (value: string) => void;
    mobileDateOpen: boolean;
    setMobileDateOpen: React.Dispatch<React.SetStateAction<boolean>>;
    activeBookingFilterCount: number;
    onViewProof: (url: string) => void;
    onEditBooking: (clientId: string) => void;
    onDeleteBooking: (projectId: string, clientName: string) => void;
    onConfirmBooking: (projectId: string, newStatus: BookingStatus) => void;
    onRejectBooking: (projectId: string) => void;
    onOpenWhatsapp: (payload: { project: Project; client: Client }) => void;
    handleNavigation: (view: ViewType, action?: NavigationAction) => void;
}

const BookingListPanel: React.FC<BookingListPanelProps> = ({
    mode,
    bookings,
    totalCount,
    clients,
    searchQuery,
    setSearchQuery,
    dateFrom,
    setDateFrom,
    dateTo,
    setDateTo,
    mobileDateOpen,
    setMobileDateOpen,
    activeBookingFilterCount,
    onViewProof,
    onEditBooking,
    onDeleteBooking,
    onConfirmBooking,
    onRejectBooking,
    onOpenWhatsapp,
    handleNavigation,
}) => {
    const isNewMode = mode === 'new';
    const isConfirmedMode = mode === 'confirmed';

    const panelCopy = {
        new: {
            title: `Booking Baru Menunggu Konfirmasi (${totalCount})`,
            subtitle: 'Verifikasi bukti bayar DP, lalu konfirmasi atau tolak jadwal untuk pengantin.',
            empty: 'Tidak ada booking baru yang cocok dengan filter.',
        },
        confirmed: {
            title: `Riwayat Booking Dikonfirmasi (${totalCount})`,
            subtitle: 'Daftar seluruh booking yang telah aktif dan masuk ke pipeline jadwal produksi.',
            empty: 'Belum ada booking yang dikonfirmasi cocok dengan filter.',
        },
        rejected: {
            title: `Booking Tidak Disetujui (${totalCount})`,
            subtitle: 'Booking yang Anda tolak. Data masih tersimpan dan bisa diedit atau dihapus.',
            empty: 'Belum ada booking yang tidak disetujui.',
        },
    }[mode];

    return (
        <div
            className={
                isNewMode
                    ? 'bg-brand-surface rounded-2xl shadow-lg border border-brand-border space-y-3 p-3 sm:space-y-4 sm:p-6'
                    : 'bg-brand-surface rounded-2xl shadow-lg border border-brand-border space-y-4 p-4 sm:p-6'
            }
        >
            <div
                className={
                    isNewMode
                        ? 'flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-brand-border pb-2.5 sm:pb-4'
                        : 'flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-brand-border pb-4'
                }
            >
                <div>
                    <h3 className={isNewMode ? 'font-semibold text-brand-text-light text-sm sm:text-lg' : 'font-semibold text-brand-text-light text-base sm:text-lg'}>
                        {panelCopy.title}
                    </h3>
                    <p className={isNewMode ? 'text-[10px] text-brand-text-secondary mt-0.5 sm:text-xs' : 'text-xs text-brand-text-secondary mt-0.5'}>
                        {panelCopy.subtitle}
                    </p>
                </div>
            </div>

            <BookingFilterBar
                searchQuery={searchQuery}
                setSearchQuery={setSearchQuery}
                dateFrom={dateFrom}
                setDateFrom={setDateFrom}
                dateTo={dateTo}
                setDateTo={setDateTo}
                mobileDateOpen={mobileDateOpen}
                setMobileDateOpen={setMobileDateOpen}
                activeBookingFilterCount={activeBookingFilterCount}
            />

            <div className="md:hidden space-y-2.5">
                {bookings.map(booking => {
                    const client = isConfirmedMode ? clients.find(c => c.id === booking.project.clientId) : undefined;
                    return (
                        <div key={booking.project.id} className="rounded-xl bg-white/5 border border-brand-border p-3 shadow-sm">
                            <div className="flex items-start justify-between gap-2">
                                <div className="min-w-0">
                                    <p className="font-semibold text-brand-text-light leading-tight text-sm truncate">{booking.project.clientName}</p>
                                    <p className="text-[10px] text-brand-text-secondary mt-0.5 truncate">{booking.project.projectName} • {formatDate(booking.lead.date)}</p>
                                </div>
                                <div className="text-right shrink-0">
                                    <p className="text-xs font-semibold text-brand-accent">{booking.project.packageName}</p>
                                    <p className="text-[10px] font-bold text-green-800">DP: {formatCurrency(booking.project.amountPaid)}</p>
                                </div>
                            </div>
                            <MobileExpandableExtra
                                labelOpen="Lihat Rincian & Aksi"
                                labelClose="Ringkas"
                                headerRight={
                                    isNewMode ? (
                                        <div className="flex items-center gap-1.5">
                                            <button
                                                onClick={() => onRejectBooking(booking.project.id)}
                                                className="button-secondary !text-[10px] !px-2.5 !py-1 !text-brand-danger !border-brand-danger hover:!bg-brand-danger/10"
                                            >
                                                Tidak Disetujui
                                            </button>
                                            <button
                                                onClick={() => onConfirmBooking(booking.project.id, BookingStatus.TERKONFIRMASI)}
                                                className="button-primary !text-[10px] !px-2.5 !py-1"
                                            >
                                                Konfirmasi
                                            </button>
                                        </div>
                                    ) : (
                                        <button
                                            onClick={() => handleNavigation(ViewType.CLIENTS, { type: 'VIEW_CLIENT_DETAILS', id: booking.project.clientId })}
                                            className="btn-box-read !text-[10px] !px-2.5 !py-1"
                                        >
                                            Detail
                                        </button>
                                    )
                                }
                            >
                                <div className="space-y-2">
                                    <div className="grid grid-cols-2 gap-y-1 text-xs">
                                        <span className="text-brand-text-secondary">Jenis & Lokasi</span>
                                        <span className="text-right font-medium">{booking.project.projectType} • {booking.project.location || '-'}</span>
                                        <span className="text-brand-text-secondary">Total Biaya</span>
                                        <span className="text-right font-semibold">{formatCurrency(booking.project.totalCost)}</span>
                                    </div>
                                    <div className="flex items-center justify-end gap-1.5 pt-1">
                                        {!isConfirmedMode && booking.project.dpProofUrl && (
                                            <button onClick={() => onViewProof(booking.project.dpProofUrl!)} className="button-secondary !text-[10px] !px-2.5 !py-1">
                                                Lihat Bukti
                                            </button>
                                        )}
                                        {isConfirmedMode && client && (
                                            <button
                                                onClick={() => onOpenWhatsapp({ project: booking.project, client })}
                                                className="button-secondary !text-[10px] !px-2.5 !py-1 inline-flex items-center gap-1"
                                            >
                                                <WhatsappIcon className="w-3 h-3" /> Chat WA
                                            </button>
                                        )}
                                        <button
                                            onClick={() => onEditBooking(booking.project.clientId)}
                                            className="button-secondary !text-[10px] !px-2.5 !py-1 inline-flex items-center gap-1"
                                        >
                                            <PencilIcon className="w-3 h-3" /> Edit
                                        </button>
                                        <button
                                            onClick={() => onDeleteBooking(booking.project.id, booking.project.clientName)}
                                            className="button-secondary !text-[10px] !px-2.5 !py-1 !text-brand-danger !border-brand-danger hover:!bg-brand-danger/10 inline-flex items-center gap-1"
                                        >
                                            <Trash2Icon className="w-3 h-3" /> Hapus
                                        </button>
                                    </div>
                                </div>
                            </MobileExpandableExtra>
                        </div>
                    );
                })}
                {bookings.length === 0 && (
                    <p className="text-center py-8 text-sm text-brand-text-secondary">{panelCopy.empty}</p>
                )}
            </div>

            <div className="hidden md:block overflow-x-auto">
                <table className="w-full text-sm text-left">
                    <thead className="text-xs text-brand-text-secondary uppercase bg-brand-bg/40">
                        <tr>
                            <th className="px-4 py-3 text-center w-12">No</th>
                            <th className="px-4 py-3">Tanggal Booking</th>
                            <th className="px-4 py-3">Nama Pengantin</th>
                            <th className="px-4 py-3">Nama Acara</th>
                            <th className="px-4 py-3">Jenis Acara</th>
                            <th className="px-4 py-3">Lokasi</th>
                            <th className="px-4 py-3">Package</th>
                            <th className="px-4 py-3 text-right">Total Biaya</th>
                            <th className="px-4 py-3 text-right">DP Dibayar</th>
                            <th className="px-4 py-3 text-center">Bukti Bayar</th>
                            <th className="px-4 py-3 text-center">Aksi</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-brand-border">
                        {bookings.map((booking, index) => {
                            const client = isConfirmedMode ? clients.find(c => c.id === booking.project.clientId) : undefined;
                            return (
                                <tr key={booking.project.id} className="hover:bg-brand-bg/60 transition-colors">
                                    <td className="px-4 py-3 text-center font-medium text-brand-text-secondary">{index + 1}</td>
                                    <td className="px-4 py-3 whitespace-nowrap">{formatDate(booking.lead.date)}</td>
                                    <td className="px-4 py-3 font-semibold text-brand-text-light">{booking.project.clientName}</td>
                                    <td className="px-4 py-3">{booking.project.projectName}</td>
                                    <td className="px-4 py-3">{booking.project.projectType}</td>
                                    <td className="px-4 py-3">{booking.project.location}</td>
                                    <td className="px-4 py-3">{booking.project.packageName}</td>
                                    <td className={`px-4 py-3 text-right ${isNewMode ? '' : 'font-semibold'}`}>{formatCurrency(booking.project.totalCost)}</td>
                                    <td className="px-4 py-3 text-right font-semibold text-green-800">{formatCurrency(booking.project.amountPaid)}</td>
                                    <td className="px-4 py-3 text-center">
                                        {booking.project.dpProofUrl ? (
                                            <button
                                                onClick={() => onViewProof(booking.project.dpProofUrl!)}
                                                className="button-secondary !text-xs !px-3 !py-1.5"
                                            >
                                                Lihat Bukti
                                            </button>
                                        ) : (
                                            <span className="text-brand-text-secondary text-xs">-</span>
                                        )}
                                    </td>
                                    <td className="px-4 py-3 text-center">
                                        <div className="flex items-center justify-center gap-1.5">
                                            <button onClick={() => onEditBooking(booking.project.clientId)} className="p-1.5 text-brand-text-secondary hover:bg-brand-input rounded-lg" title="Edit Booking">
                                                <PencilIcon className="w-4 h-4" />
                                            </button>
                                            <button onClick={() => onDeleteBooking(booking.project.id, booking.project.clientName)} className="p-1.5 text-brand-danger hover:bg-brand-danger/10 rounded-lg" title="Hapus Booking">
                                                <Trash2Icon className="w-4 h-4" />
                                            </button>
                                            {isNewMode ? (
                                                <>
                                                    <button
                                                        onClick={() => onRejectBooking(booking.project.id)}
                                                        className="button-secondary !text-xs !px-3 !py-1.5 !text-brand-danger !border-brand-danger hover:!bg-brand-danger/10"
                                                    >
                                                        Tidak Disetujui
                                                    </button>
                                                    <button
                                                        onClick={() => onConfirmBooking(booking.project.id, BookingStatus.TERKONFIRMASI)}
                                                        className="button-primary !text-xs !px-3 !py-1.5"
                                                    >
                                                        Konfirmasi
                                                    </button>
                                                </>
                                            ) : (
                                                <>
                                                    {isConfirmedMode && client && (
                                                        <button
                                                            onClick={() => onOpenWhatsapp({ project: booking.project, client })}
                                                            className="button-secondary text-xs px-2.5 py-1.5 inline-flex items-center gap-1.5"
                                                            title="Kirim Pesan WhatsApp"
                                                        >
                                                            <WhatsappIcon className="w-3.5 h-3.5" /> Chat WA
                                                        </button>
                                                    )}
                                                    <button
                                                        onClick={() => handleNavigation(ViewType.CLIENTS, { type: 'VIEW_CLIENT_DETAILS', id: booking.project.clientId })}
                                                        className="button-secondary text-xs px-2.5 py-1.5"
                                                    >
                                                        Detail
                                                    </button>
                                                </>
                                            )}
                                        </div>
                                    </td>
                                </tr>
                            );
                        })}
                        {bookings.length === 0 && (
                            <tr>
                                <td colSpan={11} className="text-center py-10 text-brand-text-secondary">{panelCopy.empty}</td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default BookingListPanel;
