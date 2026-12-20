import React, { useState } from 'react';
import { Client, Profile, Project } from '../../../../types';
import { formatLocalDateKey as formatLocalDate } from '../../../../utils/formatters';
import BottomSheet from '../../../../shared/ui/BottomSheet';
import { getEventColor, weekdays } from '../../utils/calendarHelpers';
import { CalendarSkeleton, SmartHoverTooltip } from './CalendarTooltipAndSkeleton';
import { ClientAvatar } from './ClientAvatar';

interface MonthViewProps {
    currentDate: Date;
    daysInMonth: Date[];
    eventsByDate: Map<string, Project[]>;
    profile: Profile;
    clients: Client[];
    isLoading?: boolean;
    onDayClick: (date: Date) => void;
    onEventClick: (event: Project) => void;
    onEventDrop?: (eventId: string, newDate: string) => void;
}

export const MonthView: React.FC<MonthViewProps> = ({
    currentDate,
    daysInMonth,
    eventsByDate,
    profile,
    clients,
    isLoading,
    onDayClick,
    onEventClick,
    onEventDrop,
}) => {
    const [hoveredEvent, setHoveredEvent] = useState<{ event: Project; pos: { x: number; y: number } } | null>(null);
    const [dragOverDate, setDragOverDate] = useState<string | null>(null);
    const [draggingId, setDraggingId] = useState<string | null>(null);
    const [selectedDateEvents, setSelectedDateEvents] = useState<{ date: Date; events: Project[] } | null>(null);
    const monthAgenda = daysInMonth
        .filter(day => day.getMonth() === currentDate.getMonth() && day.getFullYear() === currentDate.getFullYear())
        .flatMap(date => (eventsByDate.get(date.toDateString()) || []).map(event => ({ date, event })));

    return (
        <>
            <div className="grid grid-cols-7 flex-none lg:flex-grow lg:h-full calendar-grid bg-brand-surface/30 relative">
                {isLoading && <CalendarSkeleton />}
                {weekdays.map(day => (
                    <div key={day} className="text-center py-3 text-xs font-semibold text-brand-text-secondary border-b border-l border-brand-border/40 bg-white/50 backdrop-blur-sm">
                        {day}
                    </div>
                ))}
                {daysInMonth.map((day, i) => {
                    const isCurrentMonth = day.getMonth() === currentDate.getMonth();
                    const isToday = day.toDateString() === new Date().toDateString();
                    const events = eventsByDate.get(day.toDateString()) || [];
                    const dateStr = formatLocalDate(day);
                    const isDragOver = dragOverDate === day.toDateString();
                    const visibleEvents = events.slice(0, 3);
                    const hasMore = events.length > 3;

                    return (
                        <div
                            key={i}
                            tabIndex={0}
                            aria-label={day.toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
                            aria-pressed={day.toDateString() === currentDate.toDateString()}
                            onClick={() => setSelectedDateEvents({ date: day, events })}
                            onKeyDown={(e) => {
                                if (e.key === 'Enter' || e.key === ' ') {
                                    e.preventDefault();
                                    setSelectedDateEvents({ date: day, events });
                                }
                            }}
                            onDragOver={(e) => {
                                e.preventDefault();
                                setDragOverDate(day.toDateString());
                            }}
                            onDragLeave={() => setDragOverDate(null)}
                            onDrop={(e) => {
                                e.preventDefault();
                                setDragOverDate(null);
                                const id = e.dataTransfer.getData('eventId');
                                if (id && onEventDrop) onEventDrop(id, dateStr);
                            }}
                            className={`relative border-b border-l border-brand-border/40 p-1 sm:p-2 flex flex-col h-20 sm:h-24 lg:h-32 focus-visible:outline focus-visible:outline-2 focus-visible:outline-brand-accent ${
                                isCurrentMonth ? 'bg-white/40' : 'bg-brand-bg/40 backdrop-blur-sm opacity-60'
                            } cursor-pointer transition-colors group ${
                                isDragOver ? 'ring-2 ring-inset ring-brand-accent bg-brand-accent/10 scale-[1.02]' : 'hover:bg-white'
                            }`}
                        >
                            <span
                                className={`text-xs font-semibold self-start mb-0.5 sm:mb-1.5 w-5 h-5 sm:w-6 sm:h-6 flex items-center justify-center rounded-full transition-colors ${
                                    isCurrentMonth ? 'text-brand-text-light group-hover:bg-brand-input' : 'text-brand-text-secondary/50'
                                } ${isToday ? '!bg-brand-accent text-white shadow-md' : ''}`}
                            >
                                {day.getDate()}
                            </span>
                            <div className="flex-grow space-y-0.5 sm:space-y-1.5 overflow-hidden custom-scrollbar pr-0.5">
                                {visibleEvents.map(event => {
                                    const bgColor = getEventColor(event, profile);
                                    const client = clients.find(item => item.id === event.clientId);
                                    const isInternal = event.clientId === 'INTERNAL';
                                    const isDragging = draggingId === event.id;
                                    return (
                                        <div
                                            key={event.id}
                                            draggable={isInternal}
                                            onDragStart={(e) => {
                                                if (!isInternal) {
                                                    e.preventDefault();
                                                    return;
                                                }
                                                e.dataTransfer.setData('eventId', event.id);
                                                e.dataTransfer.effectAllowed = 'move';
                                                setDraggingId(event.id);
                                                setHoveredEvent(null);
                                            }}
                                            onDragEnd={() => setDraggingId(null)}
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                setHoveredEvent(null);
                                                onEventClick(event);
                                            }}
                                            onMouseEnter={(e) => {
                                                if (!draggingId) setHoveredEvent({ event, pos: { x: e.clientX, y: e.clientY } });
                                            }}
                                            onMouseMove={(e) => {
                                                if (!draggingId) setHoveredEvent({ event, pos: { x: e.clientX, y: e.clientY } });
                                            }}
                                            onMouseLeave={() => setHoveredEvent(null)}
                                            className={`text-[8px] sm:text-xs p-0.5 sm:p-1.5 rounded text-white truncate leading-none sm:leading-tight shadow-sm transition-all ${
                                                isInternal ? 'cursor-grab active:cursor-grabbing' : 'cursor-pointer'
                                            } ${isDragging ? 'opacity-40 scale-95' : 'hover:opacity-90 active:scale-[0.98]'}`}
                                            style={{ backgroundColor: bgColor }}
                                            title={isInternal ? 'Drag untuk pindahkan' : undefined}
                                        >
                                            <div className="flex items-center gap-1 min-w-0">
                                                {!isInternal && <ClientAvatar client={client} name={event.clientName || 'Pengantin'} className="hidden w-4 h-4 sm:flex" />}
                                                <p className="min-w-0 flex-1 text-[8px] sm:text-xs font-semibold truncate tracking-tight">{event.projectName}</p>
                                            </div>
                                        </div>
                                    );
                                })}
                                {hasMore && (
                                    <button
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            setSelectedDateEvents({ date: day, events });
                                        }}
                                        className="text-[8px] sm:text-[10px] bg-brand-bg px-1 py-0.5 rounded text-brand-text-secondary hover:bg-brand-input w-full text-center leading-none sm:leading-normal"
                                    >
                                        +{events.length - 3} lagi
                                    </button>
                                )}
                            </div>
                        </div>
                    );
                })}
                {hoveredEvent && <SmartHoverTooltip event={hoveredEvent.event} profile={profile} position={hoveredEvent.pos} />}
                {selectedDateEvents && (
                    <BottomSheet
                        isOpen={!!selectedDateEvents}
                        onClose={() => setSelectedDateEvents(null)}
                        title={(() => {
                            const d = selectedDateEvents.date;
                            const wd = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
                            const mo = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
                            return `${wd[d.getDay()]} ${d.getDate()} ${mo[d.getMonth()]} ${d.getFullYear()}`;
                        })()}
                    >
                        <div className="space-y-4 p-4">
                            {selectedDateEvents.events.length === 0 ? (
                                <div className="text-center space-y-3 py-6">
                                    <p className="text-sm text-brand-text-secondary">Tidak ada acara pada hari ini.</p>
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
                            ) : (
                                selectedDateEvents.events.map(event => {
                                    const bgColor = getEventColor(event, profile);
                                    const isInternal = event.clientId === 'INTERNAL';
                                    const client = clients.find(item => item.id === event.clientId);
                                    return (
                                        <div
                                            key={event.id}
                                            role="button"
                                            tabIndex={0}
                                            onClick={() => {
                                                setSelectedDateEvents(null);
                                                onEventClick(event);
                                            }}
                                            onKeyDown={e => {
                                                if (e.key === 'Enter' || e.key === ' ') {
                                                    e.preventDefault();
                                                    setSelectedDateEvents(null);
                                                    onEventClick(event);
                                                }
                                            }}
                                            className="calendar-event-entry p-4 rounded-xl border border-brand-border/40 bg-white/50 hover:bg-white transition-colors space-y-2 cursor-pointer focus-visible:outline focus-visible:outline-2 focus-visible:outline-brand-accent"
                                            style={{ borderLeft: `4px solid ${bgColor}` }}
                                        >
                                            <div className="flex items-center gap-3 min-w-0">
                                                <ClientAvatar
                                                    client={isInternal ? undefined : client}
                                                    name={isInternal ? 'Internal' : (event.clientName || 'Pengantin')}
                                                    className="w-10 h-10 text-xs"
                                                />
                                                <h4 className="font-bold text-brand-text-light break-words">{event.projectName}</h4>
                                            </div>
                                            <p className="text-xs text-brand-text-secondary">
                                                {event.startTime || 'Sepanjang hari'}
                                                {event.endTime ? ` - ${event.endTime}` : ''}
                                                {' · '}
                                                {event.clientId === 'INTERNAL' ? event.projectType : (event.clientName || '')}
                                            </p>
                                            {event.location && (
                                                <p className="text-xs text-brand-text-secondary">
                                                    <span className="font-semibold">Lokasi: </span>
                                                    {event.location}
                                                </p>
                                            )}
                                            {event.notes && (
                                                <div className="text-xs text-brand-text-secondary">
                                                    <span className="font-semibold">Agenda: </span>
                                                    {event.notes}
                                                </div>
                                            )}
                                        </div>
                                    );
                                })
                            )}
                        </div>
                    </BottomSheet>
                )}
            </div>
            <section className="mx-3 my-4 overflow-hidden rounded-xl border border-brand-border/50 bg-brand-surface sm:mx-4">
                <div className="flex items-center justify-between gap-3 border-b border-brand-border/50 px-3 py-3 sm:px-4">
                    <div>
                        <h3 className="text-sm font-bold text-brand-text-primary">Agenda Bulan Ini</h3>
                        <p className="mt-0.5 text-[11px] text-brand-text-secondary">{monthAgenda.length} agenda</p>
                    </div>
                </div>
                {monthAgenda.length === 0 ? (
                    <p className="px-4 py-5 text-center text-xs text-brand-text-secondary">Belum ada agenda pada bulan ini.</p>
                ) : (
                    <div className="grid grid-cols-1 gap-2 p-3 sm:grid-cols-2 sm:p-4">
                        {monthAgenda.map(({ date, event }) => {
                            const eventColor = getEventColor(event, profile);
                            return (
                                <button
                                    key={`${event.id}-${formatLocalDate(date)}`}
                                    type="button"
                                    onClick={() => onEventClick(event)}
                                    title={`${event.projectName} · ${date.toLocaleDateString('id-ID')}`}
                                    className="flex w-full min-w-0 items-center gap-2.5 rounded-lg border border-brand-border/50 bg-white p-2 text-left transition-colors hover:border-brand-accent/30 hover:bg-brand-bg/40 sm:gap-3 sm:p-3"
                                    style={{ borderLeft: `3px solid ${eventColor}` }}
                                >
                                    <span
                                        className="flex h-10 w-11 shrink-0 flex-col items-center justify-center rounded-md"
                                        style={{ backgroundColor: `${eventColor}18`, color: eventColor }}
                                    >
                                        <span className="text-xs font-bold leading-tight">{date.getDate()}</span>
                                        <span className="text-[9px] font-semibold uppercase leading-tight">{date.toLocaleDateString('id-ID', { weekday: 'short' })}</span>
                                    </span>
                                    <span className="min-w-0 flex-1">
                                        <span className="block truncate text-xs font-bold text-brand-text-primary">{event.projectName}</span>
                                        <span className="mt-1 block truncate text-[10px] text-brand-text-secondary">
                                            {event.startTime || 'Sepanjang hari'}
                                            {event.endTime ? ` - ${event.endTime}` : ''}
                                            {' · '}
                                            {event.location?.trim() || (event.clientId === 'INTERNAL' ? event.projectType : (event.clientName || 'Pengantin'))}
                                        </span>
                                    </span>
                                </button>
                            );
                        })}
                    </div>
                )}
            </section>
        </>
    );
};
