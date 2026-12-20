import React from 'react';
import { SlidersHorizontal } from 'lucide-react';
import { ChevronLeftIcon, ChevronRightIcon, PlusIcon } from '../../../../constants';

type CalendarViewMode = 'Day' | 'Week' | 'Month' | 'Year' | 'Agenda' | 'Client';

export interface CalendarHeaderProps {
    currentDate: Date;
    selectedYear: number;
    viewMode: CalendarViewMode;
    stats?: { totalProjects: number; totalInternal: number; totalClients: number };
    onPrev: () => void;
    onNext: () => void;
    onAddEvent: () => void;
    onToday: () => void;
    onViewModeChange: (mode: CalendarViewMode) => void;
    onYearChange: (year: number) => void;
    onInfoClick: () => void;
    onFilterClick: () => void;
    activeFilterCount: number;
    onStatClick: (stat: 'events' | 'internal' | 'clients') => void;
    onPrint?: () => void;
    onExport?: () => void;
    onGoogleSync?: () => void;
}

export const CalendarHeader: React.FC<CalendarHeaderProps> = ({
    currentDate,
    selectedYear,
    viewMode,
    stats,
    onPrev,
    onNext,
    onAddEvent,
    onViewModeChange,
    onYearChange,
    onFilterClick,
    activeFilterCount,
    onStatClick,
    onExport,
}) => {
    const getHeaderTitle = () => {
        if (viewMode === 'Day') {
            return currentDate.toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
        } else if (viewMode === 'Week') {
            const weekStart = new Date(currentDate);
            weekStart.setDate(currentDate.getDate() - currentDate.getDay());
            const weekEnd = new Date(weekStart);
            weekEnd.setDate(weekStart.getDate() + 6);
            const startLabel = weekStart.toLocaleDateString('id-ID', { day: 'numeric', month: 'short' });
            const endLabel = weekEnd.toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' });
            return `${startLabel} - ${endLabel}`;
        } else if (viewMode === 'Year') {
            return `Tahun ${selectedYear}`;
        }
        return currentDate.toLocaleDateString('id-ID', { month: 'long', year: 'numeric' });
    };

    const getMobileTitle = () => {
        if (viewMode === 'Day') {
            return currentDate.toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' });
        } else if (viewMode === 'Week') {
            const weekStart = new Date(currentDate);
            weekStart.setDate(currentDate.getDate() - currentDate.getDay());
            const weekEnd = new Date(weekStart);
            weekEnd.setDate(weekStart.getDate() + 6);
            const startLabel = weekStart.toLocaleDateString('id-ID', { day: 'numeric', month: 'short' });
            const endLabel = weekEnd.toLocaleDateString('id-ID', { day: 'numeric', month: 'short' });
            return `${startLabel} - ${endLabel}`;
        }
        return currentDate.toLocaleDateString('id-ID', { month: 'long', year: 'numeric' });
    };

    const getViewLabel = (view: CalendarViewMode) => ({
        Day: 'Hari',
        Week: 'Minggu',
        Month: 'Bulan',
        Year: 'Tahun',
        Client: 'Pengantin',
        Agenda: 'Agenda',
    })[view];

    return (
        <div className="flex-shrink-0 border-b border-brand-border">
            {/* Mobile Header */}
            <div className="sm:hidden">
                <div className="p-3 flex items-center justify-between gap-2">
                    <div className="flex min-w-0 items-center gap-2">
                        <h2 className="min-w-0 truncate text-sm font-semibold text-brand-text-light">{getMobileTitle()}</h2>
                        <div className="flex flex-shrink-0 items-center gap-1">
                            <button onClick={onPrev} aria-label="Periode sebelumnya" className="w-11 h-11 min-w-[44px] min-h-[44px] rounded-xl border border-brand-border bg-brand-surface hover:bg-brand-input active:bg-brand-input flex items-center justify-center transition-colors"><ChevronLeftIcon className="w-5 h-5 text-brand-text-secondary" /></button>
                            <button onClick={onNext} aria-label="Periode berikutnya" className="w-11 h-11 min-w-[44px] min-h-[44px] rounded-xl border border-brand-border bg-brand-surface hover:bg-brand-input active:bg-brand-input flex items-center justify-center transition-colors"><ChevronRightIcon className="w-5 h-5 text-brand-text-secondary" /></button>
                        </div>
                    </div>
                    <div className="flex flex-shrink-0 items-center gap-2">
                        <button onClick={onAddEvent} className="mobile-touch-target mobile-touch-target-icon button-primary h-11 w-11 min-h-11 min-w-11 p-2" aria-label="Buat Agenda Baru" title="Buat Agenda Baru">
                            <PlusIcon className="h-4 w-4" />
                        </button>
                    </div>
                </div>
                {stats && (
                    <div className="grid grid-cols-3 gap-2 px-3 pb-2 text-center">
                        <button type="button" onClick={() => onStatClick('events')} className="mobile-touch-target min-w-0 rounded-lg py-1 text-center hover:bg-brand-bg">
                            <span className="block text-sm font-bold text-brand-accent">{stats.totalProjects}</span>
                            <span className="block text-[10px] text-brand-text-secondary">Acara</span>
                        </button>
                        <button type="button" onClick={() => onStatClick('internal')} className="mobile-touch-target min-w-0 rounded-lg py-1 text-center hover:bg-brand-bg">
                            <span className="block text-sm font-bold text-brand-text-primary">{stats.totalInternal}</span>
                            <span className="block text-[10px] text-brand-text-secondary">Internal</span>
                        </button>
                        <button type="button" onClick={() => onStatClick('clients')} className="mobile-touch-target min-w-0 rounded-lg py-1 text-center hover:bg-brand-bg">
                            <span className="block text-sm font-bold text-brand-text-primary">{stats.totalClients}</span>
                            <span className="block text-[10px] text-brand-text-secondary">Pengantin</span>
                        </button>
                    </div>
                )}
                <div className="px-3 pb-3 flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                        <button onClick={onFilterClick} aria-label="Buka filter kalender" className="mobile-touch-target relative inline-flex min-h-11 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg border border-brand-border bg-white px-3 py-2 text-xs font-semibold text-brand-text-light">
                            <SlidersHorizontal className="h-3.5 w-3.5" />
                            Filter
                            {activeFilterCount > 0 && <span className="inline-flex min-w-4 h-4 items-center justify-center rounded-full bg-brand-accent px-1 text-[9px] text-white">{activeFilterCount}</span>}
                        </button>
                        <select
                            aria-label="Tampilan kalender"
                            value={viewMode}
                            onChange={(e) => onViewModeChange(e.target.value as CalendarViewMode)}
                            className="mobile-touch-target input-field min-h-11 w-[92px] min-w-[92px] max-w-[92px] shrink-0 rounded-lg px-2 py-2 text-xs"
                        >
                            {(['Day', 'Week', 'Month', 'Year', 'Client', 'Agenda'] as const).map(v => (
                                <option key={v} value={v}>
                                    {getViewLabel(v)}
                                </option>
                            ))}
                        </select>
                    </div>
                </div>
            </div>

            {/* Desktop Header */}
            <div className="hidden sm:flex p-4 items-center justify-between">
                <div className="flex items-center gap-2">
                    {viewMode === 'Year' ? (
                        <>
                            <button onClick={onPrev} className="w-11 h-11 min-w-[44px] min-h-[44px] rounded-full hover:bg-brand-input flex items-center justify-center"><ChevronLeftIcon className="w-5 h-5" /></button>
                            <select
                                value={selectedYear}
                                onChange={(e) => onYearChange(Number(e.target.value))}
                                className="input-field w-32 text-sm py-2 px-3 rounded-lg"
                            >
                                {Array.from({ length: 10 }, (_, i) => new Date().getFullYear() - 5 + i).map(year => (
                                    <option key={year} value={year}>{year}</option>
                                ))}
                            </select>
                            <button onClick={onNext} className="w-11 h-11 min-w-[44px] min-h-[44px] rounded-full hover:bg-brand-input flex items-center justify-center"><ChevronRightIcon className="w-5 h-5" /></button>
                        </>
                    ) : (
                        <>
                            <button onClick={onPrev} className="w-11 h-11 min-w-[44px] min-h-[44px] rounded-full hover:bg-brand-input flex items-center justify-center"><ChevronLeftIcon className="w-5 h-5" /></button>
                            <button onClick={onNext} className="w-11 h-11 min-w-[44px] min-h-[44px] rounded-full hover:bg-brand-input flex items-center justify-center"><ChevronRightIcon className="w-5 h-5" /></button>
                            <h2 className="text-lg font-semibold text-brand-text-light ml-2">{getHeaderTitle()}</h2>
                        </>
                    )}
                </div>
                <div className="flex items-center gap-2">
                    {onExport && <button onClick={onExport} className="button-secondary px-3 py-1.5 text-sm hidden lg:block" title="Export .ics">Export</button>}
                    <div className="p-1 bg-brand-bg rounded-lg flex">
                        {(['Day', 'Week', 'Month', 'Year', 'Client', 'Agenda'] as const).map(v => (
                            <button
                                key={v}
                                onClick={() => onViewModeChange(v)}
                                className={`px-3 py-1 text-sm font-medium rounded-md ${viewMode === v ? 'bg-brand-surface shadow-sm' : 'text-brand-text-secondary'}`}
                            >
                                {getViewLabel(v)}
                            </button>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
};
