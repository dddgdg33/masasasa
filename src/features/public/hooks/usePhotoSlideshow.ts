import { useCallback, useEffect, useState } from 'react';

const DEFAULT_INTERVAL_MS = 5000;
const CROSSFADE_CLEANUP_MS = 1000;

interface UsePhotoSlideshowOptions {
    intervalMs?: number;
    paused?: boolean;
}

interface UsePhotoSlideshowResult {
    index: number;
    previousIndex: number | null;
    goTo: (nextIndex: number) => void;
}

const prefersReducedMotion = (): boolean =>
    typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/**
 * Mengatur perpindahan foto galeri: indeks aktif, gambar sebelumnya (untuk crossfade),
 * dan perpindahan otomatis tanpa perlu menekan tombol.
 */
export const usePhotoSlideshow = (
    images: string[],
    { intervalMs = DEFAULT_INTERVAL_MS, paused = false }: UsePhotoSlideshowOptions = {},
): UsePhotoSlideshowResult => {
    const [index, setIndex] = useState(0);
    const [previousIndex, setPreviousIndex] = useState<number | null>(null);

    const total = images.length;
    const safeIndex = total > 0 ? Math.min(index, total - 1) : 0;

    const goTo = useCallback((nextIndex: number) => {
        if (nextIndex === safeIndex) return;
        setPreviousIndex(safeIndex);
        setIndex(nextIndex);
    }, [safeIndex]);

    // Foto lama tetap tampil sampai crossfade selesai agar tidak berkedip.
    useEffect(() => {
        if (previousIndex === null) return;
        const timer = setTimeout(() => setPreviousIndex(null), CROSSFADE_CLEANUP_MS);
        return () => clearTimeout(timer);
    }, [previousIndex]);

    // Geser otomatis; berhenti saat hover atau saat pengguna memilih animasi minimal.
    useEffect(() => {
        if (total <= 1 || paused || prefersReducedMotion()) return;
        const timer = setInterval(() => goTo((safeIndex + 1) % total), intervalMs);
        return () => clearInterval(timer);
    }, [total, paused, safeIndex, intervalMs, goTo]);

    // Muat foto berikutnya lebih awal supaya crossfade mulus.
    const nextImageSrc = total > 1 ? images[(safeIndex + 1) % total] : null;
    useEffect(() => {
        if (!nextImageSrc) return;
        const preload = new Image();
        preload.src = nextImageSrc;
    }, [nextImageSrc]);

    return { index: safeIndex, previousIndex, goTo };
};

export default usePhotoSlideshow;
