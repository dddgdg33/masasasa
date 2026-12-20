import React from 'react';
import { ChevronDown, ChevronUp, SlidersHorizontal } from 'lucide-react';

interface BookingFilterBarProps {
    searchQuery: string;
    setSearchQuery: (value: string) => void;
    dateFrom: string;
    setDateFrom: (value: string) => void;
    dateTo: string;
    setDateTo: (value: string) => void;
    mobileDateOpen: boolean;
    setMobileDateOpen: React.Dispatch<React.SetStateAction<boolean>>;
    activeBookingFilterCount: number;
}

const BookingFilterBar: React.FC<BookingFilterBarProps> = ({
    searchQuery,
    setSearchQuery,
    dateFrom,
    setDateFrom,
    dateTo,
    setDateTo,
    mobileDateOpen,
    setMobileDateOpen,
    activeBookingFilterCount,
}) => (
    <div className="space-y-2">
        <div className="flex sm:hidden items-center gap-2">
            <input
                type="text"
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                className="input-field !rounded-lg !border !bg-brand-bg px-2.5 py-2 flex-1 min-w-0 text-xs"
                placeholder="Cari nama, acara, paket..."
            />
            <button
                type="button"
                onClick={() => setMobileDateOpen(prev => !prev)}
                className={`px-2.5 py-2 rounded-lg border text-xs font-bold inline-flex items-center gap-1 shrink-0 transition-all ${
                    mobileDateOpen || activeBookingFilterCount > 0
                        ? 'bg-[#ECF2FF] border-[#5D87FF]/30 text-[#5D87FF]'
                        : 'bg-brand-bg border-brand-border text-brand-text-secondary'
                }`}
            >
                <SlidersHorizontal className="w-3.5 h-3.5" />
                <span>Tanggal</span>
                {activeBookingFilterCount > 0 && (
                    <span className="px-1.5 py-0.2 rounded-full bg-[#5D87FF] text-white text-[9px] font-bold">
                        {activeBookingFilterCount}
                    </span>
                )}
                {mobileDateOpen ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
            </button>
        </div>
        {mobileDateOpen && (
            <div className="sm:hidden grid grid-cols-2 gap-2 pt-1 animate-fade-in">
                <input
                    type="date"
                    value={dateFrom}
                    onChange={e => setDateFrom(e.target.value)}
                    className="input-field !rounded-lg !border !bg-brand-bg px-2 py-1.5 w-full text-xs"
                    title="Dari Tanggal"
                />
                <input
                    type="date"
                    value={dateTo}
                    onChange={e => setDateTo(e.target.value)}
                    className="input-field !rounded-lg !border !bg-brand-bg px-2 py-1.5 w-full text-xs"
                    title="Sampai Tanggal"
                />
            </div>
        )}
        <div className="hidden sm:grid sm:grid-cols-3 sm:gap-3">
            <div className="sm:col-span-1">
                <input
                    type="text"
                    value={searchQuery}
                    onChange={e => setSearchQuery(e.target.value)}
                    className="input-field !rounded-lg !border !bg-brand-bg px-2.5 py-2 w-full text-xs sm:text-sm"
                    placeholder="Cari nama, acara, paket..."
                />
            </div>
            <div>
                <input
                    type="date"
                    value={dateFrom}
                    onChange={e => setDateFrom(e.target.value)}
                    className="input-field !rounded-lg !border !bg-brand-bg px-2.5 py-2 w-full text-xs sm:text-sm"
                    title="Dari Tanggal"
                />
            </div>
            <div>
                <input
                    type="date"
                    value={dateTo}
                    onChange={e => setDateTo(e.target.value)}
                    className="input-field !rounded-lg !border !bg-brand-bg px-2.5 py-2 w-full text-xs sm:text-sm"
                    title="Sampai Tanggal"
                />
            </div>
        </div>
    </div>
);

export default BookingFilterBar;
