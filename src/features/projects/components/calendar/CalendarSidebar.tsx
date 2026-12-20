import React, { useState, useMemo, useEffect } from 'react';
import { Search } from 'lucide-react';
import { Profile } from '../../../../types';
import { getInitials } from '../../../../utils/formatters';
import { ChevronLeftIcon, ChevronRightIcon, PlusIcon } from '../../../../constants';
import { eventTypeColors } from '../../utils/calendarHelpers';

export interface CalendarSidebarProps {
    profile: Profile;
    isClientProjectVisible: boolean;
    visibleEventTypes: Set<string> | null;
    selectedClientId: string | null;
    clientsThisMonth: { id: string; name: string }[];
    stats: { totalProjects: number; totalInternal: number; totalClients: number };
    searchTerm: string;
    onSearchChange: (value: string) => void;
    onAddEvent: () => void;
    onClientFilterChange: (isVisible: boolean) => void;
    onEventTypeFilterChange: (eventType: string) => void;
    onClientSelect: (clientId: string | null) => void;
    currentDate: Date;
    onDateSelect: (date: Date) => void;
}

export const CalendarSidebar: React.FC<CalendarSidebarProps> = ({
    profile,
    isClientProjectVisible,
    visibleEventTypes,
    selectedClientId,
    clientsThisMonth,
    stats,
    searchTerm,
    onSearchChange,
    onAddEvent,
    onClientFilterChange,
    onEventTypeFilterChange,
    onClientSelect,
    currentDate,
    onDateSelect,
}) => {
    // Mini Calendar Logic
    const [miniDate, setMiniDate] = useState(new Date(currentDate));

    // Sync mini calendar when main calendar changes externally
    useEffect(() => {
        setMiniDate(new Date(currentDate));
    }, [currentDate]);

    const handlePrevMonth = () => {
        setMiniDate(prev => new Date(prev.getFullYear(), prev.getMonth() - 1, 1));
    };

    const handleNextMonth = () => {
        setMiniDate(prev => new Date(prev.getFullYear(), prev.getMonth() + 1, 1));
    };

    const daysInMiniMonth = useMemo(() => {
        const days = [];
        const firstDay = new Date(miniDate.getFullYear(), miniDate.getMonth(), 1);
        const lastDay = new Date(miniDate.getFullYear(), miniDate.getMonth() + 1, 0);

        const startDate = new Date(firstDay);
        startDate.setDate(startDate.getDate() - startDate.getDay());

        const endDate = new Date(lastDay);
        endDate.setDate(endDate.getDate() + (6 - endDate.getDay()));

        const d = new Date(startDate);
        while (d <= endDate) {
            days.push(new Date(d));
            d.setDate(d.getDate() + 1);
        }
        return days;
    }, [miniDate]);

    return (
        <div className="w-72 xl:w-80 border-r border-brand-border/40 p-5 flex flex-col hidden lg:flex overflow-y-auto bg-brand-surface/20 backdrop-blur-sm custom-scrollbar">
            <div className="flex items-center gap-3 mb-6 p-3 bg-white/40 rounded-2xl border border-brand-border/30 shadow-sm animate-fade-in">
                <div className="w-10 h-10 rounded-full bg-brand-accent/10 flex items-center justify-center font-bold text-brand-accent shadow-inner">
                    {getInitials(profile.fullName)}
                </div>
                <div className="min-w-0">
                    <p className="font-semibold text-sm text-brand-text-light truncate">{profile.fullName?.split(' ')[0] || 'User'}</p>
                    <p className="text-xs text-brand-text-secondary truncate">{profile.email}</p>
                </div>
            </div>
            <button onClick={onAddEvent} className="button-primary w-full mb-6 inline-flex items-center justify-center gap-2 shadow-sm">
                <PlusIcon className="w-5 h-5" />
                Buat Agenda Baru
            </button>

            {/* Mini Calendar Start */}
            <div className="mb-6 p-4 glass-card rounded-2xl border border-brand-border/40 shadow-sm animate-fade-in">
                <div className="flex justify-between items-center mb-4">
                    <button onClick={handlePrevMonth} className="p-1.5 rounded-full hover:bg-brand-input transition-colors text-brand-text-secondary"><ChevronLeftIcon className="w-4 h-4" /></button>
                    <h3 className="text-xs font-semibold text-brand-text-light">{miniDate.toLocaleDateString('id-ID', { month: 'long', year: 'numeric' })}</h3>
                    <button onClick={handleNextMonth} className="p-1.5 rounded-full hover:bg-brand-input transition-colors text-brand-text-secondary"><ChevronRightIcon className="w-4 h-4" /></button>
                </div>
                <div className="grid grid-cols-7 gap-1 text-center mb-2">
                    {['M', 'S', 'S', 'R', 'K', 'J', 'S'].map((d, i) => (
                        <div key={i} className="text-[10px] font-semibold text-brand-text-secondary">{d}</div>
                    ))}
                </div>
                <div className="grid grid-cols-7 gap-1 text-center">
                    {daysInMiniMonth.map((day, i) => {
                        const isCurrentMonth = day.getMonth() === miniDate.getMonth();
                        const isToday = day.toDateString() === new Date().toDateString();
                        const isSelectedDate = day.toDateString() === currentDate.toDateString();

                        return (
                            <button
                                key={i}
                                onClick={() => onDateSelect(day)}
                                className={`w-7 h-7 mx-auto rounded-full text-xs font-medium flex items-center justify-center transition-all
                                ${!isCurrentMonth ? 'text-brand-text-secondary/30 hover:bg-white/40' :
                                        isSelectedDate ? 'bg-brand-accent text-white shadow-md scale-110 z-10' :
                                            isToday ? 'bg-brand-accent/20 text-brand-accent font-bold hover:bg-brand-accent/30' :
                                                'text-brand-text-light hover:bg-white/60 hover:shadow-sm'}`}
                            >
                                {day.getDate()}
                            </button>
                        );
                    })}
                </div>
            </div>
            {/* Mini Calendar End */}

            <div className="mb-6 p-4 glass-card rounded-2xl space-y-3 border border-brand-border/40 shadow-sm">
                <h3 className="text-[10px] font-bold text-brand-text-secondary uppercase tracking-wider">Statistik Bulan Ini</h3>
                <div className="grid grid-cols-3 gap-2 text-center">
                    <div className="p-2 rounded-xl bg-white/50 border border-brand-border/20">
                        <p className="text-xl font-bold text-brand-accent leading-tight">{stats.totalProjects}</p>
                        <p className="text-[9px] font-medium text-brand-text-secondary uppercase tracking-wider mt-0.5">Acara Agenda</p>
                    </div>
                    <div className="p-2 rounded-xl bg-white/50 border border-brand-border/20">
                        <p className="text-xl font-bold text-brand-accent leading-tight">{stats.totalInternal}</p>
                        <p className="text-[9px] font-medium text-brand-text-secondary uppercase tracking-wider mt-0.5">Internal</p>
                    </div>
                    <div className="p-2 rounded-xl bg-white/50 border border-brand-border/20">
                        <p className="text-xl font-bold text-brand-accent leading-tight">{stats.totalClients}</p>
                        <p className="text-[9px] font-medium text-brand-text-secondary uppercase tracking-wider mt-0.5">Pengantin</p>
                    </div>
                </div>
            </div>

            {clientsThisMonth.length > 0 && (
                <div className="mb-4">
                    <h3 className="text-xs font-semibold text-brand-text-secondary uppercase tracking-wider mb-2">Pengantin Bulan Ini</h3>
                    <select value={selectedClientId || ''} onChange={(e) => onClientSelect(e.target.value || null)} className="input-field w-full text-sm py-2">
                        <option value="">Semua Pengantin</option>
                        {clientsThisMonth.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                    </select>
                    <p className="text-[10px] text-brand-text-secondary mt-1">Filter Acara Agenda berdasarkan pengantin</p>
                </div>
            )}

            <label className="mb-4 flex items-center gap-2 rounded-xl border border-brand-border/60 bg-white px-3 py-2.5">
                <Search className="h-4 w-4 shrink-0 text-brand-text-secondary" />
                <input type="search" aria-label="Cari acara kalender" value={searchTerm} onChange={e => onSearchChange(e.target.value)} placeholder="Cari acara, pengantin, lokasi" className="min-w-0 flex-1 bg-transparent text-sm outline-none" />
            </label>
            <h3 className="text-xs font-semibold text-brand-text-secondary uppercase tracking-wider mb-2">Filter Tampilan</h3>
            <div className="space-y-1">
                <label className="flex items-center p-2 rounded-lg hover:bg-brand-bg cursor-pointer">
                    <input type="checkbox" className="h-4 w-4 rounded flex-shrink-0 transition-colors" checked={isClientProjectVisible} onChange={(e) => onClientFilterChange(e.target.checked)} style={{ accentColor: '#ef4444' }} />
                    <span className="ml-2 text-sm font-medium text-brand-text-light">Acara Agenda Pengantin</span>
                </label>
                {(profile.eventTypes || []).map(type => (
                    <label key={type} className="flex items-center p-2 rounded-lg hover:bg-brand-bg cursor-pointer">
                        <input type="checkbox" className="h-4 w-4 rounded flex-shrink-0 transition-colors" checked={visibleEventTypes === null || visibleEventTypes.has(type)} onChange={() => onEventTypeFilterChange(type)} style={{ accentColor: eventTypeColors[type] || '#94a3b8' }} />
                        <span className="w-2 h-2 rounded-full ml-2" style={{ backgroundColor: eventTypeColors[type] || '#94a3b8' }}></span>
                        <span className="ml-2 text-sm font-medium text-brand-text-light">{type}</span>
                    </label>
                ))}
            </div>
        </div>
    );
};
