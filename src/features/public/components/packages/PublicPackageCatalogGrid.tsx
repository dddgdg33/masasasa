import React, { useState } from 'react';
import { ListOrdered, MapPin, ShieldCheck, ChevronLeft, ChevronRight } from 'lucide-react';
import { AddOn, Package, REGIONS } from '../../../../types';
import { CameraIcon, CheckIcon } from '../../../../constants';
import { formatCurrency } from '../../../../utils/currency';
import { usePhotoSlideshow } from '../../hooks/usePhotoSlideshow';

const CARD_SLIDE_INTERVAL_MS = 4000;

const categoryDescriptions: Record<string, string> = {
    'Pernikahan': 'Layanan profesional untuk mendukung kelancaran hari bahagia Anda. Yuk konsultasikan kebutuhan Anda sekarang.',
    'Lamaran / Engagement': 'Momen spesial komitmen Anda akan kami layani dengan sepenuh hati.',
    'Ulang Tahun': 'Rayakan pertambahan usia dengan layanan terbaik yang menyenangkan.',
    'Corporate / Event': 'Dukungan profesional untuk kesuksesan Acara Pernikahan perusahaan dan gathering Anda.',
    'Wisuda': 'Rayakan pencapaian akademik Anda dengan layanan spesial dari kami.',
    'Keluarga': 'Menciptakan momen berharga dan layanan terbaik untuk kebahagiaan keluarga Anda.',
};

const NOTE_ITEM_PATTERN = /^(note|catatan)\b/i;

const PackageItemRow: React.FC<{ text: string }> = ({ text }) =>
    NOTE_ITEM_PATTERN.test(text.trim()) ? (
        <p className="border-t border-brand-border pt-2 font-semibold text-brand-text-light">{text}</p>
    ) : (
        <div className="flex items-center gap-2">
            <CheckIcon className="w-4 h-4 text-brand-accent shrink-0" />
            <span>{text}</span>
        </div>
    );

const AddOnItem: React.FC<{ addOn: AddOn }> = ({ addOn }) => (
    <div className="flex items-baseline justify-between gap-3 px-4 py-3 sm:px-5 border-b border-brand-border/70 last:border-b-0">
        <p className="text-sm font-semibold text-brand-text-light leading-snug">{addOn.name}</p>
        <p className="text-sm font-semibold tabular-nums text-brand-text-light shrink-0">{formatCurrency(addOn.price)}</p>
    </div>
);

interface PublicPackageCatalogGridProps {
    packagesByCategory: Record<string, Package[]>;
    visibleAddOns: AddOn[];
    selectedRegion: string | null;
    mostPopularPackageId: string | null;
    onShowAllRegions: () => void;
    onOpenTermsModal: () => void;
    onOpenWorkflowModal: () => void;
    onOpenBookingModal: (pkg: Package) => void;
}

