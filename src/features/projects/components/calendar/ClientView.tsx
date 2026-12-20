import React, { useMemo } from 'react';
import { Client, Profile, Project } from '../../../../types';
import { CalendarIcon, ChevronRightIcon, ClockIcon, UsersIcon } from '../../../../constants';
import { getEventColor } from '../../utils/calendarHelpers';
import { ClientAvatar } from './ClientAvatar';

export interface ClientViewProps {
    projects: Project[];
    clients: Client[];
    profile: Profile;
    onEventClick: (event: Project) => void;
}

export const ClientView: React.FC<ClientViewProps> = ({ projects, clients, profile, onEventClick }) => {
    const clientStats = useMemo(() => {
        const stats = new Map<string, { client: Client | null; clientName: string; events: Project[] }>();

        projects.forEach(p => {
            if (!p.clientId || p.clientId === 'INTERNAL') return;

            if (!stats.has(p.clientId)) {
                const client = clients.find(c => c.id === p.clientId) || null;
                stats.set(p.clientId, {
                    client,
                    clientName: client?.name || p.clientName || 'Unknown Client',
                    events: [],
                });
            }

            const stat = stats.get(p.clientId)!;
            stat.events.push(p);
        });

        return Array.from(stats.values()).sort((a, b) => a.clientName.localeCompare(b.clientName));
    }, [projects, clients]);

    return (
        <div className="p-4 md:p-6 lg:p-8 w-full max-w-7xl mx-auto custom-scrollbar overflow-y-auto h-full">
            <h2 className="text-xl font-bold text-brand-text-light mb-6">Pusat Informasi Pengantin</h2>

            {clientStats.length === 0 ? (
                <div className="text-center text-brand-text-secondary py-20 bg-brand-surface/40 rounded-2xl border border-brand-border/40">
                    <UsersIcon className="w-12 h-12 mx-auto mb-4 opacity-50" />
                    <p>Belum ada jadwal pekerjaan untuk pengantin saat ini.</p>
                </div>
            ) : (
                <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
                    {clientStats.map((stat, idx) => (
                        <div key={stat.client?.id || idx} className="glass-card p-5 rounded-2xl border border-brand-border/40 shadow-sm flex flex-col animate-fade-in group hover:shadow-md transition-shadow">
                            <div className="flex items-start justify-between mb-4">
                                <div className="flex items-center gap-3">
                                    <ClientAvatar client={stat.client} name={stat.clientName} className="w-12 h-12 text-lg border border-brand-accent/20" />
                                    <div>
                                        <h3 className="font-bold text-brand-text-light text-lg">{stat.clientName}</h3>
                                        <p className="text-xs text-brand-text-secondary">{stat.events.length} Pekerjaan Jadwal</p>
                                    </div>
                                </div>
                            </div>

                            <div className="flex-1 flex flex-col">
                                <h4 className="text-xs font-semibold text-brand-text-secondary mb-3 uppercase tracking-wider">Daftar Jadwal</h4>
                                <div className="space-y-2 flex-1 max-h-48 overflow-y-auto custom-scrollbar pr-1">
                                    {stat.events.sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime()).map(event => (
                                        <div
                                            key={event.id}
                                            onClick={() => onEventClick(event)}
                                            className="p-3 rounded-xl bg-white/60 hover:bg-white border border-brand-border/40 cursor-pointer transition-colors flex items-center justify-between group/item"
                                            style={{ borderLeftColor: getEventColor(event, profile), borderLeftWidth: '4px' }}
                                        >
                                            <div className="min-w-0 flex-1">
                                                <p className="font-semibold text-sm text-brand-text-light truncate">{event.projectName}</p>
                                                <div className="flex items-center gap-2 mt-1">
                                                    <span className="text-[10px] text-brand-text-secondary flex items-center gap-1">
                                                        <CalendarIcon className="w-3 h-3" />
                                                        {new Date(event.date).toLocaleDateString('id-ID', { day: 'numeric', month: 'short' })}
                                                    </span>
                                                    {event.startTime && (
                                                        <span className="text-[10px] text-brand-text-secondary flex items-center gap-1">
                                                            <ClockIcon className="w-3 h-3" />
                                                            {event.startTime}
                                                        </span>
                                                    )}
                                                </div>
                                            </div>
                                            <ChevronRightIcon className="w-4 h-4 text-brand-text-secondary opacity-0 group-hover/item:opacity-100 transition-opacity" />
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};
