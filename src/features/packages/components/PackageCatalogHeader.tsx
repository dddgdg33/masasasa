import React from 'react';
import {
    DollarSign,
    FileText,
    Info,
    LayoutGrid,
    Link as LinkIcon,
    List,
    Package as PackageIcon,
    Pencil,
    PackagePlus,
    Plus,
    Search,
    Tag,
    Upload,
} from 'lucide-react';
import { formatCurrency } from '../../../utils/currency';
import { CatalogStats } from '../hooks/usePackagesCatalog';

interface PackageCatalogHeaderProps {
    stats: CatalogStats;
    searchTerm: string;
    onSearchTermChange: (value: string) => void;
    categoryFilter: string;
    onCategoryFilterChange: (value: string) => void;
    availableCategories: string[];
    viewMode: 'cards' | 'table';
    onViewModeChange: (mode: 'cards' | 'table') => void;
    regionFilter: string;
    onRegionFilterChange: (value: string) => void;
    activeRegions: { value: string; label: string }[];
    catalogItemCount: number;
    onOpenShareModal: () => void;
    onOpenTermsModal: () => void;
    onOpenPricelistModal: () => void;
    onOpenWorkflowModal: () => void;
    onOpenRegionTagsModal: () => void;
    onOpenCreatePackage: () => void;
    onOpenCreateAddOn: () => void;
}

