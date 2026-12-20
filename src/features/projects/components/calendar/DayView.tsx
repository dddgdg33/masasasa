import React from 'react';
import { Client, Profile, Project } from '../../../../types';
import { MapPinIcon } from '../../../../constants';
import {
    getCompactEventTitle,
    getEventColor,
    getEventColumnLayout,
    getEventTiming,
    hours,
    weekdaysFull,
} from '../../utils/calendarHelpers';
import { ClientAvatar } from './ClientAvatar';

interface DayViewProps {
    currentDate: Date;
    eventsByDate: Map<string, Project[]>;
    profile: Profile;
    clients: Client[];
    onEventClick: (event: Project) => void;
}

const getEventPosition = (event: Project) => {
    const { start, end } = getEventTiming(event);
    return {
        top: start,
        height: end - start,
    };
};

export const DayView: React.FC<DayViewProps> = ({
    currentDate,
    eventsByDate,
    profile,
    clients,
    onEventClick,
}) => {
    const events = eventsByDate.get(currentDate.toDateString()) || [];
    const eventColumns = getEventColumnLayout(events);
    const isToday = currentDate.toDateString() === new Date().toDateString();

    return (
        <div className="flex flex-col h-full overflow-hidden">
            <div className="border-b border-brand-border/40 bg-white/70 backdrop-blur-md p-3 sm:p-5 sticky top-0 z-10 shadow-sm">
                <div className="text-center flex flex-col items-center">
                    <div className="text-xs sm:text-sm font-semibold text-brand-text-secondary uppercase tracking-wider">
                        {weekdaysFull[currentDate.getDay()]}
                    </div>
                    <div className={`text-2xl sm:text-4xl font-black mt-2 mb-1 flex items-center justify-center rounded-full ${isToday ? 'w-12 h-12 sm:w-16 sm:h-16 bg-brand-accent text-white shadow-lg' : 'text-brand-text-light'}`}>
                        {currentDate.getDate()}
                    </div>
                    <div className="text-xs sm:text-sm font-medium text-brand-text-secondary">
                        {currentDate.toLocaleDateString('id-ID', { month: 'long', year: 'numeric' })}
                    </div>
                </div>
            </div>

            <div className="flex-1 overflow-y-auto custom-scrollbar bg-brand-surface/30">
                <div className="flex relative" style={{ minHeight: '1440px' }}>
                    <div className="w-12 sm:w-20 border-r border-brand-border/40 flex-shrink-0 bg-white/40 backdrop-blur-sm z-10">
                        {hours.map(hour => (
                            <div key={hour} className="h-[60px] border-b border-brand-border/40 px-1 sm:px-3 py-1.5 text-[10px] sm:text-xs font-medium text-brand-text-secondary text-right">
                                {hour}
                            </div>
                        ))}
                    </div>

                    <div className="flex-1 relative">
                        {hours.map((_, i) => (
                            <div key={i} className="h-[60px] border-b border-brand-border hover:bg-brand-input/50 active:bg-brand-input transition-colors"></div>
                        ))}

                        <div className="absolute inset-0">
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
                                        onClick={() => onEventClick(event)}
                                        className={`absolute overflow-hidden rounded-lg cursor-pointer text-white hover:opacity-95 active:scale-[0.99] transition-all shadow-md ${column.count > 1 ? 'p-1 sm:p-1.5' : 'p-1.5 sm:p-2'}`}
                                        title={`${event.projectName} (${event.startTime || 'Sepanjang hari'}${event.endTime ? `–${event.endTime}` : ''})`}
                                        style={{
                                            top: `${top + 2}px`,
                                            height: `${Math.max(height - 4, 20)}px`,
                                            left: `calc(${(column.index * 100) / column.count}% + 4px)`,
                                            right: `calc(${((column.count - column.index - 1) * 100) / column.count}% + 4px)`,
                                            backgroundColor: bgColor,
                                        }}
                                    >
                                        <div className="min-w-0 font-semibold text-xs sm:text-sm mb-0.5 sm:mb-1 truncate">
                                            {shortEvent && event.startTime ? `${event.startTime} ` : ''}
                                            {compactTitle}
                                        </div>
                                        {column.count === 1 && !shortEvent && (event.clientName || event.clientId === 'INTERNAL') && (
                                            <div className="min-w-0 text-[10px] sm:text-xs opacity-90 truncate flex items-center gap-1">
                                                {event.clientId !== 'INTERNAL' && <ClientAvatar client={client} name={event.clientName || 'Pengantin'} className="w-4 h-4" />}
                                                <span className="min-w-0 truncate">{event.clientId === 'INTERNAL' ? event.projectType : event.clientName}</span>
                                            </div>
                                        )}
                                        {!shortEvent && (
                                            <div className="truncate text-[10px] sm:text-xs opacity-90">
                                                {event.startTime || 'Sepanjang hari'}
                                                {event.endTime ? ` - ${event.endTime}` : ''}
                                            </div>
                                        )}
                                        {column.count === 1 && event.location && height > 50 && (
                                            <div className="text-[10px] sm:text-xs opacity-90 mt-1 flex items-center gap-1 truncate">
                                                <MapPinIcon className="w-3 h-3 flex-shrink-0" />
                                                <span className="truncate">{event.location}</span>
                                            </div>
                                        )}
                                        {column.count === 1 && event.notes && height > 90 && (
                                            <div className="text-[10px] sm:text-xs opacity-75 mt-2 line-clamp-2">{event.notes}</div>
                                        )}
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};
