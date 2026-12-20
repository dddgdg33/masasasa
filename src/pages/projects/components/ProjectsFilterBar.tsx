import React from 'react';
import { ChevronDown, ChevronUp, SlidersHorizontal } from 'lucide-react';
import { CalendarIcon, LayoutGridIcon, ListIcon } from '../../../constants';
import { ProjectStatusConfig } from '../../../types';

interface ProjectsFilterBarProps {
    searchTerm: string;
    onSearchChange: (value: string) => void;
    statusFilter: string;
    onStatusFilterChange: (value: string) => void;
    dateFrom: string;
    onDateFromChange: (value: string) => void;
    dateTo: string;
    onDateToChange: (value: string) => void;
    viewMode: 'list' | 'kanban';
    onViewModeChange: (mode: 'list' | 'kanban') => void;
    mobileFiltersOpen: boolean;
    onToggleMobileFilters: () => void;
    statusConfig: ProjectStatusConfig[];
}

export const ProjectsFilterBar: React.FC<ProjectsFilterBarProps> = ({
    searchTerm,
    onSearchChange,
    statusFilter,
    onStatusFilterChange,
    dateFrom,
    onDateFromChange,
    dateTo,
    onDateToChange,
    viewMode,
    onViewModeChange,
    mobileFiltersOpen,
    onToggleMobileFilters,
    statusConfig,
}) => {
    const activeExtraFilterCount = [
        dateFrom,
        dateTo,
        statusFilter !== 'all' ? statusFilter : '',
    ].filter(Boolean).length;

    return (
        <div className="bg-white p-3 sm:p-4 rounded-2xl shadow-[0_9px_17.5px_rgba(0,0,0,0.05)] border border-[#EAEFF4]">
            {/* Mobile Compact Bar: Search + Filter Toggle + View Switcher */}
            <div className="flex sm:hidden items-center gap-2">
                <div className="flex-1 min-w-0 relative">
                    <input
                        type="search"
                        value={searchTerm}
                        onChange={e => onSearchChange(e.target.value)}
                        className="w-full rounded-xl border border-[#EAEFF4] bg-[#F4F6F9] focus:bg-white focus:border-[#5D87FF] p-2 text-xs text-[#2A3547] placeholder-[#5A6A85] outline-none transition-all"
                        placeholder="Cari acara, pengantin..."
                    />
                </div>
                <button
                    type="button"
                    onClick={onToggleMobileFilters}
                    className={`px-2.5 py-2 rounded-xl border text-xs font-bold inline-flex items-center gap-1 shrink-0 transition-all ${
                        mobileFiltersOpen || dateFrom || dateTo || statusFilter !== 'all'
                            ? 'bg-[#ECF2FF] border-[#5D87FF]/30 text-[#5D87FF]'
                            : 'bg-[#F4F6F9] border-[#EAEFF4] text-[#5A6A85]'
                    }`}
                >
                    <SlidersHorizontal className="w-3.5 h-3.5" />
                    <span>{mobileFiltersOpen ? 'Tutup' : 'Filter'}</span>
                    {activeExtraFilterCount > 0 && (
                        <span className="px-1.5 py-0.2 rounded-full bg-[#5D87FF] text-white text-[9px] font-bold">
                            {activeExtraFilterCount}
                        </span>
                    )}
                    {mobileFiltersOpen ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
                </button>
                <div className="p-0.5 bg-[#F4F6F9] border border-[#EAEFF4] rounded-xl flex items-center shrink-0">
                    <button
                        onClick={() => onViewModeChange('list')}
                        className={`p-1.5 rounded-lg text-xs font-bold transition-all ${
                            viewMode === 'list' ? 'bg-white shadow-xs text-[#5D87FF]' : 'text-[#5A6A85]'
                        }`}
                        title="Tampilan Daftar"
                    >
                        <ListIcon className="w-3.5 h-3.5" />
                    </button>
                    <button
                        onClick={() => onViewModeChange('kanban')}
                        className={`p-1.5 rounded-lg text-xs font-bold transition-all ${
                            viewMode === 'kanban' ? 'bg-white shadow-xs text-[#5D87FF]' : 'text-[#5A6A85]'
                        }`}
                        title="Tampilan Kanban"
                    >
                        <LayoutGridIcon className="w-3.5 h-3.5" />
                    </button>
                </div>
            </div>

            {/* Mobile Collapsible Extra Filters */}
            {mobileFiltersOpen && (
                <div className="sm:hidden mt-2.5 pt-2.5 border-t border-[#EAEFF4] grid grid-cols-2 gap-2 animate-fade-in">
                    <input
                        type="date"
                        value={dateFrom}
                        onChange={e => onDateFromChange(e.target.value)}
                        className="rounded-xl border border-[#EAEFF4] bg-[#F4F6F9] p-2 text-xs text-[#2A3547] w-full outline-none"
                        title="Dari tanggal"
                    />
                    <input
                        type="date"
                        value={dateTo}
                        onChange={e => onDateToChange(e.target.value)}
                        className="rounded-xl border border-[#EAEFF4] bg-[#F4F6F9] p-2 text-xs text-[#2A3547] w-full outline-none"
                        title="Sampai tanggal"
                    />
                    <select
                        value={statusFilter}
                        onChange={e => onStatusFilterChange(e.target.value)}
                        className="col-span-2 rounded-xl border border-[#EAEFF4] bg-[#F4F6F9] p-2 text-xs text-[#2A3547] w-full outline-none"
                    >
                        <option value="all">Semua Status</option>
                        {statusConfig.map(s => (
                            <option key={s.id} value={s.name}>{s.name}</option>
                        ))}
                    </select>
                </div>
            )}

            {/* Desktop / Tablet Filter Bar */}
            <div className="hidden sm:flex flex-col lg:flex-row justify-between items-stretch lg:items-center gap-3 md:gap-4">
                <div className="flex-grow w-full lg:w-auto relative">
                    <input
                        type="search"
                        value={searchTerm}
                        onChange={e => onSearchChange(e.target.value)}
                        className="w-full rounded-xl border border-[#EAEFF4] bg-[#F4F6F9] focus:bg-white focus:border-[#5D87FF] p-2.5 text-xs sm:text-sm text-[#2A3547] placeholder-[#5A6A85] outline-none transition-all"
                        placeholder="Cari acara pernikahan (nama, pengantin, lokasi)..."
                    />
                </div>
                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 w-full lg:w-auto">
                    <div className="grid grid-cols-2 gap-2 w-full sm:w-auto">
                        <div className="flex items-center gap-1.5 overflow-hidden">
                            <CalendarIcon className="w-4 h-4 text-[#5A6A85] flex-shrink-0 hidden sm:block" />
                            <input
                                type="date"
                                value={dateFrom}
                                onChange={e => onDateFromChange(e.target.value)}
                                className="rounded-xl border border-[#EAEFF4] bg-[#F4F6F9] focus:bg-white focus:border-[#5D87FF] p-2 text-xs sm:text-sm text-[#2A3547] w-full sm:w-36 outline-none transition-all"
                                title="Dari tanggal"
                            />
                        </div>
                        <input
                            type="date"
                            value={dateTo}
                            onChange={e => onDateToChange(e.target.value)}
                            className="rounded-xl border border-[#EAEFF4] bg-[#F4F6F9] focus:bg-white focus:border-[#5D87FF] p-2 text-xs sm:text-sm text-[#2A3547] w-full sm:w-36 outline-none transition-all"
                            title="Sampai tanggal"
                        />
                    </div>
                    <div className="grid grid-cols-2 sm:flex items-center gap-2 w-full sm:w-auto">
                        <select
                            value={statusFilter}
                            onChange={e => onStatusFilterChange(e.target.value)}
                            className="rounded-xl border border-[#EAEFF4] bg-[#F4F6F9] focus:bg-white focus:border-[#5D87FF] p-2.5 text-xs sm:text-sm text-[#2A3547] w-full sm:w-44 outline-none transition-all"
                        >
                            <option value="all">Semua Status</option>
                            {statusConfig.map(s => (
                                <option key={s.id} value={s.name}>{s.name}</option>
                            ))}
                        </select>
                        <div className="p-1 bg-[#F4F6F9] border border-[#EAEFF4] rounded-xl flex items-center h-11 sm:h-10 w-full sm:w-auto justify-center">
                            <button
                                onClick={() => onViewModeChange('list')}
                                className={`flex-1 sm:flex-none flex items-center justify-center px-3 py-1.5 rounded-lg text-xs font-bold transition-all h-full ${
                                    viewMode === 'list'
                                        ? 'bg-white shadow-xs text-[#5D87FF]'
                                        : 'text-[#5A6A85] hover:text-[#2A3547]'
                                }`}
                                title="Tampilan Daftar"
                            >
                                <ListIcon className="w-4 h-4 flex-shrink-0" />
                            </button>
                            <button
                                onClick={() => onViewModeChange('kanban')}
                                className={`flex-1 sm:flex-none flex items-center justify-center px-3 py-1.5 rounded-lg text-xs font-bold transition-all h-full ${
                                    viewMode === 'kanban'
                                        ? 'bg-white shadow-xs text-[#5D87FF]'
                                        : 'text-[#5A6A85] hover:text-[#2A3547]'
                                }`}
                                title="Tampilan Kanban"
                            >
                                <LayoutGridIcon className="w-4 h-4 flex-shrink-0" />
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};
