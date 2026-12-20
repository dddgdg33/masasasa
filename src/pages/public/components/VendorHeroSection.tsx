import React from 'react';
import { VendorProfile } from '../../../types';
import { WhatsAppGlyph, handlePublicImageError } from '../utils/publicProfileHelpers';

interface VendorHeroSectionProps {
    profile: VendorProfile | null;
    currentHeroIndex: number;
    whatsappUrl: string | null;
}

export const VendorHeroSection: React.FC<VendorHeroSectionProps> = ({
    profile,
    currentHeroIndex,
    whatsappUrl,
}) => (
    <>
        <section id="hero" className="vendor-profile-hero relative w-full min-h-[75vh] md:min-h-screen flex items-end overflow-hidden bg-[#171717]">
            {profile?.hero_images && profile.hero_images.length > 0 ? (
                profile.hero_images.map((img, idx) => (
                    <img
                        key={idx}
                        src={img}
                        alt={`Hero ${idx + 1}`}
                        className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-1000 ${
                            idx === currentHeroIndex ? 'opacity-100' : 'opacity-0'
                        }`}
                        loading={idx === currentHeroIndex ? 'eager' : 'lazy'}
                        decoding="async"
                        onError={handlePublicImageError}
                    />
                ))
            ) : profile?.hero_image_url ? (
                <img
                    src={profile.hero_image_url}
                    alt="Hero"
                    className="absolute inset-0 w-full h-full object-cover"
                    loading="eager"
                    fetchPriority="high"
                    decoding="async"
                    onError={handlePublicImageError}
                />
            ) : (
                <div className="absolute inset-0 bg-gradient-to-b from-[#a3a3a3] to-[#737373]" />
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/25 to-black/10" />

            <div className="absolute right-4 sm:right-6 top-1/2 -translate-y-1/2 flex flex-col items-center gap-2 z-10">
                <div className="w-px h-12 sm:h-16 bg-white/40 animate-pulse" />
                <span
                    className="text-white/50 text-[10px] tracking-[0.25em] uppercase mt-2"
                    style={{ writingMode: 'vertical-rl', fontFamily: 'Inter, sans-serif' }}
                >
                    scroll
                </span>
            </div>

            <div className="vendor-profile-hero-content relative z-10 px-5 sm:px-10 md:px-16 pb-12 sm:pb-16 md:pb-24 max-w-4xl">
                <p className="text-white/75 text-[10px] sm:text-sm font-medium tracking-[0.22em] uppercase mb-3 sm:mb-5">
                    Vendor Profile
                </p>
                <h1 className="vendor-profile-hero-title text-white text-3xl sm:text-5xl md:text-7xl font-medium leading-[1.05] tracking-tight mb-4 sm:mb-5">
                    {profile?.hero_title || 'Capture Every Moment'}
                </h1>
                {profile?.hero_subtitle && (
                    <p className="vendor-profile-hero-subtitle text-white/85 text-sm sm:text-lg font-medium leading-relaxed max-w-xl mb-6 sm:mb-8">
                        {profile.hero_subtitle}
                    </p>
                )}
                {whatsappUrl && (
                    <a
                        href={whatsappUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 sm:gap-3 border border-white/50 text-white text-[11px] sm:text-xs tracking-[0.2em] uppercase px-5 py-2.5 sm:px-7 sm:py-3 hover:bg-white hover:text-[#171717] transition-all duration-300"
                        style={{ fontFamily: 'Inter, sans-serif' }}
                    >
                        <WhatsAppGlyph />
                        Get in Touch
                    </a>
                )}
            </div>
        </section>

        <section id="about" className="py-14 sm:py-20 md:py-28 px-5 sm:px-6 bg-[#f5f5f5]">
            <div className="max-w-5xl mx-auto grid gap-4 sm:gap-6 md:grid-cols-[0.7fr_2fr] md:items-start">
                <p
                    className="text-[#525252] text-[11px] sm:text-xs font-medium tracking-[0.25em] uppercase md:pt-3"
                    style={{ fontFamily: 'Inter, sans-serif' }}
                >
                    Hi, you've found us!
                </p>
                <div>
                    <h2 className="text-xl sm:text-3xl md:text-4xl text-[#171717] font-medium leading-snug mb-6 sm:mb-8">
                        {profile?.hero_subtitle ||
                            "We love these things — thought to remember, to stay as they happened. Preserving love's timeless and beautiful story about yours."}
                    </h2>
                    <div className="w-14 h-0.5 bg-[#525252]" />
                </div>
            </div>
        </section>

        {(profile?.page_banner_title || profile?.page_banner_subtitle || profile?.page_banner_image_url) && (
            <section className="relative min-h-[260px] sm:min-h-[360px] md:min-h-[460px] flex items-center overflow-hidden bg-[#262626]">
                {profile.page_banner_image_url && (
                    <img
                        src={profile.page_banner_image_url}
                        alt=""
                        className="absolute inset-0 w-full h-full object-cover"
                        loading="lazy"
                        decoding="async"
                        onError={handlePublicImageError}
                    />
                )}
                <div className="absolute inset-0 bg-gradient-to-r from-black/80 via-black/55 to-black/20" />
                <div className="relative z-10 max-w-7xl w-full mx-auto px-5 sm:px-10 md:px-16 py-12 sm:py-20">
                    <div className="max-w-2xl">
                        <p className="text-white/75 text-[10px] sm:text-xs font-medium tracking-[0.25em] uppercase mb-3 sm:mb-5">
                            Cerita Kami
                        </p>
                        {profile.page_banner_title && (
                            <h2 className="text-white text-2xl sm:text-4xl md:text-6xl font-medium tracking-tight leading-tight">
                                {profile.page_banner_title}
                            </h2>
                        )}
                        {profile.page_banner_subtitle && (
                            <p className="text-white/85 text-sm md:text-lg font-medium leading-relaxed mt-3 sm:mt-5 max-w-xl">
                                {profile.page_banner_subtitle}
                            </p>
                        )}
                    </div>
                </div>
            </section>
        )}
    </>
);
