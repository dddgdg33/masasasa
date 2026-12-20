import React from 'react';
import { Search } from 'lucide-react';
import { Profile, Project } from '../../../../types';
import { ChevronRightIcon, MapPinIcon } from '../../../../constants';
import { formatCurrency } from '../../../../utils/formatters';
import BottomSheet from '../../../../shared/ui/BottomSheet';
import Modal from '../../../../shared/ui/Modal';
import { eventTypeColors, getEventColor } from '../../utils/calendarHelpers';

interface CalendarMobileFilterSheetProps {
    isOpen: boolean;
    onClose: () => void;
    searchTerm: string;
    onSearchChange: (value: string) => void;
    isClientProjectVisible: boolean;
    visibleEventTypes: Set<string> | null;
    selectedClientId: string | null;
    clientsThisMonth: { id: string; name: string }[];
    profile: Profile;
    onFilterChange: (filterType: 'client' | 'event', value: boolean | string) => void;
    onClientSelect: (clientId: string | null) => void;
    onReset: () => void;
}

export const CalendarMobileFilterSheet: React.FC<CalendarMobileFilterSheetProps> = ({
    isOpen,
    onClose,
    searchTerm,
    onSearchChange,
    isClientProjectVisible,
    visibleEventTypes,
    selectedClientId,
    clientsThisMonth,
    profile,
    onFilterChange,
    onClientSelect,
    onReset,
}) => (
    <BottomSheet
        isOpen={isOpen}
        onClose={onClose}
        title="Filter kalender"
        snapPoints={[60, 90]}
    >
        <div className="space-y-5">
            <label className="flex items-center gap-2 rounded-xl border border-brand-border/60 bg-white px-3 py-2.5">
                <Search className="h-4 w-4 shrink-0 text-brand-text-secondary" />
                <input
                    type="search"
                    aria-label="Cari acara kalender"
                    value={searchTerm}
                    onChange={e => onSearchChange(e.target.value)}
                    placeholder="Cari acara, pengantin, lokasi"
                    className="min-w-0 flex-1 bg-transparent text-sm outline-none"
                />
            </label>
            <section className="space-y-2">
                <h4 className="text-xs font-bold uppercase tracking-wide text-brand-text-secondary">Sumber acara</h4>
                <label className="flex min-h-11 items-center gap-3 rounded-xl border border-brand-border/60 bg-white px-3 py-2 text-sm font-medium text-brand-text-light">
                    <input
                        type="checkbox"
                        checked={isClientProjectVisible}
                        onChange={e => onFilterChange('client', e.target.checked)}
                        className="h-4 w-4 accent-brand-accent"
                    />
                    Acara pengantin
                </label>
                {clientsThisMonth.length > 0 && (
                    <select
                        aria-label="Filter berdasarkan pengantin"
                        value={selectedClientId || ''}
                        onChange={e => onClientSelect(e.target.value || null)}
                        className="input-field w-full rounded-xl text-sm"
                    >
                        <option value="">Semua pengantin</option>
                        {clientsThisMonth.map(client => (
                            <option key={client.id} value={client.id}>{client.name}</option>
                        ))}
                    </select>
                )}
            </section>
            <section className="space-y-2">
                <h4 className="text-xs font-bold uppercase tracking-wide text-brand-text-secondary">Jenis acara internal</h4>
                {(profile.eventTypes || []).length > 0 ? (
                    (profile.eventTypes || []).map(type => (
                        <label key={type} className="flex min-h-11 items-center gap-3 rounded-xl border border-brand-border/60 bg-white px-3 py-2 text-sm font-medium text-brand-text-light">
                            <input
                                type="checkbox"
                                checked={visibleEventTypes === null || visibleEventTypes.has(type)}
                                onChange={() => onFilterChange('event', type)}
                                className="h-4 w-4 accent-brand-accent"
                            />
                            <span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ backgroundColor: eventTypeColors[type] || '#94a3b8' }} />
                            {type}
                        </label>
                    ))
                ) : (
                    <p className="text-sm text-brand-text-secondary">Belum ada jenis acara internal.</p>
                )}
            </section>
            <button
                type="button"
                onClick={onReset}
                className="w-full rounded-xl border border-brand-border px-4 py-3 text-sm font-semibold text-brand-text-secondary hover:bg-brand-bg"
            >
                Reset filter
            </button>
        </div>
    </BottomSheet>
);

