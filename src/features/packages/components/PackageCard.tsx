import React, { useState } from 'react';
import { Package, DurationOption } from '../../../types';
import { formatCurrency } from '../../../utils/currency';
import { 
    Users, 
    Pencil, 
    Copy, 
    Trash2, 
    Camera, 
    Check, 
    Clock, 
    Box, 
    Share2, 
    MapPin, 
    Tag,
    ChevronUp,
    ChevronDown,
    GripVertical
} from 'lucide-react';
import { MobileExpandableExtra } from '../../../shared/ui/MobileProgressiveDisclosure';

interface PackageCardProps {
    pkg: Package;
    onEdit: (pkg: Package) => void;
    onDuplicate: (pkg: Package) => void;
    onDelete: (pkgId: string) => void;
    onShare?: (pkg: Package) => void;
    onMoveUp?: () => void;
    onMoveDown?: () => void;
    canMoveUp?: boolean;
    canMoveDown?: boolean;
    orderIndex?: number;
    draggable?: boolean;
    onDragStart?: (event: React.DragEvent<HTMLDivElement>) => void;
    onDragOver?: (event: React.DragEvent<HTMLDivElement>) => void;
    onDrop?: (event: React.DragEvent<HTMLDivElement>) => void;
}



export const PackageCard: React.FC<PackageCardProps> = ({
    pkg,
    onEdit,
    onDuplicate,
    onDelete,
    onShare,
    onMoveUp,
    onMoveDown,
    canMoveUp,
    canMoveDown,
    orderIndex,
    draggable,
    onDragStart,
    onDragOver,
    onDrop,
}) => {
    // Interactive selected duration option (if duration options exist)
    const [isDropTarget, setIsDropTarget] = useState(false);
    const [selectedDurationIdx, setSelectedDurationIdx] = useState<number>(() => {
        if (pkg.durationOptions && pkg.durationOptions.length > 0) {
            const defIdx = pkg.durationOptions.findIndex(o => o.default);
            return defIdx !== -1 ? defIdx : 0;
        }
        return -1;
    });

    const activeOption: DurationOption | null = 
        pkg.durationOptions && pkg.durationOptions.length > 0 && selectedDurationIdx >= 0
            ? pkg.durationOptions[selectedDurationIdx] || pkg.durationOptions[0]
            : null;

    const currentPrice = activeOption ? activeOption.price : pkg.price;
    const currentTeam = activeOption?.photographers || pkg.photographers;
    const currentDigitalItems = (activeOption?.digitalItems && activeOption.digitalItems.length > 0)
        ? activeOption.digitalItems
        : pkg.digitalItems || [];
    const currentPhysicalItems = (activeOption?.physicalItems && activeOption.physicalItems.length > 0)
        ? activeOption.physicalItems
        : pkg.physicalItems || [];

    return (
        <div
            draggable={draggable}
            onDragStart={onDragStart}
            onDragOver={(event) => { setIsDropTarget(true); onDragOver?.(event); }}
            onDragLeave={() => setIsDropTarget(false)}
            onDrop={(event) => { setIsDropTarget(false); onDrop?.(event); }}
            onDragEnd={() => setIsDropTarget(false)}
            className={`h-full bg-white rounded-xl sm:rounded-2xl border shadow-[0_4px_16px_rgba(0,0,0,0.03)] hover:shadow-[0_8px_24px_rgba(0,0,0,0.07)] transition-all duration-300 flex flex-col overflow-hidden group ${
                isDropTarget ? 'border-brand-accent ring-2 ring-brand-accent/30' : 'border-[#EAEFF4] hover:border-brand-accent/30'
            }`}
        >
            {/* ── Cover Image Header ── */}
            <div className="relative h-16 sm:h-20 lg:h-24 w-full overflow-hidden bg-[#EEF2F6]">
                {pkg.coverImages && pkg.coverImages.length > 0 ? (
                    <img
                        src={pkg.coverImages[0]}
                        alt={pkg.name}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                        loading="lazy"
                     decoding="async" />
                ) : (
                    <div className="w-full h-full flex flex-col items-center justify-center text-slate-500 gap-1 bg-[#F4F6F9]">
                        <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-lg bg-white/90 border border-[#EAEFF4] flex items-center justify-center shadow-sm text-[#5A6A85]">
                            <Camera className="w-3.5 h-3.5 sm:w-4 sm:h-4 opacity-60" />
                        </div>
                        <span className="text-[9px] font-semibold text-[#5A6A85]">{'Tanpa Foto Sampul'}</span>
                    </div>
                )}
                
                {pkg.coverImages && pkg.coverImages.length > 0 && (
                    <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-black/10 to-black/30" />
                )}

                {/* Badges on Cover */}
                <div className="hidden sm:flex absolute top-2 left-2 right-2 flex-wrap items-start justify-between gap-1.5">
                    <span className="inline-flex min-w-0 max-w-full items-center gap-1 text-[8px] font-semibold px-1.5 py-0.5 rounded-full bg-black/60 text-white backdrop-blur-md border border-white/10 shadow-sm package-card-pill package-card-category-pill">
                        <Tag className="w-2.5 h-2.5 text-cyan-400 flex-shrink-0" />
                        <span className="package-card-badge-text min-w-0">{pkg.category || 'Umum'}</span>
                    </span>

                    <div className="flex min-w-0 max-w-full flex-wrap items-center justify-end gap-1.5">
                        {pkg.region && (
                            <span className="package-card-pill package-card-region-badge inline-flex min-w-0 max-w-full items-center gap-1 text-[8px] font-semibold px-1.5 py-0.5 rounded-full bg-white/95 text-[#2A3547] backdrop-blur-md shadow-sm uppercase tracking-wider">
                                <MapPin className="w-2.5 h-2.5 text-brand-accent flex-shrink-0" />
                                <span className="package-card-badge-text min-w-0">{pkg.region}</span>
                            </span>
                        )}
                        {(onMoveUp || onMoveDown) && (
                            <div className="package-card-toolbar inline-flex items-center gap-0.5 rounded-full bg-white/90 backdrop-blur-md border border-[#EAEFF4] shadow-sm px-1 py-0.5">
                                {orderIndex !== undefined && (
                                    <span className="package-card-order-label text-[8px] font-bold text-[#5A6A85] px-0.5">#{orderIndex + 1}</span>
                                )}
                                <span title="Geser kartu untuk mengubah urutan" className="flex items-center">
                                    <GripVertical className="h-3.5 w-3.5 text-[#5A6A85]" aria-hidden="true" />
                                </span>
                                <button
                                    type="button"
                                    onClick={(e) => { e.stopPropagation(); onMoveUp?.(); }}
                                    disabled={!canMoveUp}
                                    className="package-card-action-button w-5 h-5 rounded-full hover:bg-brand-accent text-[#5A6A85] hover:text-white flex items-center justify-center disabled:opacity-25 disabled:cursor-not-allowed transition-colors"
                                    title="Pindah ke Atas"
                                    aria-label="Pindah ke Atas"
                                >
                                    <ChevronUp className="w-3 h-3" />
                                </button>
                                <button
                                    type="button"
                                    onClick={(e) => { e.stopPropagation(); onMoveDown?.(); }}
                                    disabled={!canMoveDown}
                                    className="package-card-action-button w-5 h-5 rounded-full hover:bg-brand-accent text-[#5A6A85] hover:text-white flex items-center justify-center disabled:opacity-25 disabled:cursor-not-allowed transition-colors"
                                    title="Pindah ke Bawah"
                                    aria-label="Pindah ke Bawah"
                                >
                                    <ChevronDown className="w-3 h-3" />
                                </button>
                            </div>
                        )}
                    </div>
                </div>

                {/* Price display pinned on bottom-left of cover */}
                <div className="hidden sm:flex absolute bottom-2 left-2 right-2 items-end justify-between gap-2">
                    <div className="min-w-0">
                        <p className="text-[9px] uppercase font-semibold tracking-wider text-white/80">{'Investasi'}</p>
                        <p className="text-sm font-bold text-white drop-shadow-sm leading-tight truncate">
                            {formatCurrency(currentPrice)}
                        </p>
                    </div>
                    {pkg.durationOptions && pkg.durationOptions.length > 1 && (
                        <span className="text-[9px] font-medium bg-black/40 text-white/90 px-1.5 py-0.5 rounded-md backdrop-blur-sm border border-white/10 flex items-center gap-1 flex-shrink-0">
                            <Clock className="w-3 h-3 text-white/80" />
                            <span>{pkg.durationOptions.length} durasi</span>
                        </span>
                    )}
                </div>
            </div>

            {/* ── Card Content ── */}
            <div className="p-2 sm:p-2.5 flex-1 flex flex-col gap-1.5 sm:gap-2">
                <div className="sm:hidden flex items-start justify-between gap-2">
                    <div className="flex min-w-0 flex-wrap items-center gap-1">
                        <span className="package-card-pill inline-flex min-w-0 max-w-full items-center gap-1 rounded-full bg-brand-accent/10 px-2 py-1 text-[10px] font-semibold text-brand-accent">
                            <Tag className="h-3 w-3 flex-shrink-0" />
                            <span className="package-card-badge-text min-w-0">{pkg.category || 'Umum'}</span>
                        </span>
                        {pkg.region && (
                            <span className="package-card-pill package-card-region-badge inline-flex min-w-0 max-w-full items-center gap-1 rounded-full bg-[#F4F6F9] px-2 py-1 text-[10px] font-semibold text-[#5A6A85]">
                                <MapPin className="h-3 w-3 flex-shrink-0" />
                                <span className="package-card-badge-text min-w-0">{pkg.region}</span>
                            </span>
                        )}
                    </div>
                    {(onMoveUp || onMoveDown) && (
                        <div className="package-card-toolbar package-card-mobile-toolbar inline-flex flex-shrink-0 items-center gap-0.5 rounded-full bg-[#F4F6F9] border border-[#EAEFF4] px-1 py-0.5">
                            {orderIndex !== undefined && (
                                <span className="package-card-order-label px-0.5 text-[8px] font-bold text-[#5A6A85]">#{orderIndex + 1}</span>
                            )}
                            <GripVertical className="h-3.5 w-3.5 text-[#5A6A85]" aria-hidden="true" />
                            <button
                                type="button"
                                onClick={(e) => { e.stopPropagation(); onMoveUp?.(); }}
                                disabled={!canMoveUp}
                                className="package-card-action-button flex h-9 w-9 items-center justify-center rounded-full bg-white text-[#5A6A85] hover:bg-brand-accent hover:text-white transition-colors disabled:opacity-25 disabled:cursor-not-allowed"
                                title="Pindah ke Atas"
                                aria-label="Pindah ke Atas"
                            >
                                <ChevronUp className="h-3.5 w-3.5" />
                            </button>
                            <button
                                type="button"
                                onClick={(e) => { e.stopPropagation(); onMoveDown?.(); }}
                                disabled={!canMoveDown}
                                className="package-card-action-button flex h-9 w-9 items-center justify-center rounded-full bg-white text-[#5A6A85] hover:bg-brand-accent hover:text-white transition-colors disabled:opacity-25 disabled:cursor-not-allowed"
                                title="Pindah ke Bawah"
                                aria-label="Pindah ke Bawah"
                            >
                                <ChevronDown className="h-3.5 w-3.5" />
                            </button>
                        </div>
                    )}
                </div>

                <div className="sm:hidden flex min-w-0 items-center justify-between gap-2 border-b border-[#EAEFF4] pb-2">
                    <div className="min-w-0">
                        <p className="text-[10px] font-bold uppercase tracking-wider text-[#5A6A85]">{'Investasi'}</p>
                        <p className="package-card-price truncate text-base font-black leading-tight text-brand-accent tracking-tight">{formatCurrency(currentPrice)}</p>
                    </div>
                    {pkg.durationOptions && pkg.durationOptions.length > 1 && (
                        <span className="inline-flex flex-shrink-0 items-center gap-1 rounded-md bg-brand-accent/10 text-brand-accent border border-brand-accent/20 px-2 py-1 text-xs font-semibold">
                            <Clock className="h-3.5 w-3.5" />
                            <span>{pkg.durationOptions.length} durasi</span>
                        </span>
                    )}
                </div>

                {/* Package Name & Team Info */}
                <div>
                    <h3 className="package-card-name font-extrabold text-[13px] sm:text-sm text-[#2A3547] leading-snug group-hover:text-brand-accent transition-colors line-clamp-2">
                        {pkg.name}
                    </h3>
                    {currentTeam && (
                        <p className="text-[10px] text-[#5A6A85] mt-0.5 flex items-center gap-1 font-medium">
                            <Users className="w-3.5 h-3.5 text-brand-accent flex-shrink-0" />
                            <span className="truncate">{currentTeam}</span>
                        </p>
                    )}
                </div>

                {/* Desktop / Tablet: Duration Options, Deliverables & Physical Items */}
                <div className="hidden sm:flex flex-col gap-1.5 sm:gap-2 flex-1">
                    {pkg.durationOptions && pkg.durationOptions.length > 0 && (
                        <div className="bg-[#F4F6F9]/80 rounded-lg p-1.5 border border-[#EAEFF4]">
                            <div className="flex items-center justify-between mb-1">
                                <span className="text-[9px] uppercase font-bold tracking-wider text-[#5A6A85] flex items-center gap-1">
                                    <Clock className="w-3 h-3 text-brand-accent flex-shrink-0" />
                                    <span>{'Pilihan Durasi'}</span>
                                </span>
                                {activeOption && (
                                    <span className="text-[10px] font-bold text-brand-accent">
                                        {formatCurrency(activeOption.price)}
                                    </span>
                                )}
                            </div>
                            <div className="flex flex-wrap gap-1">
                                {pkg.durationOptions.map((opt, idx) => {
                                    const isSelected = idx === selectedDurationIdx;
                                    return (
                                        <button
                                            key={idx}
                                            type="button"
                                            onClick={() => setSelectedDurationIdx(idx)}
                                            className={`px-1.5 py-0.5 rounded-md text-[10px] font-semibold transition-all flex items-center justify-center gap-1 min-h-[28px] touch-manipulation cursor-pointer ${
                                                isSelected
                                                    ? 'bg-brand-accent text-white shadow-xs'
                                                    : 'bg-white text-[#5A6A85] hover:text-[#2A3547] border border-[#EAEFF4]'
                                            }`}
                                        >
                                            <span>{opt.label || `Opsi ${idx + 1}`}</span>
                                            {opt.default && !isSelected && (
                                                <span className="w-1.5 h-1.5 rounded-full bg-green-500" title="Default" />
                                            )}
                                        </button>
                                    );
                                })}
                            </div>
                        </div>
                    )}

                    {/* Deliverables / Digital Items */}
                    {currentDigitalItems.length > 0 && (
                        <div className="space-y-1">
                            <p className="text-[9px] uppercase font-bold tracking-wider text-[#5A6A85]">
                                {'Yang Didapatkan'}
                            </p>
                            <ul className="space-y-1">
                                {currentDigitalItems.map((item, idx) => (
                                    <li key={idx} className="text-[10px] leading-snug text-[#2A3547] flex items-start gap-1.5">
                                        <Check className="w-3 h-3 text-green-600 mt-0.5 flex-shrink-0 stroke-[2.5]" />
                                        <span>{item}</span>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    )}

                    {/* Physical / Vendor Items */}
                    {currentPhysicalItems.length > 0 && (
                        <div className="pt-0.5">
                            <div className="flex flex-wrap gap-1">
                                {currentPhysicalItems.map((item, idx) => (
                                    <span 
                                        key={idx} 
                                        className="inline-flex items-center gap-1 text-[9px] font-medium px-1.5 py-0.5 rounded-md bg-[#F4F6F9] border border-[#EAEFF4] text-[#5A6A85]"
                                    >
                                        <Box className="w-3 h-3 text-brand-accent flex-shrink-0" />
                                        <span>{typeof item === 'string' ? item : item.name}</span>
                                    </span>
                                ))}
                            </div>
                        </div>
                    )}
                </div>

                {/* Mobile Progressive Disclosure: Rincian & Aksi */}
                <div className="sm:hidden mt-auto">
                    <MobileExpandableExtra
                        labelOpen={'Rincian & Lainnya'}
                        labelClose={'Tutup'}
                        headerRight={
                            <button
                                type="button"
                                onClick={() => onEdit(pkg)}
                                className="mobile-touch-target-icon flex h-11 w-11 min-h-11 min-w-11 items-center justify-center rounded-lg bg-brand-accent/10 text-brand-accent"
                                title={'Edit Paket'}
                                aria-label={'Edit Paket'}
                            >
                                <Pencil className="w-4 h-4" />
                            </button>
                        }
                    >
                        <div className="space-y-2">
                            {pkg.durationOptions && pkg.durationOptions.length > 0 && (
                                <div className="bg-[#F4F6F9]/80 rounded-lg p-1.5 border border-[#EAEFF4]">
                                    <span className="text-[9px] uppercase font-bold tracking-wider text-[#5A6A85] block mb-1">
                                        {'Pilihan Durasi'}
                                    </span>
                                    <div className="flex flex-wrap gap-1">
                                        {pkg.durationOptions.map((opt, idx) => {
                                            const isSelected = idx === selectedDurationIdx;
                                            return (
                                                <button
                                                    key={idx}
                                                    type="button"
                                                    onClick={() => setSelectedDurationIdx(idx)}
                                                    className={`px-1.5 py-1 rounded-md text-[10px] font-semibold transition-all ${
                                                        isSelected
                                                            ? 'bg-brand-accent text-white'
                                                            : 'bg-white text-[#5A6A85] border border-[#EAEFF4]'
                                                    }`}
                                                >
                                                    {opt.label || `Opsi ${idx + 1}`}
                                                </button>
                                            );
                                        })}
                                    </div>
                                </div>
                            )}

                            {currentDigitalItems.length > 0 && (
                                <ul className="space-y-1">
                                    {currentDigitalItems.map((item, idx) => (
                                        <li key={idx} className="text-[10px] leading-snug text-[#2A3547] flex items-start gap-1">
                                            <Check className="w-3 h-3 text-green-600 mt-0.5 flex-shrink-0" />
                                            <span>{item}</span>
                                        </li>
                                    ))}
                                </ul>
                            )}

                            <div className="flex items-center gap-1.5 pt-1 border-t border-[#EAEFF4]">
                                <button
                                    type="button"
                                    onClick={() => onDuplicate(pkg)}
                                    className="flex-1 py-1.5 rounded-lg bg-[#F4F6F9] text-[#5A6A85] border border-[#EAEFF4] text-[10px] font-semibold flex items-center justify-center gap-1"
                                    title={'Salin'}
                                >
                                    <Copy className="w-3 h-3" /> {'Salin'}
                                </button>
                                {onShare && (
                                    <button
                                        type="button"
                                        onClick={() => onShare(pkg)}
                                        className="flex-1 py-1.5 rounded-lg bg-[#F4F6F9] text-[#5A6A85] border border-[#EAEFF4] text-[10px] font-semibold flex items-center justify-center gap-1"
                                        title={'Bagikan'}
                                    >
                                        <Share2 className="w-3 h-3" /> {'Bagikan'}
                                    </button>
                                )}
                                <button
                                    type="button"
                                    onClick={() => onDelete(pkg.id)}
                                    className="p-1.5 rounded-lg bg-red-600/10 text-red-600 border border-red-600/20 flex items-center justify-center"
                                    title="Hapus"
                                >
                                    <Trash2 className="w-3 h-3" />
                                </button>
                            </div>
                        </div>
                    </MobileExpandableExtra>
                </div>

                {/* ── Desktop Action Buttons Footer ── */}
                <div className="hidden sm:flex pt-2 border-t border-[#EAEFF4] mt-auto items-center gap-1.5">
                    <button
                        type="button"
                        onClick={() => onEdit(pkg)}
                        className="flex-1 min-h-[34px] py-1 px-2.5 rounded-lg bg-brand-accent/10 hover:bg-brand-accent text-brand-accent hover:text-white font-bold text-[11px] transition-all flex items-center justify-center gap-1.5 group/btn cursor-pointer shadow-xs touch-manipulation"
                        title={'Edit Paket'}
                        aria-label={'Edit Paket'}
                    >
                        <Pencil className="w-3.5 h-3.5 transition-transform group-hover/btn:scale-110 flex-shrink-0" />
                        <span className="inline">{'Edit Paket'}</span>
                    </button>

                    <button
                        type="button"
                        onClick={() => onDuplicate(pkg)}
                        className="w-9 h-9 rounded-lg bg-[#F4F6F9] hover:bg-brand-accent/10 text-[#5A6A85] hover:text-brand-accent border border-[#EAEFF4] transition-all cursor-pointer flex items-center justify-center flex-shrink-0 touch-manipulation"
                        title="Duplikasi ke Wilayah Lain"
                        aria-label="Duplikasi ke Wilayah Lain"
                    >
                        <Copy className="w-4 h-4" />
                    </button>

                    {onShare && (
                        <button
                            type="button"
                            onClick={() => onShare(pkg)}
                            className="w-9 h-9 rounded-lg bg-[#F4F6F9] hover:bg-brand-accent/10 text-[#5A6A85] hover:text-brand-accent border border-[#EAEFF4] transition-all cursor-pointer flex items-center justify-center flex-shrink-0 touch-manipulation"
                            title="Bagikan Tautan Paket"
                            aria-label="Bagikan Tautan Paket"
                        >
                            <Share2 className="w-4 h-4" />
                        </button>
                    )}

                    <button
                        type="button"
                        onClick={() => onDelete(pkg.id)}
                        className="w-9 h-9 rounded-lg bg-[#F4F6F9] hover:bg-red-600/10 text-[#5A6A85] hover:text-red-600 border border-[#EAEFF4] hover:border-red-600/20 transition-all cursor-pointer flex items-center justify-center flex-shrink-0 touch-manipulation"
                        title="Hapus Paket"
                        aria-label="Hapus Paket"
                    >
                        <Trash2 className="w-4 h-4" />
                    </button>
                </div>
            </div>
        </div>
    );
};
