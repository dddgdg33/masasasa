import React from 'react';
import { Client, Profile, Project } from '../../../../types';
import { getEventColor } from '../../utils/calendarHelpers';

interface AgendaViewProps {
    agendaByDate: [string, Project[]][];
    profile: Profile;
    clients: Client[];
    onEventClick: (event: Project) => void;
    emptyMessage?: string;
}

export const AgendaView: React.FC<AgendaViewProps> = ({
    agendaByDate,
    profile,
    clients,
    onEventClick,
    emptyMessage = 'Tidak ada acara pada bulan ini.',
}) => (
    <div className="mx-auto max-w-5xl space-y-6 p-3 custom-scrollbar overflow-x-hidden sm:p-5 lg:p-7">
        {agendaByDate.map(([dateString, eventsOnDate]) => {
            const date = new Date(dateString);
            const dateLabel = date.toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
            return (
                <section key={dateString} className="animate-fade-in">
                    <h3 className="sticky top-0 z-10 mb-3 border-b border-brand-border bg-brand-surface py-2 text-sm font-bold text-brand-text-primary">{dateLabel}</h3>
                    <div className="space-y-3">
                        {eventsOnDate.map(event => {
                            const eventDate = event.date ? new Date(`${event.date.slice(0, 10)}T00:00:00`) : date;
                            const today = new Date();
                            today.setHours(0, 0, 0, 0);
                            const daysAway = Math.ceil((eventDate.getTime() - today.getTime()) / 86400000);
                            const countdown = daysAway === 0 ? 'Hari Ini' : daysAway > 0 ? `${daysAway} Hari Lagi` : 'Selesai';
                            const client = clients.find(item => item.id === event.clientId);
                            const eventColor = getEventColor(event, profile);
                            const eventType = event.projectType || 'Acara';
                            const secondary = event.clientId === 'INTERNAL'
                                ? event.location || eventType
                                : [client?.name || event.clientName || 'Pengantin', event.location].filter(Boolean).join(' · ');
                            return (
                                <button
                                    key={event.id}
                                    type="button"
                                    onClick={() => onEventClick(event)}
                                    className="group flex w-full min-w-0 items-center gap-3 rounded-xl border border-brand-border bg-white p-3 text-left shadow-sm transition-colors hover:border-brand-accent sm:gap-4 sm:p-3.5"
                                >
                                    <span className="flex h-12 w-12 shrink-0 flex-col items-center justify-center rounded-xl text-white" style={{ backgroundColor: eventColor }}>
                                        <span className="text-[10px] font-bold uppercase leading-tight">{eventDate.toLocaleDateString('id-ID', { month: 'short' })}</span>
                                        <span className="text-xl font-extrabold leading-tight">{eventDate.getDate()}</span>
                                    </span>
                                    <span className="min-w-0 flex-1">
                                        <span className="block truncate text-sm font-bold text-brand-text-primary group-hover:text-brand-accent">{event.projectName}</span>
                                        <span className="mt-1 flex min-w-0 items-center gap-1.5 truncate text-[10px] font-semibold uppercase text-brand-text-secondary">
                                            <span className="shrink-0">{eventType}</span>
                                            {secondary && <span className="truncate font-medium normal-case">· {secondary}</span>}
                                        </span>
                                        {event.startTime && <span className="mt-1 block text-[10px] text-brand-text-secondary">{event.startTime}{event.endTime ? ` – ${event.endTime}` : ''}</span>}
                                    </span>
                                    <span className="flex shrink-0 flex-col items-end gap-1">
                                        <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold text-white ${daysAway < 0 ? 'bg-slate-600' : daysAway === 0 ? 'bg-red-600' : 'bg-blue-600'}`}>{countdown}</span>
                                        <span className="max-w-24 truncate rounded-full bg-slate-600 px-2 py-0.5 text-[10px] font-medium text-white">{event.status || 'Terjadwal'}</span>
                                    </span>
                                </button>
                            );
                        })}
                    </div>
                </section>
            );
        })}
        {agendaByDate.length === 0 && <p className="py-16 text-center text-sm text-brand-text-secondary">{emptyMessage}</p>}
    </div>
);
