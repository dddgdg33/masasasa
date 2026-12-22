import React, { useState } from 'react';
import { ChevronLeftIcon, ChevronRightIcon } from '../../../../constants';

interface PublicPackagesHeroGalleryProps {
    images: string[];
}

const PublicPackagesHeroGallery: React.FC<PublicPackagesHeroGalleryProps> = ({ images }) => {
    const [activeIndex, setActiveIndex] = useState(0);
    const [failedImages, setFailedImages] = useState<Record<number, boolean>>({});

    if (images.length === 0) return null;

    const currentIndex = Math.min(activeIndex, images.length - 1);
    const currentImage = images[currentIndex];

    const showPrevious = () => {
        setActiveIndex((index) => (index - 1 + images.length) % images.length);
    };

    const showNext = () => {
        setActiveIndex((index) => (index + 1) % images.length);
    };

    return (
        <section
            className="widget-animate relative w-full overflow-hidden bg-black aspect-video"
            aria-label="Hero gallery"
        >
            <div className="absolute inset-0">
                {failedImages[currentIndex] ? (
                    <div className="absolute inset-0 flex items-center justify-center px-6 text-center text-sm text-white/80">
                        Gambar tidak dapat dimuat.
                    </div>
                ) : (
                    <img
                        key={currentImage}
                        src={currentImage}
                        alt={`Foto utama ${currentIndex + 1} dari ${images.length}`}
                        width={1920}
                        height={1080}
                        className="absolute inset-0 h-full w-full object-cover"
                        loading="eager"
                        decoding="async"
                        onError={() => setFailedImages((prev) => ({ ...prev, [currentIndex]: true }))}
                    />
                )}

                {images.length > 1 && (
                    <>
                        <button
                            type="button"
                            onClick={showPrevious}
                            aria-label="Foto sebelumnya"
                            className="absolute left-4 top-1/2 hidden h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full bg-black/45 text-white transition-colors hover:bg-black/65 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white sm:left-8 sm:flex"
                        >
                            <ChevronLeftIcon className="h-5 w-5" aria-hidden="true" />
                        </button>
                        <button
                            type="button"
                            onClick={showNext}
                            aria-label="Foto berikutnya"
                            className="absolute right-4 top-1/2 hidden h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full bg-black/45 text-white transition-colors hover:bg-black/65 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white sm:right-8 sm:flex"
                        >
                            <ChevronRightIcon className="h-5 w-5" aria-hidden="true" />
                        </button>
                    </>
                )}

                <span className="absolute right-4 top-4 rounded-full bg-black/55 px-3 py-1 text-xs font-semibold text-white sm:right-8 sm:top-6">
                    {currentIndex + 1} / {images.length}
                </span>
            </div>

            {images.length > 1 && (
                <div className="absolute bottom-3 left-1/2 hidden -translate-x-1/2 items-center justify-center gap-1.5 sm:flex">
                    {images.map((image, index) => (
                        <button
                            key={`${image}-${index}`}
                            type="button"
                            onClick={() => setActiveIndex(index)}
                            aria-label={`Tampilkan foto ${index + 1}`}
                            aria-current={index === currentIndex}
                            className={`h-2 rounded-full transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-black ${
                                index === currentIndex ? 'w-5 bg-white' : 'w-2 bg-white/60 hover:bg-white'
                            }`}
                        />
                    ))}
                </div>
            )}
        </section>
    );
};

export default PublicPackagesHeroGallery;
