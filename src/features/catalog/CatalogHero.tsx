import React, { useEffect, useState } from 'react';
import { PackageCatalogHeroImage } from '../../types';

interface CatalogHeroProps {
  images: PackageCatalogHeroImage[];
}

const AUTOPLAY_MS = 5000;

/**
 * Hero (banner) full-width di bagian atas halaman publik /katalog-paket.
 * Gambar berganti otomatis. Berhenti saat di-hover dan saat
 * prefers-reduced-motion aktif.
 */
const CatalogHero: React.FC<CatalogHeroProps> = ({ images }) => {
  const urls = images.map(image => image.imageUrl).filter(Boolean);
  const [active, setActive] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  useEffect(() => {
    setActive(0);
  }, [urls.length]);

  useEffect(() => {
    if (urls.length <= 1 || isPaused) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const timer = window.setInterval(() => {
      setActive(prev => (prev + 1) % urls.length);
    }, AUTOPLAY_MS);
    return () => window.clearInterval(timer);
  }, [urls.length, isPaused]);

  if (urls.length === 0) return null;

  return (
    <section
      className="relative aspect-video w-full overflow-hidden bg-slate-900"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      aria-label="Galeri hero katalog paket"
    >
      {urls.map((url, index) => (
        <img
          key={url}
          src={url}
          alt={`Hero katalog ${index + 1}`}
          loading={index === 0 ? 'eager' : 'lazy'}
          className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-700 ease-out ${
            index === active ? 'opacity-100' : 'opacity-0'
          }`}
        />
      ))}

      {urls.length > 1 && (
        <>
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-black/45 to-transparent" />
          <div className="absolute inset-x-0 bottom-0 flex items-center justify-center gap-2 pb-4">
            {urls.map((url, index) => (
              <button
                key={url}
                type="button"
                onClick={() => setActive(index)}
                aria-label={`Tampilkan gambar ${index + 1}`}
                aria-current={index === active}
                className={`h-2 rounded-full transition-all ${
                  index === active ? 'w-7 bg-white' : 'w-2.5 bg-white/55 hover:bg-white/80'
                }`}
              />
            ))}
          </div>
        </>
      )}
    </section>
  );
};

export default CatalogHero;
