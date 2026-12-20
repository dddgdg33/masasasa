import React from 'react';
import { Link } from 'react-router-dom';
import { ChevronRight, MapPin, Package as PackageIcon, PackagePlus } from 'lucide-react';
import { formatCompactCurrency } from '../../../utils/currency';

export interface PackageRegionSummary {
    slug: string;
    label: string;
    regionValue: string;
    packageCount: number;
    addOnCount: number;
    minPrice: number;
    maxPrice: number;
}

interface PackageRegionCardsProps {
    regions: PackageRegionSummary[];
    basePath: string;
}

export const PackageRegionCards: React.FC<PackageRegionCardsProps> = ({ regions, basePath }) => (
    <section className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#EAEFF4] pb-2">
            <div className="flex items-center gap-2">
                <MapPin className="h-4 w-4 text-brand-accent" />
                <h3 className="text-sm font-bold text-[#2A3547] sm:text-base">Wilayah Layanan</h3>
            </div>
            <span className="text-[10px] font-semibold text-[#5A6A85] sm:text-xs">
                {regions.length} wilayah
            </span>
        </div>

        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 sm:gap-3 lg:grid-cols-3 2xl:grid-cols-4">
            {regions.map(region => (
                <Link
                    key={region.slug}
                    to={`${basePath}/${encodeURIComponent(region.slug)}`}
                    className="group flex min-h-[88px] items-center gap-3 rounded-xl border border-[#EAEFF4] bg-white p-3 shadow-[0_4px_16px_rgba(0,0,0,0.03)] transition-all hover:border-brand-accent/30 hover:shadow-[0_8px_24px_rgba(0,0,0,0.07)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-accent/40 focus-visible:ring-offset-2 sm:rounded-2xl sm:p-4"
                >
                    <span className="solid-blue flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-xl text-white sm:h-12 sm:w-12">
                        <MapPin className="h-5 w-5" />
                    </span>

                    <span className="min-w-0 flex-1">
                        <span className="block truncate text-sm font-bold text-[#2A3547] sm:text-base">
                            {region.label}
                        </span>
                        <span className="mt-1 flex flex-wrap items-center gap-x-2.5 gap-y-0.5 text-[11px] text-[#5A6A85]">
                            <span className="inline-flex items-center gap-1">
                                <PackageIcon className="h-3.5 w-3.5 text-brand-accent" />
                                {region.packageCount} paket
                            </span>
                            <span className="inline-flex items-center gap-1">
                                <PackagePlus className="h-3.5 w-3.5 text-cyan-600" />
                                {region.addOnCount} add-on
                            </span>
                        </span>
                        <span className="mt-1 block truncate text-[11px] font-semibold text-[#2A3547] sm:text-xs">
                            {region.minPrice > 0
                                ? `${formatCompactCurrency(region.minPrice)} - ${formatCompactCurrency(region.maxPrice)}`
                                : 'Belum ada harga'}
                        </span>
                    </span>

                    <ChevronRight className="h-4 w-4 flex-shrink-0 text-[#5A6A85] transition-transform group-hover:translate-x-0.5 group-hover:text-brand-accent" />
                </Link>
            ))}
        </div>
    </section>
);

export default PackageRegionCards;
