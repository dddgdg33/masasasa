import React from 'react';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import { handlePublicImageError } from '../utils/publicProfileHelpers';

interface PortfolioLightboxModalProps {
    lightboxImg: string | null;
    lightboxIndex: number;
    totalImages: number;
    onClose: () => void;
    onPrev: (event: React.MouseEvent) => void;
    onNext: (event: React.MouseEvent) => void;
}

export const PortfolioLightboxModal: React.FC<PortfolioLightboxModalProps> = ({
    lightboxImg,
    lightboxIndex,
    totalImages,
    onClose,
    onPrev,
    onNext,
}) => {
    if (!lightboxImg) return null;

    return (
        <div
            className="fixed inset-0 z-50 bg-black/95 flex items-center justify-center"
            onClick={onClose}
        >
            <button
                onClick={onClose}
                className="absolute top-5 right-5 text-white/60 hover:text-white transition-colors text-2xl w-10 h-10 flex items-center justify-center"
            >
                <X className="w-6 h-6" />
            </button>

            {totalImages > 1 && (
                <>
                    <button
                        onClick={onPrev}
                        className="absolute left-4 md:left-8 text-white/60 hover:text-white transition-colors p-2"
                    >
                        <ChevronLeft className="w-8 h-8" />
                    </button>
                    <button
                        onClick={onNext}
                        className="absolute right-4 md:right-8 text-white/60 hover:text-white transition-colors p-2"
                    >
                        <ChevronRight className="w-8 h-8" />
                    </button>
                </>
            )}

            <img
                src={lightboxImg}
                alt="Full view"
                className="max-h-[90vh] max-w-[90vw] object-contain"
                onClick={e => e.stopPropagation()}
                onError={handlePublicImageError}
            />

            <p
                className="absolute bottom-5 left-0 right-0 text-center text-white/40 text-xs tracking-widest"
                style={{ fontFamily: 'Montserrat, sans-serif' }}
            >
                {lightboxIndex + 1} / {totalImages}
            </p>
        </div>
    );
};
