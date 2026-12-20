import React from 'react';
import { VendorProfile } from '../../../types';

interface VendorPublicNavProps {
    profile: VendorProfile | null;
    vendorName: string;
    whatsappUrl: string | null;
    menuOpen: boolean;
    onToggleMenu: () => void;
    onCloseMenu: () => void;
    onScrollTo: (id: string) => void;
}

export const VendorPublicNav: React.FC<VendorPublicNavProps> = ({
    profile,
    vendorName,
    whatsappUrl,
    menuOpen,
    onToggleMenu,
    onCloseMenu,
    onScrollTo,
}) => {
    const sectionLinks = [
        { id: 'about', label: 'About', show: true },
        { id: 'portfolio', label: 'Portfolio', show: true },
        { id: 'videos', label: 'Videos', show: Boolean(profile?.videos && profile.videos.length > 0) },
        { id: 'faq', label: 'FAQ', show: Boolean(profile?.faqs && profile.faqs.length > 0) },
    ].filter(item => item.show);

    return (
        <nav className="fixed top-0 left-0 right-0 z-50 bg-[#f5f5f5]/90 backdrop-blur-sm border-b border-[#e5e5e5]/60">
            <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
                <div className="hidden md:flex items-center gap-8">
                    {sectionLinks.map(link => (
                        <button
                            key={link.id}
                            onClick={() => onScrollTo(link.id)}
                            className="text-xs text-[#737373] tracking-[0.18em] uppercase hover:text-[#171717] transition-colors bg-transparent border-none cursor-pointer"
                            style={{ fontFamily: 'Inter, sans-serif' }}
                        >
                            {link.label}
                        </button>
                    ))}
                </div>

                <button
                    onClick={() => {
                        window.location.hash = '#/';
                        onCloseMenu();
                    }}
                    className="absolute left-1/2 -translate-x-1/2 flex flex-col items-center bg-transparent border-none cursor-pointer"
                >
                    <span className="text-base sm:text-xl font-medium text-[#171717] tracking-[0.08em]">{vendorName}</span>
                </button>

                <div className="hidden md:flex items-center gap-6">
                    <button
                        type="button"
                        onClick={() => {
                            window.location.hash = '#/login';
                        }}
                        className="text-xs text-[#737373] tracking-[0.18em] uppercase hover:text-[#171717] transition-colors border border-[#d4d4d4] rounded-full px-4 py-2 bg-white/30 hover:bg-[#171717] hover:text-[#f5f5f5]"
                        style={{ fontFamily: 'Inter, sans-serif' }}
                    >
                        Login
                    </button>
                    {whatsappUrl && (
                        <a
                            href={whatsappUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-xs text-[#737373] tracking-[0.18em] uppercase hover:text-[#171717] transition-colors"
                            style={{ fontFamily: 'Inter, sans-serif' }}
                        >
                            Contact
                        </a>
                    )}
                </div>

                <button className="md:hidden ml-auto text-[#737373]" onClick={onToggleMenu}>
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        {menuOpen ? (
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M6 18L18 6M6 6l12 12" />
                        ) : (
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 6h16M4 12h16M4 18h16" />
                        )}
                    </svg>
                </button>
            </div>

            {menuOpen && (
                <div className="md:hidden bg-[#f5f5f5] border-t border-[#e5e5e5] px-6 py-3 flex flex-col gap-3">
                    {sectionLinks.map(link => (
                        <button
                            key={link.id}
                            onClick={() => onScrollTo(link.id)}
                            className="text-xs text-[#737373] tracking-[0.15em] uppercase text-left bg-transparent border-none cursor-pointer"
                            style={{ fontFamily: 'Inter, sans-serif' }}
                        >
                            {link.label}
                        </button>
                    ))}
                    <button
                        type="button"
                        onClick={() => {
                            window.location.hash = '#/login';
                            onCloseMenu();
                        }}
                        className="text-xs text-[#737373] tracking-[0.15em] uppercase text-left bg-transparent border-none cursor-pointer"
                        style={{ fontFamily: 'Inter, sans-serif' }}
                    >
                        Login
                    </button>
                    {whatsappUrl && (
                        <a
                            href={whatsappUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-xs text-[#737373] tracking-[0.15em] uppercase"
                            style={{ fontFamily: 'Inter, sans-serif' }}
                            onClick={onCloseMenu}
                        >
                            Contact
                        </a>
                    )}
                </div>
            )}
        </nav>
    );
};