interface CalendarStatAndInfoModalsProps {
    selectedStatModal: 'events' | 'internal' | 'clients' | null;
    onCloseStatModal: () => void;
    isInfoModalOpen: boolean;
    onCloseInfoModal: () => void;
    stats: {
        totalProjects: number;
        totalInternal: number;
        totalClients: number;
    };
    monthEvents: Project[];
    monthProjectEvents: Project[];
    internalMonthEvents: Project[];
    visibleClientsThisMonth: { id: string; name: string }[];
    profile: Profile;
    onSelectEvent: (event: Project) => void;
    onNavigateToClient: (clientId: string) => void;
}

export const CalendarStatAndInfoModals: React.FC<CalendarStatAndInfoModalsProps> = ({
    selectedStatModal,
    onCloseStatModal,
    isInfoModalOpen,
    onCloseInfoModal,
    stats,
    monthEvents,
    monthProjectEvents,
    internalMonthEvents,
    visibleClientsThisMonth,
    profile,
    onSelectEvent,
    onNavigateToClient,
}) => (
    <>
        <Modal isOpen={selectedStatModal === 'events'} onClose={onCloseStatModal} title="Detail Acara Agenda">
            <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4 mb-4">
                    <div className="p-4 bg-white/50 rounded-xl border border-brand-border/40">
                        <p className="text-2xl font-bold text-brand-accent">{stats.totalProjects}</p>
                        <p className="text-xs text-brand-text-secondary uppercase tracking-wider mt-1">Total Acara</p>
                    </div>
                    <div className="p-4 bg-white/50 rounded-xl border border-brand-border/40">
                        <p className="text-2xl font-bold text-brand-accent">
                            {formatCurrency(monthProjectEvents.reduce((sum, event) => sum + (event.totalCost || 0), 0))}
                        </p>
                        <p className="text-xs text-brand-text-secondary uppercase tracking-wider mt-1">Total Revenue</p>
                    </div>
                </div>

                <h4 className="font-semibold text-brand-text-light mb-3">Acara Bulan Ini</h4>
                <div className="space-y-2 max-h-64 overflow-y-auto custom-scrollbar">
                    {monthEvents.length === 0 ? (
                        <p className="text-sm text-brand-text-secondary italic text-center py-4">Tidak ada acara bulan ini.</p>
                    ) : (
                        [...monthEvents]
                            .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
                            .map(event => {
                                const bgColor = getEventColor(event, profile);
                                return (
                                    <div
                                        key={event.id}
                                        onClick={() => {
                                            onCloseStatModal();
                                            onSelectEvent(event);
                                        }}
                                        className="p-3 rounded-xl bg-white/50 border border-brand-border/40 cursor-pointer hover:bg-white transition-colors"
                                        style={{ borderLeft: `4px solid ${bgColor}` }}
                                    >
                                        <div className="flex items-start justify-between">
                                            <div className="flex-1">
                                                <p className="font-semibold text-brand-text-light text-sm">{event.projectName}</p>
                                                <p className="text-xs text-brand-text-secondary mt-1">
                                                    {new Date(event.date).toLocaleDateString('id-ID', { day: 'numeric', month: 'short' })}
                                                    {event.startTime && ` • ${event.startTime}`}
                                                </p>
                                                {event.location && (
                                                    <p className="text-xs text-brand-text-secondary mt-1 flex items-center gap-1">
                                                        <MapPinIcon className="w-3 h-3" />
                                                        {event.location}
                                                    </p>
                                                )}
                                            </div>
                                            <ChevronRightIcon className="w-4 h-4 text-brand-text-secondary mt-1" />
                                        </div>
                                    </div>
                                );
                            })
                    )}
                </div>
            </div>
        </Modal>

        <Modal isOpen={selectedStatModal === 'internal'} onClose={onCloseStatModal} title="Detail Acara Internal">
            <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4 mb-4">
                    <div className="p-4 bg-white/50 rounded-xl border border-brand-border/40">
                        <p className="text-2xl font-bold text-brand-accent">{stats.totalInternal}</p>
                        <p className="text-xs text-brand-text-secondary uppercase tracking-wider mt-1">Total Internal</p>
                    </div>
                    <div className="p-4 bg-white/50 rounded-xl border border-brand-border/40">
                        <p className="text-2xl font-bold text-brand-accent">{internalMonthEvents.length}</p>
                        <p className="text-xs text-brand-text-secondary uppercase tracking-wider mt-1">Bulan Ini</p>
                    </div>
                </div>

                <h4 className="font-semibold text-brand-text-light mb-3">Acara Internal Bulan Ini</h4>
                <div className="space-y-2 max-h-64 overflow-y-auto custom-scrollbar">
                    {internalMonthEvents.length === 0 ? (
                        <p className="text-sm text-brand-text-secondary italic text-center py-4">Tidak ada acara internal bulan ini.</p>
                    ) : (
                        [...internalMonthEvents]
                            .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
                            .map(event => {
                                const bgColor = getEventColor(event, profile);
                                return (
                                    <div
                                        key={event.id}
                                        onClick={() => {
                                            onCloseStatModal();
                                            onSelectEvent(event);
                                        }}
                                        className="p-3 rounded-xl bg-white/50 border border-brand-border/40 cursor-pointer hover:bg-white transition-colors"
                                        style={{ borderLeft: `4px solid ${bgColor}` }}
                                    >
                                        <div className="flex items-start justify-between">
                                            <div className="flex-1">
                                                <p className="font-semibold text-brand-text-light text-sm">{event.projectName}</p>
                                                <p className="text-xs text-brand-text-secondary mt-1">
                                                    {new Date(event.date).toLocaleDateString('id-ID', { day: 'numeric', month: 'short' })}
                                                    {event.startTime && ` • ${event.startTime}`}
                                                </p>
                                                {event.location && (
                                                    <p className="text-xs text-brand-text-secondary mt-1 flex items-center gap-1">
                                                        <MapPinIcon className="w-3 h-3" />
                                                        {event.location}
                                                    </p>
                                                )}
                                            </div>
                                            <ChevronRightIcon className="w-4 h-4 text-brand-text-secondary mt-1" />
                                        </div>
                                    </div>
                                );
                            })
                    )}
                </div>
            </div>
        </Modal>

        <Modal isOpen={selectedStatModal === 'clients'} onClose={onCloseStatModal} title="Detail Pengantin">
            <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4 mb-4">
                    <div className="p-4 bg-white/50 rounded-xl border border-brand-border/40">
                        <p className="text-2xl font-bold text-brand-accent">{stats.totalClients}</p>
                        <p className="text-xs text-brand-text-secondary uppercase tracking-wider mt-1">Total Pengantin</p>
                    </div>
                    <div className="p-4 bg-white/50 rounded-xl border border-brand-border/40">
                        <p className="text-2xl font-bold text-brand-accent">
                            {formatCurrency(monthProjectEvents.reduce((sum, event) => sum + (event.totalCost || 0), 0))}
                        </p>
                        <p className="text-xs text-brand-text-secondary uppercase tracking-wider mt-1">Total Revenue</p>
                    </div>
                </div>

                <h4 className="font-semibold text-brand-text-light mb-3">Pengantin Bulan Ini</h4>
                <div className="space-y-2 max-h-64 overflow-y-auto custom-scrollbar">
                    {visibleClientsThisMonth.length === 0 ? (
                        <p className="text-sm text-brand-text-secondary italic text-center py-4">Tidak ada pengantin bulan ini.</p>
                    ) : (
                        visibleClientsThisMonth.map(client => {
                            const clientProjects = monthProjectEvents.filter(p => p.clientId === client.id);
                            return (
                                <div
                                    key={client.id}
                                    onClick={() => {
                                        onCloseStatModal();
                                        onNavigateToClient(client.id);
                                    }}
                                    className="p-3 rounded-xl bg-white/50 border border-brand-border/40 cursor-pointer hover:bg-white transition-colors"
                                >
                                    <div className="flex items-start justify-between">
                                        <div className="flex-1">
                                            <p className="font-semibold text-brand-text-light text-sm">{client.name}</p>
                                            <p className="text-xs text-brand-text-secondary mt-1">{clientProjects.length} Acara</p>
                                        </div>
                                        <ChevronRightIcon className="w-4 h-4 text-brand-text-secondary mt-1" />
                                    </div>
                                </div>
                            );
                        })
                    )}
                </div>
            </div>
        </Modal>

        <Modal isOpen={isInfoModalOpen} onClose={onCloseInfoModal} title="Panduan Halaman Kalender">
            <div className="space-y-4 text-sm text-brand-text-primary max-h-[70vh] overflow-y-auto">
                <p>Halaman Kalender membantu Anda memvisualisasikan semua jadwal penting dalam satu tempat.</p>
                <h4 className="font-semibold text-brand-text-light mt-4">Fitur Tampilan</h4>
                <ul className="list-disc list-inside space-y-1.5">
                    <li><strong>Hari:</strong> Tampilan detail per hari dengan timeline jam.</li>
                    <li><strong>Minggu:</strong> Tampilan mingguan untuk melihat jadwal 7 hari sekaligus.</li>
                    <li><strong>Bulan:</strong> Kalender bulanan tradisional dengan Acara Agenda di tiap tanggal.</li>
                    <li><strong>Agenda:</strong> Daftar acara pada bulan terpilih, dikelompokkan per tanggal.</li>
                </ul>
                <h4 className="font-semibold text-brand-text-light mt-4">Jenis Acara Agenda</h4>
                <ul className="list-disc list-inside space-y-1.5">
                    <li><strong>Acara Agenda Pengantin:</strong> Semua Acara Agenda wedding pengantin tampil otomatis dengan nama pengantin, Package, status bayar, dan lokasi. Klik Acara Agenda untuk lihat detail lengkap dan buka halaman Acara Agenda/Pengantin.</li>
                    <li><strong>Acara Agenda Internal:</strong> Meeting Pengantin, Survey Lokasi, Libur, Workshop, dll. Bisa dibuat dan diedit langsung dari kalender.</li>
                    <li><strong>Deadline Acara Agenda:</strong> Tanggal deadline Acara Agenda tampil otomatis sebagai Acara Agenda terpisah.</li>
                </ul>
                <h4 className="font-semibold text-brand-text-light mt-4">Filter & Statistik</h4>
                <ul className="list-disc list-inside space-y-1.5">
                    <li><strong>Statistik Bulan:</strong> Jumlah Acara Agenda, Acara Agenda internal, dan pengantin unik bulan ini.</li>
                    <li><strong>Filter per Pengantin:</strong> Dropdown untuk fokus pada Acara Agenda satu pengantin tertentu.</li>
                    <li><strong>Filter Tampilan:</strong> Sembunyikan Acara Agenda pengantin atau Acara Agenda internal tertentu (Meeting, Libur, dll).</li>
                </ul>
                <h4 className="font-semibold text-brand-text-light mt-4">Aksi Cepat</h4>
                <ul className="list-disc list-inside space-y-1.5">
                    <li>Klik tanggal kosong → buka form buat Agenda baru pada tanggal tersebut.</li>
                    <li>Klik Acara Agenda → modal detail dengan info pengantin, Package, pembayaran, lokasi, tim.</li>
                    <li><strong>Buka Halaman Acara Agenda</strong> → navigasi langsung ke detail Acara Agenda.</li>
                    <li><strong>Buka Pengantin</strong> → navigasi ke profil pengantin.</li>
                </ul>
            </div>
        </Modal>
    </>
);
