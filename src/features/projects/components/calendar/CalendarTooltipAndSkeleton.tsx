import React from 'react';
import { Profile, Project } from '../../../../types';
import { ClockIcon, MapPinIcon } from '../../../../constants';
import { getEventColor } from '../../utils/calendarHelpers';

interface HoverTooltipProps {
    event: Project;
    profile: Profile;
    position: { x: number; y: number } | null;
}

export const SmartHoverTooltip: React.FC<HoverTooltipProps> = ({ event, profile, position }) => {
    if (!position || !event) return null;

    const bgColor = getEventColor(event, profile);
    const subtitle = event.clientId === 'INTERNAL' ? event.projectType : (event.clientName || '');

    const leftOffset = position.x > window.innerWidth - 300 ? position.x - 280 : position.x + 10;
    const topOffset = position.y > window.innerHeight - 200 ? position.y - 180 : position.y + 10;

    return (
        <div
            className="fixed z-50 w-64 p-3 bg-brand-surface/90 backdrop-blur-xl border border-brand-border/40 rounded-xl shadow-[0_8px_30px_rgb(0,0,0,0.12)] pointer-events-none animate-fade-in"
            style={{ left: leftOffset, top: topOffset }}
        >
            <div className="flex items-center gap-2 mb-2">
                <div className="w-3 h-3 rounded-full shadow-sm" style={{ backgroundColor: bgColor }}></div>
                <span className="text-[10px] font-bold text-brand-text-secondary uppercase tracking-wider">{event.projectType}</span>
            </div>
            <h4 className="font-bold text-sm text-brand-text-light mb-0.5 leading-tight">{event.projectName}</h4>
            {subtitle && <p className="text-xs font-medium text-brand-text-secondary mb-2">{subtitle}</p>}

            <div className="space-y-1.5 mt-3 pt-2 border-t border-brand-border/40">
                <div className="flex items-start gap-2 text-xs">
                    <ClockIcon className="w-3.5 h-3.5 text-brand-text-secondary mt-0.5" />
                    <span className="text-brand-text-light">{event.startTime ? `${event.startTime} - ${event.endTime || '...'}` : 'Sepanjang hari'}</span>
                </div>
                {event.location && (
                    <div className="flex items-start gap-2 text-xs">
                        <MapPinIcon className="w-3.5 h-3.5 text-brand-text-secondary mt-0.5" />
                        <span className="text-brand-text-light truncate">{event.location}</span>
                    </div>
                )}
            </div>
        </div>
    );
};

export const CalendarSkeleton: React.FC = () => (
    <div className="absolute inset-0 z-30 bg-brand-surface/50 backdrop-blur-[2px] flex items-center justify-center animate-pulse rounded-2xl">
        <div className="flex gap-2">
            <div className="w-3 h-3 rounded-full bg-brand-accent/40 animate-bounce" style={{ animationDelay: '0ms' }}></div>
            <div className="w-3 h-3 rounded-full bg-brand-accent/60 animate-bounce" style={{ animationDelay: '150ms' }}></div>
            <div className="w-3 h-3 rounded-full bg-brand-accent/80 animate-bounce" style={{ animationDelay: '300ms' }}></div>
        </div>
    </div>
);
