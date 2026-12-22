import { useCallback, useEffect, useState } from 'react';
import { VendorPortfolio, VendorProfile } from '../../../types';
import { getVendorProfile } from '../../../services/vendorProfile';
import {
    listPortfolioCategories,
    listPublicPortfolios,
    PUBLIC_PORTFOLIOS_PAGE_SIZE,
} from '../../../services/vendorPortfolios';
import { useSupabaseRealtimeRefresh } from '../../../hooks/useSupabaseRealtimeRefresh';
import { formatWhatsAppUrl } from '../utils/publicProfileHelpers';

export const INITIAL_VISIBLE_PORTFOLIOS = PUBLIC_PORTFOLIOS_PAGE_SIZE;

const ALL_CATEGORIES = 'Semua';
const categoryKey = (category: string) => category.trim().toLowerCase();

export function useVendorPublicProfile() {
    const [profile, setProfile] = useState<VendorProfile | null>(null);
    const [portfolios, setPortfolios] = useState<VendorPortfolio[]>([]);
    const [portfolioTotal, setPortfolioTotal] = useState(0);
    const [categoryLabels, setCategoryLabels] = useState<string[]>([]);
    const [loading, setLoading] = useState(true);
    const [loadingPortfolios, setLoadingPortfolios] = useState(false);
    const [loadingMore, setLoadingMore] = useState(false);
    const [menuOpen, setMenuOpen] = useState(false);
    const [activeFilter, setActiveFilter] = useState<string>(ALL_CATEGORIES);
    const [currentHeroIndex, setCurrentHeroIndex] = useState(0);
    const [openFaqIds, setOpenFaqIds] = useState<string[]>([]);

    const fetchPortfolios = useCallback(async (category: string, offset: number, append: boolean) => {
        const { items, total } = await listPublicPortfolios({
            category: category === ALL_CATEGORIES ? undefined : category,
            limit: PUBLIC_PORTFOLIOS_PAGE_SIZE,
            offset,
        });
        setPortfolios(prev => {
            if (!append) return items;
            const seen = new Set(prev.map(p => p.id));
            return [...prev, ...items.filter(p => !seen.has(p.id))];
        });
        setPortfolioTotal(total);
    }, []);

    const loadData = useCallback(async () => {
        try {
            const [profileData, rawCategories] = await Promise.all([
                getVendorProfile(),
                listPortfolioCategories(),
            ]);
            setProfile(profileData);
            const labels = Array.from(
                new Map(rawCategories.map(c => [categoryKey(c), c])).values(),
            );
            setCategoryLabels(labels);
            setLoadingPortfolios(true);
            await fetchPortfolios(ALL_CATEGORIES, 0, false);
        } catch (error) {
            console.error('Error loading vendor public profile:', error);
        } finally {
            setLoading(false);
            setLoadingPortfolios(false);
        }
    }, [fetchPortfolios]);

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

    const categories = [ALL_CATEGORIES, ...categoryLabels];

    const handleFilterChange = (category: string) => {
        if (category === activeFilter) return;
        setActiveFilter(category);
        setLoadingPortfolios(true);
        fetchPortfolios(category, 0, false)
            .catch(error => console.error('Error filtering portfolios:', error))
            .finally(() => setLoadingPortfolios(false));
    };

    const loadMorePortfolios = useCallback(async () => {
        if (loadingMore || portfolios.length >= portfolioTotal) return;
        setLoadingMore(true);
        try {
            await fetchPortfolios(activeFilter, portfolios.length, true);
        } catch (error) {
            console.error('Error loading more portfolios:', error);
        } finally {
            setLoadingMore(false);
        }
    }, [activeFilter, portfolios.length, portfolioTotal, loadingMore, fetchPortfolios]);

    const toggleFaq = (faqId: string) => {
        setOpenFaqIds(prev => (prev.includes(faqId) ? prev.filter(id => id !== faqId) : [...prev, faqId]));
    };

    const hasMore = portfolios.length < portfolioTotal;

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
        portfolioTotal,
        loading,
        loadingPortfolios,
        loadingMore,
        menuOpen,
        setMenuOpen,
        activeFilter,
        currentHeroIndex,
        openFaqIds,
        categories,
        visiblePortfolios: portfolios,
        filteredCount: portfolioTotal,
        hasMore,
        whatsappUrl,
        vendorName,
        handleFilterChange,
        loadMorePortfolios,
        toggleFaq,
        scrollTo,
        handlePortfolioClick,
    };
}
