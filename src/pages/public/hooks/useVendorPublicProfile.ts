import { useCallback, useEffect, useState } from 'react';
import { VendorPortfolio, VendorProfile } from '../../../types';
import { getVendorProfile } from '../../../services/vendorProfile';
import { listVendorPortfolios } from '../../../services/vendorPortfolios';
import { useSupabaseRealtimeRefresh } from '../../../hooks/useSupabaseRealtimeRefresh';
import { formatWhatsAppUrl } from '../utils/publicProfileHelpers';

export const INITIAL_VISIBLE_PORTFOLIOS = 6;

const categoryKey = (category: string) => category.trim().toLowerCase();

export function useVendorPublicProfile() {
    const [profile, setProfile] = useState<VendorProfile | null>(null);
    const [portfolios, setPortfolios] = useState<VendorPortfolio[]>([]);
    const [loading, setLoading] = useState(true);
    const [menuOpen, setMenuOpen] = useState(false);
    const [activeFilter, setActiveFilter] = useState<string>('Semua');
    const [showAll, setShowAll] = useState(false);
    const [currentHeroIndex, setCurrentHeroIndex] = useState(0);
    const [openFaqIds, setOpenFaqIds] = useState<string[]>([]);

    const loadData = useCallback(async () => {
        try {
            const [profileData, portfoliosData] = await Promise.all([
                getVendorProfile(),
                listVendorPortfolios(),
            ]);
            setProfile(profileData);
            setPortfolios(portfoliosData);
        } catch (error) {
            console.error('Error loading vendor public profile:', error);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        void loadData();
    }, [loadData]);

    useSupabaseRealtimeRefresh(
        'public-vendor-profile',
        ['vendor_profiles', 'vendor_portfolios'],
        loadData,
        { realtime: false, refreshOnFocus: false },
    );

    useEffect(() => {
        if (!profile?.hero_images || profile.hero_images.length <= 1) return;
        const interval = setInterval(() => {
            setCurrentHeroIndex(prev => (prev + 1) % profile.hero_images!.length);
        }, 5000);
        return () => clearInterval(interval);
    }, [profile?.hero_images]);

    const categoryLabels = Array.from(
        new Map(
            portfolios
                .map(portfolio => portfolio.category.trim())
                .filter(Boolean)
                .map(category => [categoryKey(category), category]),
        ).values(),
    );

    const categories = ['Semua', ...categoryLabels];
    const filteredPortfolios =
        activeFilter === 'Semua'
            ? portfolios
            : portfolios.filter(portfolio => categoryKey(portfolio.category) === categoryKey(activeFilter));

    const handleFilterChange = (category: string) => {
        setActiveFilter(category);
        setShowAll(false);
    };

    const toggleFaq = (faqId: string) => {
        setOpenFaqIds(prev => (prev.includes(faqId) ? prev.filter(id => id !== faqId) : [...prev, faqId]));
    };

    const visiblePortfolios = showAll ? filteredPortfolios : filteredPortfolios.slice(0, INITIAL_VISIBLE_PORTFOLIOS);
    const hasMore = filteredPortfolios.length > INITIAL_VISIBLE_PORTFOLIOS;

    const scrollTo = (id: string) => {
        const el = document.getElementById(id);
        if (el) {
            el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
        setMenuOpen(false);
    };

    const handlePortfolioClick = (id: string) => {
        window.location.hash = `#/portfolio/${id}`;
    };

    const whatsappUrl = profile?.whatsapp_number ? formatWhatsAppUrl(profile.whatsapp_number) : null;
    const vendorName = profile?.hero_title || 'Photography';

    return {
        profile,
        portfolios,
        loading,
        menuOpen,
        setMenuOpen,
        activeFilter,
        showAll,
        setShowAll,
        currentHeroIndex,
        openFaqIds,
        categories,
        filteredPortfolios,
        visiblePortfolios,
        hasMore,
        whatsappUrl,
        vendorName,
        handleFilterChange,
        toggleFaq,
        scrollTo,
        handlePortfolioClick,
    };
}
