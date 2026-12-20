import React, { useEffect, useState } from 'react';
import { Client, Profile, Project } from '../../../../types';
import { formatLocalDateKey as formatLocalDate } from '../../../../utils/formatters';
import BottomSheet from '../../../../shared/ui/BottomSheet';
import { getEventColor } from '../../utils/calendarHelpers';
import { ClientAvatar } from './ClientAvatar';

export interface YearViewProps {
    selectedYear: number;
    eventsByDate: Map<string, Project[]>;
    profile: Profile;
    clients: Client[];
    onDayClick: (date: Date) => void;
    onEventClick: (event: Project) => void;
}

export const YearView: React.FC<YearViewProps> = ({ selectedYear, eventsByDate, profile, clients, onDayClick, onEventClick }) => {
    const [selectedDateEvents, setSelectedDateEvents] = useState<{ date: Date; events: Project[] } | null>(null);
    const [dateFrom, setDateFrom] = useState('');
    const [dateTo, setDateTo] = useState('');
    const monthNames = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];

    useEffect(() => {
        setDateFrom('');
        setDateTo('');
    }, [selectedYear]);

    const getMonthEvents = (month: number) => {
        const events: Project[] = [];
        const firstDay = new Date(selectedYear, month, 1);
        const lastDay = new Date(selectedYear, month + 1, 0);

        for (let d = new Date(firstDay); d <= lastDay; d.setDate(d.getDate() + 1)) {
            const dateKey = formatLocalDate(d);
            if ((dateFrom && dateKey < dateFrom) || (dateTo && dateKey > dateTo)) continue;
            const dayEvents = eventsByDate.get(d.toDateString()) || [];
            events.push(...dayEvents);
        }

        return events;
    };

    return (
        <div className="p-4 md:p-6 lg:p-8 w-full max-w-7xl mx-auto custom-scrollbar overflow-y-auto h-full">
            <h2 className="text-2xl font-bold text-brand-text-light mb-6">Kalender Tahun {selectedYear}</h2>

            <div className="mb-5 rounded-xl border border-brand-border/50 bg-brand-bg/40 p-3 sm:p-4">
                <div className="mb-2 flex items-center justify-between gap-2">
                    <h3 className="text-xs font-bold text-brand-text-primary">Filter rentang tanggal</h3>
                    {(dateFrom || dateTo) && (
                        <button
                            type="button"
                            onClick={() => { setDateFrom(''); setDateTo(''); }}
                            className="text-xs font-semibold text-brand-accent hover:underline"
                        >
                            Reset
                        </button>
                    )}
                </div>
                <div className="grid grid-cols-2 gap-2 sm:max-w-md">
                    <label className="space-y-1 text-[10px] font-medium text-brand-text-secondary">
                        Dari
                        <input
                            type="date"
                            value={dateFrom}
                            min={`${selectedYear}-01-01`}
                            max={dateTo || `${selectedYear}-12-31`}
                            onChange={event => setDateFrom(event.target.value)}
                            className="input-field min-h-10 w-full px-2 py-2 text-xs"
                        />
                    </label>
                    <label className="space-y-1 text-[10px] font-medium text-brand-text-secondary">
                        Sampai
                        <input
                            type="date"
                            value={dateTo}
                            min={dateFrom || `${selectedYear}-01-01`}
                            max={`${selectedYear}-12-31`}
                            onChange={event => setDateTo(event.target.value)}
                            className="input-field min-h-10 w-full px-2 py-2 text-xs"
                        />
                    </label>
                </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {monthNames.map((monthName, monthIndex) => {
                    const monthEvents = getMonthEvents(monthIndex);
                    const eventCount = monthEvents.length;

                    return (
                        <div
                            key={monthIndex}
                            className="bg-brand-surface rounded-2xl border border-brand-border/40 p-5 min-h-[280px] flex flex-col"
                        >
                            <div className="flex items-center justify-between mb-4">
                                <h3 className="font-bold text-brand-text-light text-lg">{monthName}</h3>
                                <span className="px-3 py-1.5 text-xs font-semibold rounded-full bg-brand-accent/15 text-brand-accent">
                                    {eventCount} acara
                                </span>
                            </div>

                            {/* Mini calendar preview */}
                            <div className="mb-4 flex-grow">
                                <div className="grid grid-cols-7 gap-1 text-center mb-2">
                                    {['M', 'S', 'S', 'R', 'K', 'J', 'S'].map((d, i) => (
                                        <div key={i} className="text-[9px] font-semibold text-brand-text-secondary">{d}</div>
                                    ))}
                                </div>
                                <div className="grid grid-cols-7 gap-1 text-center">
                                    {(() => {
                                        const firstDay = new Date(selectedYear, monthIndex, 1);
                                        const lastDay = new Date(selectedYear, monthIndex + 1, 0);
                                        const startDate = new Date(firstDay);
                                        startDate.setDate(startDate.getDate() - startDate.getDay());
                                        const endDate = new Date(lastDay);
                                        endDate.setDate(endDate.getDate() + (6 - endDate.getDay()));

                                        const days = [];
                                        const d = new Date(startDate);
                                        while (d <= endDate) {
                                            days.push(new Date(d));
                                            d.setDate(d.getDate() + 1);
                                        }

                                        return days.map((day, i) => {
                                            const isCurrentMonth = day.getMonth() === monthIndex;
                                            const isToday = day.toDateString() === new Date().toDateString();
                                            const hasEvent = eventsByDate.has(day.toDateString());

                                            return (
                                                <button
                                                    key={i}
                                                    type="button"
                                                    aria-label={`Tanggal ${day.toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}`}
                                                    onClick={(event) => {
                                                        event.stopPropagation();
                                                        setSelectedDateEvents({ date: day, events: eventsByDate.get(day.toDateString()) || [] });
                                                    }}
                                                    className={`w-6 h-6 mx-auto rounded-full text-[10px] font-medium flex items-center justify-center transition-colors
                                                    ${hasEvent ? 'bg-brand-accent text-white shadow-sm' :
                                                            !isCurrentMonth ? 'bg-white text-brand-text-secondary/20' :
                                                                isToday ? 'bg-white text-brand-text-light ring-1 ring-brand-border' :
                                                                    'bg-white text-brand-text-light hover:bg-brand-input'
                                                        }`}
                                                >
                                                    {day.getDate()}
                                                </button>
                                            );
                                        });
                                    })()}
                                </div>
                            </div>

                            {/* Preview events */}
                            {eventCount > 0 && (
                                <div className="space-y-2 mt-auto">
                                    {monthEvents.map(event => {
                                        const bgColor = getEventColor(event, profile);
                                        const eventDate = event.date ? new Date(`${event.date.slice(0, 10)}T00:00:00`) : null;
                                        return (
                                            <div
                                                key={event.id}
                                                onClick={(e) => { e.stopPropagation(); onEventClick(event); }}
                                                className="flex min-w-0 items-center gap-2 text-[9px] sm:text-[11px] p-1.5 sm:p-2 rounded text-white cursor-pointer hover:opacity-90 transition-colors"
                                                style={{ backgroundColor: bgColor }}
                                            >
                                                {eventDate && <span className="shrink-0 font-semibold">{eventDate.toLocaleDateString('id-ID', { day: 'numeric', month: 'short' })}</span>}
                                                <span className="min-w-0 truncate">{event.projectName}</span>
                                            </div>
                                        );
                                    })}
                                </div>
                            )}

                            {eventCount === 0 && (
                                <div className="text-center py-4 text-xs text-brand-text-secondary/50 mt-auto">
                                    Tidak ada acara
                                </div>
                            )}
                        </div>
                    );
                })}
            </div>
            {selectedDateEvents && (
                <BottomSheet
                    isOpen={!!selectedDateEvents}
                    onClose={() => setSelectedDateEvents(null)}
                    title={selectedDateEvents.date.toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
                >
                    <div className="space-y-3 p-4">
                        {selectedDateEvents.events.length === 0 ? (
                            <div className="space-y-3 py-5 text-center">
                                <p className="text-sm text-brand-text-secondary">Tidak ada acara pada tanggal ini.</p>
                                <button
                                    type="button"
                                    className="button-primary"
                                    onClick={() => {
                                        const date = selectedDateEvents.date;
                                        setSelectedDateEvents(null);
                                        onDayClick(date);
                                    }}
                                >
                                    Tambah acara
                                </button>
                            </div>
                        ) : selectedDateEvents.events.map(event => (
                            <button
                                key={event.id}
                                type="button"
                                onClick={() => {
                                    setSelectedDateEvents(null);
                                    onEventClick(event);
                                }}
                                className="flex w-full items-center gap-3 rounded-xl border border-brand-border/40 bg-white/60 p-3 text-left hover:bg-white"
                                style={{ borderLeft: `4px solid ${getEventColor(event, profile)}` }}
                            >
                                <ClientAvatar
                                    client={event.clientId === 'INTERNAL' ? undefined : clients.find(client => client.id === event.clientId)}
                                    name={event.clientId === 'INTERNAL' ? 'Internal' : (event.clientName || 'Pengantin')}
                                    className="h-9 w-9 shrink-0 text-[10px]"
                                />
                                <span className="min-w-0 flex-1">
                                    <span className="block break-words text-sm font-bold text-brand-text-light">{event.projectName}</span>
                                    <span className="block text-xs text-brand-text-secondary">
                                        {event.startTime || 'Sepanjang hari'}{event.endTime ? ` - ${event.endTime}` : ''}
                                        {' · '}{event.clientId === 'INTERNAL' ? event.projectType : (event.clientName || 'Pengantin')}
                                    </span>
                                </span>
                            </button>
                        ))}
                    </div>
                </BottomSheet>
            )}
        </div>
    );
};
