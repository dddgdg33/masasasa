import React, { useState } from 'react';
import { ChevronLeftIcon, ChevronRightIcon } from '../../../../constants';
import { usePhotoSlideshow } from '../../hooks/usePhotoSlideshow';

const HERO_SLIDE_INTERVAL_MS = 5000;

interface PublicPackagesHeroGalleryProps {
    images: string[];
}

const PublicPackagesHeroGallery: React.FC<PublicPackagesHeroGalleryProps> = ({ images }) => {
    const [isPaused, setIsPaused] = useState(false);
    const [failedImages, setFailedImages] = useState<Record<number, boolean>>({});

    const { index: currentIndex, previousIndex, goTo } = usePhotoSlideshow(images, {
        intervalMs: HERO_SLIDE_INTERVAL_MS,
        paused: isPaused,
    });

    if (images.length === 0) return null;

    const total = images.length;

    return (
        <section
            className="widget-animate relative w-full overflow-hidden bg-black aspect-video"
            aria-label="Hero gallery"
            onMouseEnter={() => setIsPaused(true)}
            onMouseLeave={() => setIsPaused(false)}
        >
            <div className="absolute inset-0">
                {previousIndex !== null && !failedImages[previousIndex] && (
                    <img
                        src={images[previousIndex]}
                        alt=""
                        aria-hidden="true"
                        width={1920}
                        height={1080}
                        className="absolute inset-0 h-full w-full object-cover"
                        decoding="async"
                    />
                )}

                {!failedImages[currentIndex] && (
                    <img
                        key={currentIndex}
                        src={images[currentIndex]}
                        alt={`Foto utama ${currentIndex + 1} dari ${total}`}
                        width={1920}
                        height={1080}
                        className="package-slide-enter absolute inset-0 h-full w-full object-cover"
                        loading={currentIndex <= 1 ? 'eager' : 'lazy'}
                        decoding="async"
                        onError={() => setFailedImages((prev) => ({ ...prev, [currentIndex]: true }))}
                    />
                )}

                {failedImages[currentIndex] && (
                    <div className="absolute inset-0 flex items-center justify-center px-6 text-center text-sm text-white/80">
                        Gambar tidak dapat dimuat.
                    </div>
                )}

                {total > 1 && (
                    <>
                        <button
                            type="button"
                            onClick={() => goTo((currentIndex - 1 + total) % total)}
                            aria-label="Foto sebelumnya"
                            className="absolute left-4 top-1/2 hidden h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full bg-black/45 text-white transition-colors hover:bg-black/65 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white sm:left-8 sm:flex"
                        >
                            <ChevronLeftIcon className="h-5 w-5" aria-hidden="true" />
                        </button>
                        <button
                            type="button"
                            onClick={() => goTo((currentIndex + 1) % total)}
                            aria-label="Foto berikutnya"
                            className="absolute right-4 top-1/2 hidden h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full bg-black/45 text-white transition-colors hover:bg-black/65 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white sm:right-8 sm:flex"
                        >
                            <ChevronRightIcon className="h-5 w-5" aria-hidden="true" />
                        </button>
                    </>
                )}

                <span className="absolute right-4 top-4 rounded-full bg-black/55 px-3 py-1 text-xs font-semibold text-white sm:right-8 sm:top-6">
                    {currentIndex + 1} / {total}
                </span>
            </div>

            {total > 1 && (
                <div className="absolute bottom-3 left-1/2 hidden -translate-x-1/2 items-center justify-center gap-1.5 sm:flex">
                    {images.map((image, index) => (
                        <button
                            key={`${image}-${index}`}
                            type="button"
                            onClick={() => goTo(index)}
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
