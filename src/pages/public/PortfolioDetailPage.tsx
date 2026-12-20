import React, { useEffect, useState } from 'react';
import { ZoomIn } from 'lucide-react';
import { VendorPortfolio } from '../../types';
import { getVendorPortfolio } from '../../services/vendorPortfolios';
import { getVendorProfile } from '../../services/vendorProfile';
import { useSupabaseRealtimeRefresh } from '../../hooks/useSupabaseRealtimeRefresh';
import { getEmbedVideoUrl } from '../../utils/videoUtils';
import { PortfolioLightboxModal } from './components/PortfolioLightboxModal';
import {
    formatWhatsAppUrl,
    handlePublicImageError,
    WhatsAppGlyph,
} from './utils/publicProfileHelpers';

const PortfolioDetailPage: React.FC = () => {
    const [portfolio, setPortfolio] = useState<VendorPortfolio | null>(null);
    const [vendorName, setVendorName] = useState('');
    const [waNumber, setWaNumber] = useState('');
    const [loading, setLoading] = useState(true);
    const [lightboxImg, setLightboxImg] = useState<string | null>(null);
    const [lightboxIndex, setLightboxIndex] = useState<number>(0);
    const [refreshVersion, setRefreshVersion] = useState(0);

    useSupabaseRealtimeRefresh(
        'public-portfolio-detail',
        ['vendor_profiles', 'vendor_portfolios'],
        () => {
            setRefreshVersion(version => version + 1);
        },
        { realtime: false, refreshOnFocus: false },
    );

    useEffect(() => {
        const hash = window.location.hash;
        const match = hash.match(/#\/portfolio\/(.+)/);
        const id = match ? match[1] : null;

        const loadData = async () => {
            try {
                const [profileData] = await Promise.all([getVendorProfile()]);
                if (profileData) {
                    setVendorName(profileData.hero_title || '');
                    setWaNumber(profileData.whatsapp_number || '');
                }
                if (id) {
                    const portfolioData = await getVendorPortfolio(id);
                    if (portfolioData) setPortfolio(portfolioData);
                }
            } catch (e) {
                console.error(e);
            } finally {
                setLoading(false);
            }
        };
        void loadData();
    }, [refreshVersion]);

    const images = portfolio?.images || [];

    const openLightbox = (idx: number) => {
        setLightboxIndex(idx);
        setLightboxImg(images[idx].url);
    };

    const prevImage = (e: React.MouseEvent) => {
        e.stopPropagation();
        const newIdx = (lightboxIndex - 1 + images.length) % images.length;
        setLightboxIndex(newIdx);
        setLightboxImg(images[newIdx].url);
    };

    const nextImage = (e: React.MouseEvent) => {
        e.stopPropagation();
        const newIdx = (lightboxIndex + 1) % images.length;
        setLightboxIndex(newIdx);
        setLightboxImg(images[newIdx].url);
    };

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-[#f7f4f0]">
                <div className="flex flex-col items-center gap-4">
                    <div className="w-10 h-10 border-2 border-[#c9a87c] border-t-transparent rounded-full animate-spin" />
                    <p className="text-sm text-gray-400 font-light tracking-widest uppercase">Loading</p>
                </div>
            </div>
        );
    }

    if (!portfolio) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-[#f7f4f0]">
                <div className="text-center">
                    <p className="text-gray-400 text-xl font-light mb-6">Portfolio tidak ditemukan</p>
                    <a href="#/profile" className="text-sm text-[#c9a87c] underline">
                        ← Kembali ke Profil
                    </a>
                </div>
            </div>
        );
    }

    const embedVideoUrl = portfolio.youtube_url ? getEmbedVideoUrl(portfolio.youtube_url) || portfolio.youtube_url : null;

    return (
        <div
            className="min-h-screen bg-[#f7f4f0] font-[Cormorant_Garamond,serif]"
            style={{ fontFamily: "'Cormorant Garamond', 'Georgia', serif" }}
        >
            <link
                href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,300;0,400;0,500;0,600;1,300;1,400&family=Montserrat:wght@300;400;500&display=swap"
                rel="stylesheet"
            />

            <nav className="fixed top-0 left-0 right-0 z-40 bg-[#f7f4f0]/90 backdrop-blur-md border-b border-[#e5ddd4]">
                <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
                    <a
                        href="#/profile"
                        className="text-[#8a7260] text-xs tracking-[0.2em] uppercase font-medium"
                        style={{ fontFamily: 'Montserrat, sans-serif' }}
                    >
                        ← Kembali
                    </a>
                    <a href="#/profile" className="text-[#3d2e22] text-xl font-light tracking-wider">
                        {vendorName || 'Photography'}
                    </a>
                    {waNumber && (
                        <a
                            href={formatWhatsAppUrl(waNumber)}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-[#8a7260] text-xs tracking-[0.2em] uppercase font-medium hover:text-[#c9a87c] transition-colors"
                            style={{ fontFamily: 'Montserrat, sans-serif' }}
                        >
                            Contact
                        </a>
                    )}
                </div>
            </nav>

            <div className="pt-20">
                {portfolio.cover_image_url ? (
                    <div className="relative w-full h-[55vh] overflow-hidden">
                        <img
                            src={portfolio.cover_image_url}
                            alt={portfolio.title}
                            className="w-full h-full object-cover"
                            loading="eager"
                            decoding="async"
                            onError={handlePublicImageError}
                        />
                        <div className="absolute inset-0 bg-black/25" />
                        <div className="absolute inset-0 flex flex-col items-center justify-center text-white text-center px-4">
                            <span
                                className="text-xs tracking-[0.3em] uppercase text-white/70 mb-3"
                                style={{ fontFamily: 'Montserrat, sans-serif' }}
                            >
                                {portfolio.category}
                            </span>
                            <h1 className="text-4xl md:text-6xl font-light tracking-wide">{portfolio.title}</h1>
                            <div className="w-12 h-px bg-white/50 mt-6 mx-auto" />
                            <p
                                className="mt-4 text-white/70 text-sm tracking-widest"
                                style={{ fontFamily: 'Montserrat, sans-serif' }}
                            >
                                {images.length} Foto
                            </p>
                        </div>
                    </div>
                ) : (
                    <div className="text-center pt-16 pb-10 px-4">
                        <span
                            className="text-xs tracking-[0.3em] uppercase text-[#8a7260] block mb-3"
                            style={{ fontFamily: 'Montserrat, sans-serif' }}
                        >
                            {portfolio.category}
                        </span>
                        <h1 className="text-4xl md:text-5xl font-light text-[#3d2e22] tracking-wide">{portfolio.title}</h1>
                        <div className="w-12 h-px bg-[#c9a87c] mt-6 mx-auto" />
                    </div>
                )}
            </div>

            {embedVideoUrl && (
                <section className="max-w-4xl mx-auto px-4 sm:px-6 pt-12 md:pt-16">
                    <div className="aspect-video w-full rounded-sm overflow-hidden shadow-lg border border-[#e5ddd4]">
                        <iframe
                            className="w-full h-full"
                            src={embedVideoUrl}
                            title="YouTube video player"
                            frameBorder="0"
                            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                            allowFullScreen
                        />
                    </div>
                </section>
            )}

            <section className="max-w-7xl mx-auto px-4 sm:px-6 py-12 md:py-16">
                {images.length > 0 ? (
                    <div className="flex flex-col gap-6 md:gap-12 max-w-4xl mx-auto">
                        {images.map((img, idx) => (
                            <div
                                key={img.id}
                                className="w-full overflow-hidden rounded-sm cursor-pointer group relative"
                                onClick={() => openLightbox(idx)}
                            >
                                <img
                                    src={img.url}
                                    alt={`${portfolio.title} - ${idx + 1}`}
                                    className="w-full h-auto object-contain group-hover:opacity-95 transition-opacity duration-500"
                                    loading="lazy"
                                    decoding="async"
                                    onError={handlePublicImageError}
                                />
                                <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-all duration-300 flex items-center justify-center opacity-0 group-hover:opacity-100">
                                    <div className="bg-white/90 backdrop-blur-sm w-10 h-10 rounded-full flex items-center justify-center shadow-lg">
                                        <ZoomIn className="w-5 h-5 text-[#3d2e22]" />
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                ) : (
                    <div className="text-center py-24 text-gray-400 font-light">
                        Belum ada foto dalam portofolio ini.
                    </div>
                )}
            </section>

            {waNumber && (
                <section className="py-16 text-center px-4">
                    <p
                        className="text-sm tracking-[0.25em] uppercase text-[#8a7260] mb-4"
                        style={{ fontFamily: 'Montserrat, sans-serif' }}
                    >
                        Suka dengan karya ini?
                    </p>
                    <h2 className="text-3xl md:text-4xl font-light text-[#3d2e22] mb-8">Hubungi Kami</h2>
                    <a
                        href={formatWhatsAppUrl(waNumber)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-3 px-8 py-3.5 bg-[#3d2e22] text-white text-sm tracking-[0.15em] uppercase hover:bg-[#c9a87c] transition-colors duration-300 rounded-sm"
                        style={{ fontFamily: 'Montserrat, sans-serif' }}
                    >
                        <WhatsAppGlyph className="w-5 h-5" />
                        Chat via WhatsApp
                    </a>
                </section>
            )}

            <footer className="border-t border-[#e5ddd4] py-8 text-center">
                <p
                    className="text-xs text-[#8a7260] tracking-widest uppercase"
                    style={{ fontFamily: 'Montserrat, sans-serif' }}
                >
                    © {new Date().getFullYear()} {vendorName || 'Photography'}
                </p>
            </footer>

            <PortfolioLightboxModal
                lightboxImg={lightboxImg}
                lightboxIndex={lightboxIndex}
                totalImages={images.length}
                onClose={() => setLightboxImg(null)}
                onPrev={prevImage}
                onNext={nextImage}
            />
        </div>
    );
};

export default PortfolioDetailPage;
