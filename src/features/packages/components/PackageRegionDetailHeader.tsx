import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, LayoutGrid, List, MapPin, PackagePlus, Plus, Search } from 'lucide-react';

interface PackageRegionDetailHeaderProps {
    regionLabel: string;
    packageCount: number;
    addOnCount: number;
    basePath: string;
    searchTerm: string;
    onSearchTermChange: (value: string) => void;
    viewMode: 'cards' | 'table';
    onViewModeChange: (mode: 'cards' | 'table') => void;
    onOpenCreatePackage: () => void;
    onOpenCreateAddOn: () => void;
}

export const PackageRegionDetailHeader: React.FC<PackageRegionDetailHeaderProps> = ({
    regionLabel,
    packageCount,
    addOnCount,
    basePath,
    searchTerm,
    onSearchTermChange,
    viewMode,
    onViewModeChange,
    onOpenCreatePackage,
    onOpenCreateAddOn,
}) => (
    <>
        {/* ── Region Header ── */}
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            <div className="min-w-0">
                <Link
                    to={basePath}
                    className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg text-[11px] font-semibold text-[#5A6A85] transition-colors hover:text-brand-accent sm:text-xs"
                >
                    <ArrowLeft className="h-3.5 w-3.5" />
                    <span>Semua Wilayah</span>
                </Link>
                <h2 className="mt-1 flex items-center gap-2 text-lg font-bold tracking-tight text-[#2A3547] sm:text-xl">
                    <MapPin className="h-5 w-5 flex-shrink-0 text-brand-accent" />
                    <span className="truncate">{regionLabel}</span>
                </h2>
                <p className="mt-0.5 text-[11px] text-[#5A6A85] sm:text-xs">
                    {packageCount} paket dan {addOnCount} add-on pada wilayah ini
                </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
                <button
                    type="button"
                    onClick={onOpenCreatePackage}
                    className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-1.5 rounded-xl bg-brand-accent px-4 text-xs font-bold text-white shadow-brand-accent/25 transition-all hover:bg-brand-accent-hover sm:flex-initial"
                >
                    <Plus className="h-4 w-4" />
                    <span>Tambah Paket</span>
                </button>
                <button
                    type="button"
                    onClick={onOpenCreateAddOn}
                    className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-1.5 rounded-xl border border-[#EAEFF4] bg-white px-4 text-xs font-semibold text-[#5A6A85] transition-colors hover:bg-[#F4F6F9] sm:flex-initial"
                >
                    <PackagePlus className="h-4 w-4" />
                    <span>Tambah Add-On</span>
                </button>
            </div>
        </div>

        {/* ── Search & View Toolbar ── */}
        <section className="rounded-2xl border border-[#EAEFF4] bg-white p-3 shadow-[0_4px_16px_rgba(0,0,0,0.03)] sm:p-4">
            <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
                <div className="relative min-w-0 flex-1">
                    <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#5A6A85]" />
                    <input
                        type="search"
                        value={searchTerm}
                        onChange={event => onSearchTermChange(event.target.value)}
                        placeholder={`Cari paket atau add-on di ${regionLabel}...`}
                        className="w-full rounded-xl border border-[#EAEFF4] bg-[#F4F6F9] py-2.5 pl-9 pr-3.5 text-xs text-[#2A3547] outline-none transition-all placeholder-[#5A6A85] focus:border-brand-accent focus:bg-white sm:text-sm"
                    />
                </div>

                <div className="flex items-center gap-1 self-start rounded-xl border border-[#EAEFF4] bg-[#F4F6F9] p-1 sm:self-auto">
                    <button
                        type="button"
                        onClick={() => onViewModeChange('cards')}
                        className={`inline-flex min-h-9 items-center gap-1.5 rounded-lg px-2.5 text-xs font-semibold ${viewMode === 'cards' ? 'bg-white text-brand-accent shadow-xs' : 'text-[#5A6A85]'}`}
                        aria-pressed={viewMode === 'cards'}
                        title="Tampilan Kartu"
                    >
                        <LayoutGrid className="h-4 w-4" /><span className="hidden sm:inline">Kartu</span>
                    </button>
                    <button
                        type="button"
                        onClick={() => onViewModeChange('table')}
                        className={`inline-flex min-h-9 items-center gap-1.5 rounded-lg px-2.5 text-xs font-semibold ${viewMode === 'table' ? 'bg-white text-brand-accent shadow-xs' : 'text-[#5A6A85]'}`}
                        aria-pressed={viewMode === 'table'}
                        title="Tampilan Tabel"
                    >
                        <List className="h-4 w-4" /><span className="hidden sm:inline">Tabel</span>
                    </button>
                </div>
            </div>
        </section>
    </>
);

export default PackageRegionDetailHeader;
