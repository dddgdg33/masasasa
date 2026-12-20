import React from 'react';
import { VendorPortfolio } from '../../../types';
import { INITIAL_VISIBLE_PORTFOLIOS } from '../hooks/useVendorPublicProfile';
import { handlePublicImageError } from '../utils/publicProfileHelpers';

interface VendorPortfolioSectionProps {
    categories: string[];
    activeFilter: string;
    onFilterChange: (category: string) => void;
    visiblePortfolios: VendorPortfolio[];
    filteredCount: number;
    hasMore: boolean;
    showAll: boolean;
    onToggleShowAll: () => void;
    onPortfolioClick: (id: string) => void;
}

export const VendorPortfolioSection: React.FC<VendorPortfolioSectionProps> = ({
    categories,
    activeFilter,
    onFilterChange,
    visiblePortfolios,
    filteredCount,
    hasMore,
    showAll,
    onToggleShowAll,
    onPortfolioClick,
}) => (
    <section id="portfolio" className="py-10 md:py-16 px-4 sm:px-6 bg-[#f5f5f5]">
        <div className="max-w-7xl mx-auto">
            <div className="text-center mb-6 sm:mb-8">
                <p
                    className="text-[#737373] text-[10px] sm:text-xs tracking-[0.3em] uppercase mb-2 sm:mb-3"
                    style={{ fontFamily: 'Inter, sans-serif' }}
                >
                    Our Work
                </p>
                <h2 className="text-xl sm:text-3xl md:text-4xl text-[#171717] font-medium">Portfolio</h2>
            </div>

            {categories.length > 1 && (
                <div className="flex flex-wrap items-center justify-center gap-1.5 sm:gap-2 mb-6 sm:mb-8">
                    {categories.map(cat => (
                        <button
                            key={cat}
                            onClick={() => onFilterChange(cat)}
                            className={`px-3 py-1 sm:px-4 sm:py-1.5 rounded-full text-[10px] sm:text-xs tracking-[0.15em] uppercase border transition-all duration-200 ${
                                activeFilter === cat
                                    ? 'bg-[#171717] text-white border-[#171717]'
                                    : 'bg-transparent text-[#737373] border-[#a3a3a3] hover:border-[#171717] hover:text-[#171717]'
                            }`}
                            style={{ fontFamily: 'Inter, sans-serif' }}
                        >
                            {cat}
                        </button>
                    ))}
                </div>
            )}

            <div className="grid grid-cols-2 lg:grid-cols-3 gap-2 sm:gap-4">
                {visiblePortfolios.map(portfolio => {
                    const thumb =
                        portfolio.cover_image_url ||
                        (portfolio.images && portfolio.images.length > 0 ? portfolio.images[0].url : null);

                    return (
                        <button
                            key={portfolio.id}
                            onClick={() => onPortfolioClick(portfolio.id)}
                            className="vendor-portfolio-card relative overflow-hidden group block text-left w-full aspect-square"
                        >
                            {thumb ? (
                                <img
                                    src={thumb}
                                    alt={portfolio.title}
                                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                                    loading="lazy"
                                    decoding="async"
                                    onError={handlePublicImageError}
                                />
                            ) : (
                                <div className="w-full h-full bg-[#e5e5e5] flex items-center justify-center">
                                    <span className="text-[#737373] text-xs">No Image</span>
                                </div>
                            )}
                            <div className="absolute inset-0 bg-black/0 group-hover:bg-black/45 transition-all duration-500" />
                            <div className="absolute inset-0 flex flex-col items-center justify-end pb-4 sm:pb-6 px-3 sm:px-4 opacity-0 group-hover:opacity-100 transition-opacity duration-400">
                                <span
                                    className="text-white/70 text-[10px] tracking-[0.3em] uppercase mb-1"
                                    style={{ fontFamily: 'Inter, sans-serif' }}
                                >
                                    {portfolio.category}
                                </span>
                                <h3 className="text-white text-base sm:text-xl font-medium text-center">{portfolio.title}</h3>
                                <p
                                    className="text-white/60 text-[10px] sm:text-xs mt-1.5 sm:mt-2 tracking-widest"
                                    style={{ fontFamily: 'Inter, sans-serif' }}
                                >
                                    {portfolio.images?.length || 0} foto · Lihat Detail →
                                </p>
                            </div>
                            <div className="absolute bottom-0 left-0 right-0 p-3 sm:p-4 bg-gradient-to-t from-black/65 to-transparent group-hover:opacity-0 transition-opacity duration-300">
                                <p
                                    className="vendor-portfolio-category text-white/70 text-[9px] tracking-widest uppercase mb-1"
                                    style={{ fontFamily: 'Inter, sans-serif' }}
                                >
                                    {portfolio.category}
                                </p>
                                <p className="vendor-portfolio-title text-white font-light text-sm sm:text-base leading-tight line-clamp-2">
                                    {portfolio.title}
                                </p>
                            </div>
                        </button>
                    );
                })}
            </div>

            {filteredCount === 0 && (
                <div className="text-center py-16 text-[#737373]">Tidak ada portofolio dalam kategori ini.</div>
            )}

            {hasMore && (
                <div className="mt-8 sm:mt-10 flex justify-center">
                    <button
                        onClick={onToggleShowAll}
                        className="group inline-flex items-center gap-2 sm:gap-3 border border-[#171717]/30 text-[#171717] text-[11px] sm:text-xs tracking-[0.25em] uppercase px-6 py-3 sm:px-10 sm:py-4 hover:bg-[#171717] hover:text-white transition-all duration-300"
                        style={{ fontFamily: 'Inter, sans-serif' }}
                    >
                        {showAll ? (
                            <>
                                <svg
                                    className="w-4 h-4 transition-transform duration-300 group-hover:scale-110"
                                    fill="none"
                                    stroke="currentColor"
                                    viewBox="0 0 24 24"
                                >
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M5 15l7-7 7 7" />
                                </svg>
                                Sembunyikan
                            </>
                        ) : (
                            <>
                                Lihat Lebih Banyak
                                <svg
                                    className="w-4 h-4 transition-transform duration-300 group-hover:scale-110"
                                    fill="none"
                                    stroke="currentColor"
                                    viewBox="0 0 24 24"
                                >
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19 9l-7 7-7-7" />
                                </svg>
                                <span className="ml-1 text-[#737373] group-hover:text-white/70 text-[10px]">
                                    (+{filteredCount - INITIAL_VISIBLE_PORTFOLIOS})
                                </span>
                            </>
                        )}
                    </button>
                </div>
            )}
        </div>
    </section>
);
