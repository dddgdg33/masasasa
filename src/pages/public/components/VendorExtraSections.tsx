import React from 'react';
import { VendorProfile } from '../../../types';
import { getEmbedVideoUrl } from '../../../utils/videoUtils';
import { WhatsAppGlyph, handlePublicImageError } from '../utils/publicProfileHelpers';

interface VendorExtraSectionsProps {
    profile: VendorProfile | null;
    vendorName: string;
    whatsappUrl: string | null;
    categories: string[];
    openFaqIds: string[];
    onToggleFaq: (faqId: string) => void;
    onSelectCategoryAndScroll: (cat: string) => void;
    onScrollTo: (id: string) => void;
}

export const VendorExtraSections: React.FC<VendorExtraSectionsProps> = ({
    profile,
    vendorName,
    whatsappUrl,
    categories,
    openFaqIds,
    onToggleFaq,
    onSelectCategoryAndScroll,
    onScrollTo,
}) => (
    <>
        {profile?.videos && profile.videos.length > 0 && (
            <section id="videos" className="py-12 sm:py-16 md:py-24 px-4 sm:px-6 bg-[#171717]">
                <div className="max-w-7xl mx-auto">
                    <div className="text-center mb-8 sm:mb-12">
                        <p
                            className="text-[#525252] text-[10px] sm:text-xs tracking-[0.3em] uppercase mb-2 sm:mb-3"
                            style={{ fontFamily: 'Inter, sans-serif' }}
                        >
                            Featured
                        </p>
                        <h2 className="text-xl sm:text-3xl md:text-4xl text-white font-medium">Cinematic Highlights</h2>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 xl:grid-cols-2 gap-6 sm:gap-8 justify-center">
                        {profile.videos.map(vid => {
                            const embedUrl = getEmbedVideoUrl(vid.url);
                            return (
                                <div key={vid.id} className="space-y-4 max-w-3xl mx-auto w-full">
                                    <div className="aspect-video bg-black rounded-lg overflow-hidden relative shadow-xl border border-white/10">
                                        {embedUrl ? (
                                            <iframe
                                                src={embedUrl}
                                                title={vid.title}
                                                className="w-full h-full border-0 absolute inset-0"
                                                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                                                allowFullScreen
                                            />
                                        ) : (
                                            <div className="w-full h-full flex items-center justify-center text-white/50 text-xs sm:text-sm">
                                                Video tidak tersedia
                                            </div>
                                        )}
                                    </div>
                                    <h3 className="text-white text-base sm:text-lg font-medium text-center">{vid.title}</h3>
                                </div>
                            );
                        })}
                    </div>
                </div>
            </section>
        )}

        {profile?.partners && profile.partners.length > 0 && (
            <section id="partners" className="py-12 sm:py-16 md:py-24 px-5 sm:px-6 bg-[#f5f5f5]">
                <div className="max-w-7xl mx-auto text-center">
                    <p
                        className="text-[#737373] text-[10px] sm:text-xs tracking-[0.3em] uppercase mb-2 sm:mb-3"
                        style={{ fontFamily: 'Inter, sans-serif' }}
                    >
                        Trusted By
                    </p>
                    <h2 className="text-xl sm:text-3xl md:text-4xl text-[#171717] font-medium mb-8 sm:mb-12">Our Partners</h2>

                    <div className="flex flex-wrap justify-center items-center gap-6 sm:gap-8 md:gap-16 opacity-70">
                        {profile.partners.map(partner => (
                            <div
                                key={partner.id}
                                className="flex flex-col items-center justify-center gap-2 w-24 md:w-32 hover:opacity-100 transition-opacity duration-300"
                            >
                                <img
                                    src={partner.logo_url}
                                    alt={partner.name}
                                    className="max-h-16 max-w-full object-contain grayscale hover:grayscale-0 transition-all duration-300"
                                    loading="lazy"
                                    decoding="async"
                                />
                            </div>
                        ))}
                    </div>
                </div>
            </section>
        )}

        {profile?.faqs && profile.faqs.length > 0 && (
            <section id="faq" className="py-12 sm:py-16 md:py-24 px-5 sm:px-6 bg-[#f5f5f5] border-t border-[#e5e5e5]">
                <div className="max-w-5xl mx-auto">
                    <div className="text-center mb-6 sm:mb-10 md:mb-14">
                        <p
                            className="text-[#737373] text-[10px] sm:text-xs tracking-[0.3em] uppercase mb-2 sm:mb-3"
                            style={{ fontFamily: 'Inter, sans-serif' }}
                        >
                            Information
                        </p>
                        <h2 className="text-xl sm:text-3xl md:text-4xl text-[#171717] font-medium">FAQ</h2>
                    </div>

                    <div className="grid gap-3 sm:gap-4 md:gap-5">
                        {profile.faqs.map(faq => {
                            const isOpen = openFaqIds.includes(faq.id);
                            return (
                                <div
                                    key={faq.id}
                                    className="overflow-hidden rounded-2xl border border-[#e5e5e5] bg-white/80 shadow-[0_8px_20px_rgba(0,0,0,0.04)]"
                                >
                                    <button
                                        type="button"
                                        onClick={() => onToggleFaq(faq.id)}
                                        className="flex w-full items-center justify-between gap-3 sm:gap-4 px-4 py-3 text-left sm:px-5 sm:py-4 md:px-6 md:py-5 transition-colors hover:bg-[#f5f5f5]"
                                    >
                                        <span className="text-sm sm:text-base md:text-lg text-[#171717] font-medium leading-relaxed">
                                            {faq.question}
                                        </span>
                                        <span className="flex h-7 w-7 sm:h-8 sm:w-8 shrink-0 items-center justify-center rounded-full border border-[#e5e5e5] bg-[#f5f5f5] text-[#171717] text-lg sm:text-xl leading-none">
                                            {isOpen ? '−' : '+'}
                                        </span>
                                    </button>

                                    {isOpen && (
                                        <div className="border-t border-[#e5e5e5] bg-[#fafafa] px-4 py-3 sm:px-5 sm:py-4 md:px-6 md:py-5">
                                            <p className="text-xs sm:text-sm md:text-base leading-relaxed text-[#525252] whitespace-pre-line">
                                                {faq.answer}
                                            </p>
                                        </div>
                                    )}
                                </div>
                            );
                        })}
                    </div>
                </div>
            </section>
        )}

        <section id="contact" className="relative py-16 sm:py-24 md:py-36 px-5 sm:px-6 overflow-hidden bg-[#171717]">
            {profile?.hero_image_url && (
                <img
                    src={profile.hero_image_url}
                    alt="CTA Background"
                    className="absolute inset-0 w-full h-full object-cover opacity-25"
                    loading="lazy"
                    decoding="async"
                    onError={handlePublicImageError}
                />
            )}
            <div className="relative z-10 max-w-xl mx-auto text-center">
                <p
                    className="text-[#a3a3a3] text-[10px] sm:text-xs font-medium tracking-[0.35em] uppercase mb-3 sm:mb-5"
                    style={{ fontFamily: 'Inter, sans-serif' }}
                >
                    Let's Work Together
                </p>
                <h2 className="text-white text-2xl sm:text-4xl md:text-5xl font-medium mb-3 sm:mb-4">We'll see you soon</h2>
                <p className="text-white/70 text-xs sm:text-sm md:text-base font-medium mb-8 sm:mb-10 leading-relaxed">
                    Thank you for taking the time to explore our work. We hope our story is as amazing as the love we serve here.
                </p>
                {whatsappUrl && (
                    <a
                        href={whatsappUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 sm:gap-3 bg-[#525252] hover:bg-[#404040] text-white text-[11px] sm:text-xs font-medium tracking-[0.2em] uppercase px-6 py-3 sm:px-8 sm:py-4 transition-colors duration-300"
                        style={{ fontFamily: 'Inter, sans-serif' }}
                    >
                        <WhatsAppGlyph />
                        Get in Touch
                    </a>
                )}
            </div>
        </section>

        <footer className="bg-[#171717] py-10 sm:py-12 px-5 sm:px-6">
            <div className="max-w-6xl mx-auto">
                <div className="grid grid-cols-2 md:grid-cols-3 gap-6 sm:gap-8 mb-8 sm:mb-10">
                    <div>
                        <h4
                            className="text-[#525252] text-[11px] sm:text-xs tracking-[0.2em] uppercase mb-3 sm:mb-4"
                            style={{ fontFamily: 'Inter, sans-serif' }}
                        >
                            Studio
                        </h4>
                        <ul className="space-y-1.5 sm:space-y-2">
                            <li>
                                <button
                                    onClick={() => onScrollTo('about')}
                                    className="text-white/40 hover:text-white/70 text-xs sm:text-sm font-light transition-colors text-left bg-transparent border-none cursor-pointer"
                                >
                                    About
                                </button>
                            </li>
                            <li>
                                <button
                                    onClick={() => onScrollTo('portfolio')}
                                    className="text-white/40 hover:text-white/70 text-xs sm:text-sm font-light transition-colors text-left bg-transparent border-none cursor-pointer"
                                >
                                    Portfolio
                                </button>
                            </li>
                        </ul>
                    </div>
                    <div>
                        <h4
                            className="text-[#525252] text-[11px] sm:text-xs tracking-[0.2em] uppercase mb-3 sm:mb-4"
                            style={{ fontFamily: 'Inter, sans-serif' }}
                        >
                            Contact
                        </h4>
                        <ul className="space-y-1.5 sm:space-y-2">
                            {whatsappUrl && (
                                <li>
                                    <a
                                        href={whatsappUrl}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="text-white/40 hover:text-white/70 text-xs sm:text-sm font-light transition-colors"
                                    >
                                        WhatsApp
                                    </a>
                                </li>
                            )}
                        </ul>
                    </div>
                    <div>
                        <h4
                            className="text-[#525252] text-[11px] sm:text-xs tracking-[0.2em] uppercase mb-3 sm:mb-4"
                            style={{ fontFamily: 'Inter, sans-serif' }}
                        >
                            Categories
                        </h4>
                        <ul className="space-y-1.5 sm:space-y-2">
                            {categories
                                .filter(c => c !== 'Semua')
                                .map(cat => (
                                    <li key={cat}>
                                        <button
                                            onClick={() => onSelectCategoryAndScroll(cat)}
                                            className="text-white/40 hover:text-white/70 text-xs sm:text-sm font-light transition-colors text-left bg-transparent border-none cursor-pointer"
                                        >
                                            {cat}
                                        </button>
                                    </li>
                                ))}
                        </ul>
                    </div>
                </div>
                <div className="border-t border-white/5 pt-6 sm:pt-8 text-center">
                    <p className="text-white/20 text-[10px] sm:text-xs tracking-widest" style={{ fontFamily: 'Inter, sans-serif' }}>
                        © {vendorName} Copyright {new Date().getFullYear()} Studio
                    </p>
                </div>
            </div>
        </footer>
    </>
);