const PackageCard: React.FC<{ pkg: Package; mostPopularPackageId: string | null; onOpenBookingModal: (pkg: Package) => void; onOpenTermsModal: () => void; onOpenWorkflowModal: () => void; index: number }> = ({ pkg, mostPopularPackageId, onOpenBookingModal, onOpenTermsModal, onOpenWorkflowModal, index }) => {
    const [isPaused, setIsPaused] = useState(false);
    const images = pkg.coverImages && pkg.coverImages.length > 0 ? pkg.coverImages : [];
    const { index: currentImageIndex, previousIndex: previousImageIndex, goTo } = usePhotoSlideshow(images, {
        intervalMs: CARD_SLIDE_INTERVAL_MS,
        paused: isPaused,
    });

    const totalImages = images.length;

    const nextImage = () => {
        if (totalImages > 1) {
            goTo((currentImageIndex + 1) % totalImages);
        }
    };

    const prevImage = () => {
        if (totalImages > 1) {
            goTo((currentImageIndex - 1 + totalImages) % totalImages);
        }
    };

    return (
        <div
            className="relative bg-brand-surface rounded-2xl border border-brand-border shadow-sm flex flex-col overflow-hidden transition-all duration-300 hover:-translate-y-1 hover:shadow-lg widget-animate"
            style={{ animationDelay: `${200 + index * 100}ms` }}
        >
            {pkg.id === mostPopularPackageId && (
                <div className="absolute top-4 right-4 solid-orange text-white text-xs font-semibold px-3.5 py-1.5 rounded-full shadow-md z-10">
                    Paling Populer
                </div>
            )}
            <div
                className="package-card-cover w-full aspect-video sm:aspect-auto sm:h-56 bg-brand-bg relative overflow-hidden group"
                onMouseEnter={() => setIsPaused(true)}
                onMouseLeave={() => setIsPaused(false)}
            >
                {totalImages > 0 ? (
                    <>
                        {previousImageIndex !== null && (
                            <img
                                src={images[previousImageIndex]}
                                alt=""
                                aria-hidden="true"
                                className="absolute inset-0 h-full w-full object-cover"
                                decoding="async"
                            />
                        )}
                        <img
                            key={currentImageIndex}
                            src={images[currentImageIndex]}
                            alt={`${pkg.name} ${currentImageIndex + 1}`}
                            loading="lazy"
                            className="package-slide-enter absolute inset-0 h-full w-full object-cover"
                            decoding="async"
                            onError={(e) => {
                                e.currentTarget.style.display = 'none';
                            }}
                        />
                        {totalImages > 1 && (
                            <>
                                <button
                                    type="button"
                                    onClick={prevImage}
                                    className="absolute left-2 top-1/2 -translate-y-1/2 p-2.5 rounded-full bg-black/60 hover:bg-black/80 text-white transition-all z-10 opacity-0 group-hover:opacity-100 transform -translate-x-2 group-hover:translate-x-0"
                                >
                                    <ChevronLeft className="w-5 h-5" />
                                </button>
                                <button
                                    type="button"
                                    onClick={nextImage}
                                    className="absolute right-2 top-1/2 -translate-y-1/2 p-2.5 rounded-full bg-black/60 hover:bg-black/80 text-white transition-all z-10 opacity-0 group-hover:opacity-100 transform translate-x-2 group-hover:translate-x-0"
                                >
                                    <ChevronRight className="w-5 h-5" />
                                </button>
                            </>
                        )}
                    </>
                ) : (
                    <div className="w-full h-full bg-brand-bg/60 flex items-center justify-center">
                        <CameraIcon className="w-12 h-12 text-brand-text-secondary/50" />
                    </div>
                )}
            </div>
            {totalImages > 1 && (
                <div className="hidden items-center justify-center gap-2 border-b border-brand-border/60 py-3 sm:flex">
                    {images.map((_, idx) => (
                        <button
                            key={idx}
                            type="button"
                            onClick={() => goTo(idx)}
                            aria-label={`Tampilkan foto ${idx + 1}`}
                            aria-current={idx === currentImageIndex}
                            className={`h-2.5 rounded-full transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-accent focus-visible:ring-offset-2 ${
                                idx === currentImageIndex ? 'w-5 bg-brand-accent' : 'w-2.5 bg-brand-border hover:bg-brand-text-secondary/40'
                            }`}
                        />
                    ))}
                </div>
            )}
            <div className="p-5 md:p-6 flex flex-col flex-grow space-y-4">
                <h4 className="package-card-title text-lg md:text-xl font-semibold text-brand-text-light leading-snug">{pkg.name}</h4>
                {pkg.durationOptions?.length ? (
                    <div className="space-y-2">
                        <p className="package-duration-heading text-xs font-semibold text-brand-text-secondary">Pilihan Durasi</p>
                        <div className="package-duration-row flex flex-nowrap gap-2 overflow-x-auto pb-1">
                            {pkg.durationOptions.map(option => (
                                <div key={option.label} className="package-duration-item flex flex-col gap-1.5 shrink-0">
                                    <div className="package-duration-option flex items-center rounded-xl border border-brand-border bg-brand-bg/50 px-3 py-2 text-xs">
                                        <span className="package-duration-label font-semibold text-brand-text-secondary">
                                            {option.label}{option.default ? ' · Default' : ''}
                                        </span>
                                    </div>
                                    <span className="package-duration-price font-semibold text-brand-text-light text-2xl md:text-3xl">
                                        {formatCurrency(option.price)}
                                    </span>
                                </div>
                            ))}
                        </div>
                    </div>
                ) : (
                    <p className="package-main-price text-2xl md:text-3xl font-semibold text-brand-text-light">
                        {formatCurrency(pkg.price)}
                    </p>
                )}
                <div className="package-desc-text space-y-2 text-xs md:text-sm text-brand-text-secondary flex-grow pt-2">
                    {pkg.photographers && (
                        <div className="flex items-center gap-2"><CheckIcon className="w-4 h-4 text-brand-accent shrink-0" /><span>{pkg.photographers}</span></div>
                    )}
                    {pkg.videographers && (
                        <div className="flex items-center gap-2"><CheckIcon className="w-4 h-4 text-brand-accent shrink-0" /><span>{pkg.videographers}</span></div>
                    )}
                    {pkg.digitalItems.length > 0 && pkg.digitalItems.map((item, i) => (
                        <PackageItemRow key={`d-${i}`} text={item} />
                    ))}
                    {pkg.physicalItems.length > 0 && pkg.physicalItems.map((item, i) => (
                        <PackageItemRow key={`p-${i}`} text={item.name} />
                    ))}
                </div>
                <div className="pt-4 border-t border-brand-border mt-auto space-y-3">
                    <button
                        type="button"
                        onClick={() => onOpenBookingModal(pkg)}
                        className="package-booking-button button-primary w-full text-center"
                    >
                        Booking Package Ini
                    </button>
                    <div className="grid grid-cols-2 gap-2">
                        <button
                            type="button"
                            onClick={onOpenTermsModal}
                            className="package-terms-button w-full text-center"
                        >
                            <ShieldCheck className="w-4 h-4" />
                            Syarat & Ketentuan
                        </button>
                        <button
                            type="button"
                            onClick={onOpenWorkflowModal}
                            className="package-workflow-button w-full text-center"
                        >
                            <ListOrdered className="w-4 h-4" />
                            Workflow
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

const PACKAGES_PER_CATEGORY_PAGE = 4;

export const PublicPackageCatalogGrid: React.FC<PublicPackageCatalogGridProps> = ({
    packagesByCategory,
    visibleAddOns,
    selectedRegion,
    mostPopularPackageId,
    onShowAllRegions,
    onOpenTermsModal,
    onOpenWorkflowModal,
    onOpenBookingModal,
}) => {
    const [expandedCategories, setExpandedCategories] = useState<Record<string, number>>({});

    const showMoreInCategory = (category: string) => {
        setExpandedCategories(prev => ({
            ...prev,
            [category]: (prev[category] ?? PACKAGES_PER_CATEGORY_PAGE) + PACKAGES_PER_CATEGORY_PAGE,
        }));
    };

    return (
    <div className="grid lg:grid-cols-3 gap-8 md:gap-10 items-start">
        <section className="lg:col-span-2 min-w-0 space-y-16">
            {Object.keys(packagesByCategory).length === 0 && (
                <div className="text-center py-16 bg-brand-surface rounded-2xl border border-brand-border p-8">
                    <MapPin className="w-12 h-12 mx-auto text-brand-text-secondary mb-3 opacity-40" />
                    <h4 className="text-lg font-semibold text-brand-text-light">Belum Ada Paket untuk Wilayah Ini</h4>
                    <p className="text-sm text-brand-text-secondary mt-1 max-w-md mx-auto">
                        Saat ini belum ada paket yang terdaftar khusus untuk wilayah {selectedRegion ? (REGIONS.find(r => r.value.toLowerCase() === selectedRegion.toLowerCase())?.label || selectedRegion) : ''}.
                    </p>
                    <button
                        type="button"
                        onClick={onShowAllRegions}
                        className="mt-6 px-5 py-2.5 rounded-xl bg-brand-accent text-white text-xs font-semibold shadow-sm cursor-pointer hover:bg-brand-accent-hover transition-colors"
                    >
                        Tampilkan Semua Wilayah
                    </button>
                </div>
            )}
            {Object.entries(packagesByCategory).map(([category, pkgs]) => {
                const visibleCount = expandedCategories[category] ?? PACKAGES_PER_CATEGORY_PAGE;
                const visiblePkgs = pkgs.slice(0, visibleCount);
                const remaining = pkgs.length - visiblePkgs.length;
                return (
                <div key={category} className="space-y-6">
                    <div className="max-w-2xl">
                        <h3 className="package-category-title text-2xl md:text-3xl font-semibold text-brand-text-light tracking-tight">{category}</h3>
                        <p className="package-category-description text-brand-text-secondary mt-2 text-sm md:text-base leading-relaxed">
                            {categoryDescriptions[category] || `Berbagai pilihan Package untuk kebutuhan ${category.toLowerCase()} Anda.`}
                        </p>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-8">
                        {visiblePkgs.map((pkg, index) => (
                            <PackageCard
                                key={pkg.id}
                                pkg={pkg}
                                mostPopularPackageId={mostPopularPackageId}
                                onOpenBookingModal={onOpenBookingModal}
                                onOpenTermsModal={onOpenTermsModal}
                                onOpenWorkflowModal={onOpenWorkflowModal}
                                index={index}
                            />
                        ))}
                    </div>
                    {remaining > 0 && (
                        <div className="flex justify-center pt-2">
                            <button
                                type="button"
                                onClick={() => showMoreInCategory(category)}
                                className="px-6 py-2.5 rounded-xl border border-brand-border bg-brand-surface text-brand-text-light text-xs font-semibold hover:border-brand-accent hover:text-brand-accent transition-colors"
                            >
                                Lihat {Math.min(remaining, PACKAGES_PER_CATEGORY_PAGE)} Paket Lainnya ({remaining} tersisa)
                            </button>
                        </div>
                    )}
                </div>
                );
            })}
        </section>

        {visibleAddOns.length > 0 && (
            <aside className="lg:col-span-1 min-w-0 lg:sticky lg:top-8 widget-animate" style={{ animationDelay: '500ms' }}>
                <div className="overflow-hidden rounded-2xl border border-brand-border bg-brand-surface shadow-sm">
                    <div className="px-4 py-4 sm:px-5 border-b border-brand-border">
                        <div className="flex items-center justify-between gap-3">
                            <h3 className="text-base font-semibold text-brand-text-light">Tambahan Opsional</h3>
                            <span className="shrink-0 rounded-full bg-brand-accent/10 px-2.5 py-0.5 text-xs font-semibold text-brand-accent">
                                {visibleAddOns.length}
                            </span>
                        </div>
                        <p className="mt-1 text-xs text-brand-text-secondary">
                            {selectedRegion ? `Layanan tambahan untuk wilayah ${selectedRegion.toUpperCase()}` : 'Layanan tambahan untuk semua wilayah'}
                        </p>
                    </div>
                    <div>
                        {visibleAddOns.map(addOn => (
                            <AddOnItem key={addOn.id} addOn={addOn} />
                        ))}
                    </div>
                </div>
            </aside>
        )}
    </div>
    );
};
