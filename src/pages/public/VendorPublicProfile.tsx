import React from 'react';
import { VendorHeroSection } from './components/VendorHeroSection';
import { VendorPortfolioSection } from './components/VendorPortfolioSection';
import { VendorPublicNav } from './components/VendorPublicNav';
import { VendorExtraSections } from './components/VendorExtraSections';
import { useVendorPublicProfile } from './hooks/useVendorPublicProfile';

const VendorPublicProfile: React.FC = () => {
    const state = useVendorPublicProfile();

    if (state.loading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-[#f5f5f5]">
                <div className="flex flex-col items-center gap-4">
                    <div className="w-8 h-8 border-2 border-[#525252] border-t-transparent rounded-full animate-spin" />
                    <p className="text-xs tracking-[0.3em] uppercase text-gray-400" style={{ fontFamily: 'Inter, sans-serif' }}>
                        Loading
                    </p>
                </div>
            </div>
        );
    }

    return (
        <div className="vendor-public-profile min-h-screen bg-[#f5f5f5]" style={{ fontFamily: "'Inter', sans-serif" }}>
            <VendorPublicNav
                profile={state.profile}
                vendorName={state.vendorName}
                whatsappUrl={state.whatsappUrl}
                menuOpen={state.menuOpen}
                onToggleMenu={() => state.setMenuOpen(prev => !prev)}
                onCloseMenu={() => state.setMenuOpen(false)}
                onScrollTo={state.scrollTo}
            />

            <VendorHeroSection
                profile={state.profile}
                currentHeroIndex={state.currentHeroIndex}
                whatsappUrl={state.whatsappUrl}
            />

            {(state.portfolios.length > 0 || state.portfolioTotal > 0 || state.categories.length > 1) && (
                <VendorPortfolioSection
                    categories={state.categories}
                    activeFilter={state.activeFilter}
                    onFilterChange={state.handleFilterChange}
                    visiblePortfolios={state.visiblePortfolios}
                    filteredCount={state.filteredCount}
                    hasMore={state.hasMore}
                    loadingMore={state.loadingMore}
                    loadingPortfolios={state.loadingPortfolios}
                    onLoadMore={state.loadMorePortfolios}
                    onPortfolioClick={state.handlePortfolioClick}
                />
            )}

            <VendorExtraSections
                profile={state.profile}
                vendorName={state.vendorName}
                whatsappUrl={state.whatsappUrl}
                categories={state.categories}
                openFaqIds={state.openFaqIds}
                onToggleFaq={state.toggleFaq}
                onSelectCategoryAndScroll={cat => {
                    state.handleFilterChange(cat);
                    state.scrollTo('portfolio');
                }}
                onScrollTo={state.scrollTo}
            />
        </div>
    );
};

export default VendorPublicProfile;