export const PackageCatalogHeader: React.FC<PackageCatalogHeaderProps> = ({
    stats,
    searchTerm,
    onSearchTermChange,
    categoryFilter,
    onCategoryFilterChange,
    availableCategories,
    viewMode,
    onViewModeChange,
    regionFilter,
    onRegionFilterChange,
    activeRegions,
    catalogItemCount,
    onOpenShareModal,
    onOpenTermsModal,
    onOpenPricelistModal,
    onOpenWorkflowModal,
    onOpenRegionTagsModal,
    onOpenCreatePackage,
    onOpenCreateAddOn,
}) => {
    const manageTools = [
        { key: 'share', label: 'Tautan Booking', hint: 'Tautan booking & paket per wilayah', icon: LinkIcon, onClick: onOpenShareModal },
        { key: 'terms', label: 'Syarat & Ketentuan', hint: 'S&K katalog publik', icon: FileText, onClick: onOpenTermsModal },
        { key: 'pricelist', label: 'Pricelist PDF', hint: 'Unggah pricelist tiap wilayah', icon: Upload, onClick: onOpenPricelistModal },
        { key: 'workflow', label: 'Workflow', hint: 'Alur kerja & timeline', icon: List, onClick: onOpenWorkflowModal },
    ];

    return (
        <>
            {/* ── Page Header ── */}
            <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
                <div className="min-w-0">
                    <h2 className="flex items-center gap-2 text-lg font-bold tracking-tight text-[#2A3547] sm:text-xl">
                        <PackageIcon className="h-5 w-5 flex-shrink-0 text-brand-accent" />
                        <span>{'Katalog Paket & Layanan'}</span>
                    </h2>
                    <p className="mt-0.5 text-[11px] text-[#5A6A85] sm:text-xs">
                        {'Kelola paket dokumentasi, opsi durasi, add-on, dan penawaran harga pengantin dalam satu tempat'}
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

            {/* ── KPI Stat Highlights ── */}
            <div className="grid grid-cols-2 gap-2.5 sm:gap-4 lg:grid-cols-4">
                <div className="flex items-center gap-2.5 rounded-xl border border-[#EAEFF4] bg-white p-2.5 shadow-[0_4px_16px_rgba(0,0,0,0.03)] sm:gap-3 sm:rounded-2xl sm:p-4">
                    <div className="solid-blue flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-lg text-white sm:h-11 sm:w-11 sm:rounded-xl">
                        <PackageIcon className="h-4 w-4 sm:h-5 sm:w-5" />
                    </div>
                    <div className="min-w-0">
                        <p className="truncate text-[10px] font-semibold text-[#5A6A85] sm:text-xs">{'Paket Aktif'}</p>
                        <p className="mt-0.5 text-base font-bold leading-none text-[#2A3547] sm:text-2xl">{stats.totalPackages}</p>
                    </div>
                </div>

                <div className="flex items-center gap-2.5 rounded-xl border border-[#EAEFF4] bg-white p-2.5 shadow-[0_4px_16px_rgba(0,0,0,0.03)] sm:gap-3 sm:rounded-2xl sm:p-4">
                    <div className="solid-green flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-lg text-white sm:h-11 sm:w-11 sm:rounded-xl">
                        <PackagePlus className="h-4 w-4 sm:h-5 sm:w-5" />
                    </div>
                    <div className="min-w-0">
                        <p className="truncate text-[10px] font-semibold text-[#5A6A85] sm:text-xs">{'Layanan Add-On'}</p>
                        <p className="mt-0.5 text-base font-bold leading-none text-[#2A3547] sm:text-2xl">{stats.totalAddOns}</p>
                    </div>
                </div>

                <div className="flex items-center gap-2.5 rounded-xl border border-[#EAEFF4] bg-white p-2.5 shadow-[0_4px_16px_rgba(0,0,0,0.03)] sm:gap-3 sm:rounded-2xl sm:p-4">
                    <div className="solid-orange flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-lg text-white sm:h-11 sm:w-11 sm:rounded-xl">
                        <Tag className="h-4 w-4 sm:h-5 sm:w-5" />
                    </div>
                    <div className="min-w-0">
                        <p className="truncate text-[10px] font-semibold text-[#5A6A85] sm:text-xs">{'Kategori Layanan'}</p>
                        <p className="mt-0.5 text-base font-bold leading-none text-[#2A3547] sm:text-2xl">{stats.totalCategories}</p>
                    </div>
                </div>

                <div className="flex items-center gap-2.5 rounded-xl border border-[#EAEFF4] bg-white p-2.5 shadow-[0_4px_16px_rgba(0,0,0,0.03)] sm:gap-3 sm:rounded-2xl sm:p-4">
                    <div className="solid-pink flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-lg text-white sm:h-11 sm:w-11 sm:rounded-xl">
                        <DollarSign className="h-4 w-4 sm:h-5 sm:w-5" />
                    </div>
                    <div className="min-w-0 flex-1">
                        <p className="truncate text-[10px] font-semibold text-[#5A6A85] sm:text-xs">Rentang Harga</p>
                        <p
                            className="mt-1 truncate text-[10px] font-bold text-[#2A3547] sm:text-sm"
                            title={stats.minPrice > 0 ? `${formatCurrency(stats.minPrice)} - ${formatCurrency(stats.maxPrice)}` : '-'}
                        >
                            {stats.minPrice > 0
                                ? `${new Intl.NumberFormat('id-ID', { notation: 'compact', style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(stats.minPrice)} - ${new Intl.NumberFormat('id-ID', { notation: 'compact', style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(stats.maxPrice)}`
                                : '-'}
                        </p>
                    </div>
                </div>
            </div>

            {/* ── Filter & View Toolbar ── */}
            <section className="space-y-3 rounded-2xl border border-[#EAEFF4] bg-white p-3 shadow-[0_4px_16px_rgba(0,0,0,0.03)] sm:p-4">
                <div className="flex flex-col gap-2.5 xl:flex-row xl:items-center">
                    <div className="relative min-w-0 flex-1">
                        <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#5A6A85]" />
                        <input
                            type="search"
                            value={searchTerm}
                            onChange={event => onSearchTermChange(event.target.value)}
                            placeholder={'Cari paket atau add-on...'}
                            className="w-full rounded-xl border border-[#EAEFF4] bg-[#F4F6F9] py-2.5 pl-9 pr-3.5 text-xs text-[#2A3547] outline-none transition-all placeholder-[#5A6A85] focus:border-brand-accent focus:bg-white sm:text-sm"
                        />
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                        <select
                            value={categoryFilter}
                            onChange={event => onCategoryFilterChange(event.target.value)}
                            className="min-w-0 flex-1 cursor-pointer rounded-xl border border-[#EAEFF4] bg-[#F4F6F9] px-3 py-2.5 text-xs font-semibold text-[#2A3547] outline-none focus:border-brand-accent focus:bg-white sm:flex-none sm:min-w-[180px]"
                            aria-label="Filter kategori paket"
                        >
                            <option value="">Semua Kategori Paket</option>
                            {availableCategories.map(category => <option key={category} value={category}>{category}</option>)}
                        </select>

                        <div className="flex items-center gap-1 rounded-xl border border-[#EAEFF4] bg-[#F4F6F9] p-1">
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
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#EAEFF4] pt-3">
                    <div className="flex flex-wrap items-center gap-2">
                        <p className="text-[10px] font-semibold text-[#5A6A85] sm:text-xs">Tag Wilayah</p>
                        <button
                            type="button"
                            onClick={onOpenRegionTagsModal}
                            className="inline-flex min-h-8 items-center gap-1 rounded-lg border border-brand-accent/30 bg-brand-accent/5 px-2.5 text-[10px] font-semibold text-brand-accent hover:bg-brand-accent/10"
                        >
                            <Pencil className="h-3 w-3" />Kelola Tag
                        </button>
                    </div>
                    <span className="text-[10px] font-semibold text-[#5A6A85] sm:text-xs">{catalogItemCount} item tampil</span>
                </div>

                <div className="flex flex-wrap items-center gap-1.5">
                    <button
                        type="button"
                        onClick={() => onRegionFilterChange('')}
                        aria-pressed={!regionFilter}
                        className={`whitespace-nowrap rounded-xl border px-3 py-1.5 text-[11px] font-semibold sm:text-xs ${
                            !regionFilter
                                ? 'border-brand-accent bg-brand-accent text-white'
                                : 'border-[#EAEFF4] bg-white text-[#5A6A85] hover:bg-[#F4F6F9]'
                        }`}
                    >
                        Semua Wilayah
                    </button>
                    {activeRegions.map(region => (
                        <button
                            key={region.value}
                            type="button"
                            onClick={() => onRegionFilterChange(region.value)}
                            aria-pressed={regionFilter === region.value}
                            className={`whitespace-nowrap rounded-xl border px-3 py-1.5 text-[11px] font-semibold sm:text-xs ${
                                regionFilter === region.value
                                    ? 'border-brand-accent bg-brand-accent text-white'
                                    : 'border-[#EAEFF4] bg-white text-[#5A6A85] hover:bg-[#F4F6F9]'
                            }`}
                        >
                            {region.label}
                        </button>
                    ))}
                </div>

                <p className="flex items-start gap-1.5 text-[11px] leading-snug text-[#5A6A85]">
                    <Info className="mt-0.5 h-3.5 w-3.5 flex-shrink-0 text-brand-accent" />
                    <span>{'Wilayah di luar daftar tetap dilayani. Paket bisa custom sesuai permintaan klien.'}</span>
                </p>

                {categoryFilter && (
                    <p className="text-[11px] text-[#5A6A85]">
                        Kategori memfilter paket saja. Add-on tetap ditampilkan.
                    </p>
                )}
            </section>

            {/* ── Kelola Katalog Publik ── */}
            <section className="space-y-2.5 rounded-2xl border border-[#EAEFF4] bg-white p-3 shadow-[0_4px_16px_rgba(0,0,0,0.03)] sm:p-4">
                <div>
                    <h3 className="text-xs font-bold text-[#2A3547] sm:text-sm">Kelola Katalog Publik</h3>
                    <p className="mt-0.5 text-[11px] text-[#5A6A85]">
                        Pengaturan yang tampil pada halaman booking pengantin.
                    </p>
                </div>
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                    {manageTools.map(tool => (
                        <button
                            key={tool.key}
                            type="button"
                            onClick={tool.onClick}
                            className="flex min-h-[64px] flex-col items-start gap-1 rounded-xl border border-[#EAEFF4] bg-[#F8FAFC] p-2.5 text-left transition-colors hover:border-brand-accent/40 hover:bg-brand-accent/5"
                        >
                            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-white text-brand-accent shadow-xs">
                                <tool.icon className="h-3.5 w-3.5" />
                            </span>
                            <span className="text-[11px] font-bold text-[#2A3547]">{tool.label}</span>
                            <span className="text-[10px] leading-tight text-[#5A6A85]">{tool.hint}</span>
                        </button>
                    ))}
                </div>
            </section>
        </>
    );
};
