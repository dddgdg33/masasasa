import React, { useState } from 'react';
import { Client, Profile, Project } from '../../../../types';
import {
    getCompactEventTitle,
    getEventColor,
    getEventColumnLayout,
    getEventTiming,
    hours,
    weekdays,
} from '../../utils/calendarHelpers';
import { AgendaView } from './AgendaView';
import { SmartHoverTooltip } from './CalendarTooltipAndSkeleton';
import { ClientAvatar } from './ClientAvatar';

interface WeekViewProps {
    currentDate: Date;
    eventsByDate: Map<string, Project[]>;
    profile: Profile;
    clients: Client[];
    isLoading?: boolean;
    onDayClick: (date: Date) => void;
    onEventClick: (event: Project) => void;
}

const getEventPosition = (event: Project) => {
    const { start, end } = getEventTiming(event);
    return {
        top: start,
        height: end - start,
    };
};

export const WeekView: React.FC<WeekViewProps> = ({
    currentDate,
    eventsByDate,
    profile,
    clients,
    onDayClick,
    onEventClick,
}) => {
    const weekStart = new Date(currentDate);
    const [hoveredEvent, setHoveredEvent] = useState<{ event: Project; pos: { x: number; y: number } } | null>(null);
    weekStart.setDate(currentDate.getDate() - currentDate.getDay());

    const weekDays = Array.from({ length: 7 }, (_, i) => {
        const day = new Date(weekStart);
        day.setDate(weekStart.getDate() + i);
        return day;
    });
    const weekAgendaByDate = weekDays
        .map(day => {
            const events = [...(eventsByDate.get(day.toDateString()) || [])].sort((a, b) =>
                (a.startTime || '').localeCompare(b.startTime || ''),
            );
            return [day.toDateString(), events] as [string, Project[]];
        })
        .filter(([, events]) => events.length > 0);

    return (
        <div className="flex flex-col h-full overflow-hidden">
            <div className="hidden sm:flex sm:flex-1 sm:min-h-0 sm:flex-col sm:overflow-hidden">
                <div className="grid grid-cols-8 border-b border-brand-border/40 bg-white/70 backdrop-blur-md sticky top-0 z-10 shadow-sm">
                    <div className="p-1 sm:p-2 text-[10px] sm:text-xs font-semibold text-brand-text-secondary border-r border-brand-border/40 flex items-center justify-center text-center">
                        Waktu
                    </div>
                    {weekDays.map((day, i) => {
                        const isToday = day.toDateString() === new Date().toDateString();
                        return (
                            <div key={i} className={`p-1 sm:p-2 text-center border-r border-brand-border/40 ${isToday ? 'bg-brand-accent/5 backdrop-blur-sm' : 'bg-white/40'}`}>
                                <div className="text-[10px] sm:text-xs font-medium text-brand-text-secondary">{weekdays[day.getDay()]}</div>
                                <div className={`text-sm sm:text-lg font-bold mt-0.5 sm:mt-1 mx-auto w-6 h-6 sm:w-8 sm:h-8 flex items-center justify-center rounded-full ${isToday ? 'bg-brand-accent text-white shadow-md' : 'text-brand-text-light'}`}>
                                    {day.getDate()}
                                </div>
                            </div>
                        );
                    })}
                </div>

                <div className="flex-1 overflow-y-auto overflow-x-auto custom-scrollbar bg-brand-surface/30">
                    <div className="grid grid-cols-8 relative" style={{ minHeight: '1440px', minWidth: '600px' }}>
                        <div className="border-r border-brand-border/40 bg-white/40 backdrop-blur-sm shadow-sm z-10 relative">
                            {hours.map(hour => (
                                <div key={hour} className="h-[60px] border-b border-brand-border/40 px-1 sm:px-2 py-1.5 text-[10px] sm:text-xs font-medium text-brand-text-secondary text-center">
                                    {hour}
                                </div>
                            ))}
                        </div>

                        {weekDays.map((day, dayIndex) => {
                            const events = eventsByDate.get(day.toDateString()) || [];
                            const eventColumns = getEventColumnLayout(events);
                            const isToday = day.toDateString() === new Date().toDateString();

                            return (
                                <div
                                    key={dayIndex}
                                    className={`relative border-r border-brand-border ${isToday ? 'bg-brand-accent/5' : ''}`}
                                    onClick={() => onDayClick(day)}
                                >
                                    {hours.map((_, i) => (
                                        <div key={i} className="h-[60px] border-b border-brand-border hover:bg-brand-input/50 active:bg-brand-input cursor-pointer transition-colors"></div>
                                    ))}

                                    <div className="absolute inset-0 pointer-events-none">
                                        {events.map(event => {
                                            const { top, height } = getEventPosition(event);
                                            const column = eventColumns.get(event.id) || { index: 0, count: 1 };
                                            const bgColor = getEventColor(event, profile);
                                            const client = clients.find(item => item.id === event.clientId);
                                            const compactTitle = column.count > 1 ? getCompactEventTitle(event) : event.projectName;
                                            const shortEvent = height <= 44;

                                            return (
                                                <div
                                                    key={event.id}
                                                    onClick={(e) => {
                                                        e.stopPropagation();
                                                        setHoveredEvent(null);
                                                        onEventClick(event);
                                                    }}
                                                    onMouseEnter={(e) => setHoveredEvent({ event, pos: { x: e.clientX, y: e.clientY } })}
                                                    onMouseMove={(e) => setHoveredEvent({ event, pos: { x: e.clientX, y: e.clientY } })}
                                                    onMouseLeave={() => setHoveredEvent(null)}
                                                    className="absolute rounded-md p-0.5 sm:p-1 cursor-pointer pointer-events-auto overflow-hidden text-white hover:opacity-95 active:scale-[0.99] transition-all shadow-sm"
                                                    title={`${event.projectName} (${event.startTime || 'Sepanjang hari'}${event.endTime ? `–${event.endTime}` : ''})`}
                                                    style={{
                                                        top: `${top + 2}px`,
                                                        height: `${Math.max(height - 4, 20)}px`,
                                                        left: `calc(${(column.index * 100) / column.count}% + 4px)`,
                                                        right: `calc(${((column.count - column.index - 1) * 100) / column.count}% + 4px)`,
                                                        backgroundColor: bgColor,
                                                    }}
                                                >
                                                    <div className="min-w-0 text-[9px] sm:text-xs font-semibold truncate leading-tight">
                                                        {shortEvent && event.startTime ? `${event.startTime} ` : ''}
                                                        {compactTitle}
                                                    </div>
                                                    {column.count === 1 && !shortEvent && (
                                                        <div className="min-w-0 text-[8px] sm:text-[10px] truncate opacity-90 leading-tight flex items-center gap-1">
                                                            {event.clientId !== 'INTERNAL' && <ClientAvatar client={client} name={event.clientName || 'Pengantin'} className="w-4 h-4" />}
                                                            <span className="min-w-0 truncate">{event.clientId === 'INTERNAL' ? event.projectType : (event.clientName || '')}</span>
                                                        </div>
                                                    )}
                                                    {column.count > 1 && !shortEvent && (
                                                        <div className="text-[8px] sm:text-[10px] truncate leading-tight">
                                                            {event.startTime}
                                                            {event.endTime ? `–${event.endTime}` : ''}
                                                        </div>
                                                    )}
                                                    {column.count === 1 && (
                                                        <div className="hidden text-[8px] sm:text-[10px] truncate leading-tight xl:block">{event.startTime}</div>
                                                    )}
                                                </div>
                                            );
                                        })}
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>
            </div>
            <div className="sm:hidden flex-1 min-h-0 overflow-y-auto custom-scrollbar">
                <AgendaView
                    agendaByDate={weekAgendaByDate}
                    profile={profile}
                    clients={clients}
                    onEventClick={onEventClick}
                    emptyMessage="Tidak ada acara pada minggu ini."
                />
            </div>
            {hoveredEvent && <SmartHoverTooltip event={hoveredEvent.event} profile={profile} position={hoveredEvent.pos} />}
        </div>
    );
};
