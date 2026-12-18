import React, { useEffect, useMemo, useState } from 'react';
import { CalendarCheck, ChevronLeft, ChevronRight, Images } from 'lucide-react';
import { AddOn, PackageCatalogEntry, Profile } from '../../types';
import { useAddOnsQuery, useCatalogBookingQuery, useCatalogHeroQuery, usePackageCatalogQuery, usePackageOrderFlowQuery } from '../../hooks/queries';
import { getPublicContactProfile } from '../../services/profile';
import { cleanPhoneNumber } from '../../constants';
import CatalogHero from './CatalogHero';
import OrderFlowSection from './OrderFlowSection';

const formatPrice = (value: number) => `IDR. ${Number(value || 0).toLocaleString('id-ID')}`;

/** Daftar butir memakai titik agar seragam dengan kartu katalog publik. */
const BulletList: React.FC<{ items: string[]; className?: string }> = ({ items, className = '' }) => (
  <ul className={`space-y-1.5 ${className}`}>
    {items.map((item, index) => (
      <li key={`${index}-${item}`} className="flex gap-2 text-[13px] leading-relaxed text-slate-600">
        <span aria-hidden="true" className="font-bold text-slate-600 select-none">
          •
        </span>
        <span>{item}</span>
      </li>
    ))}
  </ul>
);

const CardGallery: React.FC<{ images: string[]; title: string }> = ({ images, title }) => {
  const [active, setActive] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const safeImages = images.filter(Boolean);

  useEffect(() => {
    setActive(0);
  }, [title]);

  // Slideshow otomatis; berhenti saat di-hover dan saat prefers-reduced-motion aktif
  useEffect(() => {
    if (safeImages.length <= 1 || isPaused) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const timer = window.setInterval(() => {
      setActive(prev => (prev + 1) % safeImages.length);
    }, 4000);
    return () => window.clearInterval(timer);
  }, [safeImages.length, isPaused]);

  if (safeImages.length === 0) {
    return (
      <div className="flex h-56 w-full items-center justify-center bg-gradient-to-br from-slate-100 to-slate-200 text-slate-400 sm:h-64">
        <Images className="h-10 w-10" />
      </div>
    );
  }

  const go = (delta: number) => {
    setActive(prev => (prev + delta + safeImages.length) % safeImages.length);
  };

  return (
    <div
      className="relative h-56 w-full overflow-hidden bg-slate-100 sm:h-64"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
    >
      <img
        src={safeImages[active]}
        alt={title}
        loading="lazy"
        className="h-full w-full object-cover"
      />
      {safeImages.length > 1 && (
        <>
          <button
            type="button"
            onClick={() => go(-1)}
            aria-label="Gambar sebelumnya"
            className="absolute left-2 top-1/2 -translate-y-1/2 rounded-full bg-black/45 p-1.5 text-white backdrop-blur-sm transition hover:bg-black/65"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => go(1)}
            aria-label="Gambar berikutnya"
            className="absolute right-2 top-1/2 -translate-y-1/2 rounded-full bg-black/45 p-1.5 text-white backdrop-blur-sm transition hover:bg-black/65"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
          <span className="absolute bottom-3 left-3 rounded-full bg-black/55 px-2.5 py-1 text-[11px] font-medium text-white">
            {active + 1} dari {safeImages.length} foto - geser
          </span>
        </>
      )}
    </div>
  );
};

/** Daftar layanan tambahan (add-on) global di halaman katalog. */
const AddOnSection: React.FC<{ addOns: AddOn[] }> = ({ addOns }) => {
  const items = useMemo(
    () => [...addOns].sort((a, b) => a.name.localeCompare(b.name, 'id')),
    [addOns],
  );

  if (items.length === 0) return null;

  return (
    <section className="mt-10">
      <h2 className="text-lg font-bold text-slate-900 sm:text-xl">Layanan Tambahan</h2>
      <p className="mt-1 text-sm text-slate-500">
        Add-on opsional yang dapat ditambahkan pada paket pilihan Anda.
      </p>

      <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {items.map(addOn => (
          <div
            key={addOn.id}
            className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm"
          >
            <span className="min-w-0 text-sm font-semibold text-slate-800">{addOn.name}</span>
            <span className="flex-shrink-0 text-sm font-bold tabular-nums text-slate-900">
              {formatPrice(addOn.price)}
            </span>
          </div>
        ))}
      </div>
    </section>
  );
};

const PublicPackageCatalog: React.FC = () => {
  const { data: entries = [], isLoading, error } = usePackageCatalogQuery();
  const { data: orderFlow = [] } = usePackageOrderFlowQuery();
  const { data: addOns = [] } = useAddOnsQuery();
  const { data: heroImages = [] } = useCatalogHeroQuery();
  const { data: booking } = useCatalogBookingQuery();
  const [profile, setProfile] = useState<Profile | null>(null);

  useEffect(() => {
    getPublicContactProfile().then(setProfile).catch(() => setProfile(null));
  }, []);

  const visibleEntries = useMemo(
    () => entries.filter(entry => entry.isPublished !== false),
    [entries],
  );

  // Kelompokkan paket per kategori agar daftar mudah dipindai (Wedding, Pre-Wedding, dst).
  const groupedEntries = useMemo(() => {
    const groups: { category: string; entries: PackageCatalogEntry[] }[] = [];
    const indexByCategory = new Map<string, number>();
    visibleEntries.forEach(entry => {
      const category = (entry.category || '').trim() || 'Lainnya';
      const existing = indexByCategory.get(category);
      if (existing === undefined) {
        indexByCategory.set(category, groups.length);
        groups.push({ category, entries: [entry] });
      } else {
        groups[existing].entries.push(entry);
      }
    });
    return groups;
  }, [visibleEntries]);

  const whatsappHref = useMemo(() => {
    // Nomor & pesan booking diatur dari dashboard katalog; profil hanya cadangan.
    const rawNumber = (booking?.whatsappNumber || '').trim() || profile?.phone || '';
    const number = cleanPhoneNumber(rawNumber);
    const message = (booking?.message || '').trim() || 'Halo, saya ingin bertanya tentang paket yang tersedia.';
    return number ? `https://wa.me/${number}?text=${encodeURIComponent(message)}` : '';
  }, [booking?.whatsappNumber, booking?.message, profile?.phone]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-slate-50">
        <div className="flex flex-col items-center justify-center py-24">
          <div className="h-10 w-10 animate-spin rounded-full border-4 border-slate-200 border-t-slate-800" />
          <p className="mt-4 text-sm text-slate-500">Memuat katalog paket...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-slate-50">
        <div className="mx-auto max-w-md px-4 py-24 text-center">
          <p className="text-sm font-semibold text-slate-700">Gagal memuat katalog paket.</p>
          <p className="mt-1 text-xs text-slate-500">
            {error instanceof Error ? error.message : 'Silakan coba lagi nanti.'}
          </p>
        </div>
      </div>
    );
  }

  // ── Daftar katalog ───────────────────────────────────────────────────────
  return (
    <div className="min-h-screen bg-slate-50 pb-16">
      <CatalogHero images={heroImages} />

      <div className="mx-auto w-full max-w-6xl px-4 py-6 sm:px-6">
        <div className="mb-5">
          <h1 className="text-xl font-bold text-slate-900 sm:text-2xl">Katalog Paket</h1>
          <p className="mt-1 text-sm text-slate-500">
            Pilih paket yang paling sesuai dengan kebutuhan Anda.
          </p>
        </div>

        {visibleEntries.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center">
            <p className="text-sm text-slate-500">Belum ada paket pada katalog.</p>
          </div>
        ) : (
          <div className="space-y-10">
            {groupedEntries.map(group => (
              <section key={group.category}>
                <div className="mb-4 flex items-baseline gap-2.5">
                  <h2 className="text-lg font-bold text-slate-900 sm:text-xl">{group.category}</h2>
                  <span className="text-xs font-medium text-slate-400">
                    {group.entries.length} paket
                  </span>
                </div>

                <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                  {group.entries.map(entry => (
                    <article
                      key={entry.id}
                      className="flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"
                    >
                      <CardGallery images={entry.cardImages} title={entry.cardTitle || entry.name} />

                      <div className="flex flex-1 flex-col gap-4 p-5">
                        <div>
                          <p className="text-lg font-bold text-slate-900">
                            {entry.cardTitle || entry.name}
                          </p>
                          <p className="text-xs font-medium uppercase tracking-wide text-slate-500">{entry.name}</p>
                          {entry.duration && <p className="mt-0.5 text-sm text-slate-600">{entry.duration}</p>}
                        </div>

                        {entry.description && (
                          <p className="text-[13px] leading-relaxed text-slate-600">{entry.description}</p>
                        )}

                        {entry.packageContents.length > 0 && (
                          <section>
                            <h3 className="mb-1.5 text-[11px] font-bold uppercase tracking-[0.14em] text-slate-500">
                              Isi Paket
                            </h3>
                            <BulletList items={entry.packageContents} />
                          </section>
                        )}

                        {entry.workSop.length > 0 && (
                          <section>
                            <h3 className="mb-1.5 text-[11px] font-bold uppercase tracking-[0.14em] text-slate-500">
                              SOP Kerja
                            </h3>
                            <BulletList items={entry.workSop} />
                          </section>
                        )}

                        <div className="mt-auto border-t border-slate-100 pt-4">
                          <p className="text-lg font-extrabold text-slate-900">{formatPrice(entry.price)}</p>
                        </div>
                      </div>
                    </article>
                  ))}
                </div>
              </section>
            ))}
          </div>
        )}

        <AddOnSection addOns={addOns} />

        <OrderFlowSection steps={orderFlow} />
      </div>

      {/* Tombol aksi mengambang → WhatsApp admin */}
      <div className="fixed bottom-5 right-5 z-40 flex flex-col items-end gap-2.5">
        <a
          href={whatsappHref || '#/public-booking'}
          target={whatsappHref ? '_blank' : undefined}
          rel={whatsappHref ? 'noopener noreferrer' : undefined}
          className="inline-flex items-center gap-2 rounded-full bg-slate-900 px-4 py-3 text-sm font-bold text-white shadow-lg shadow-black/25 transition hover:bg-slate-800"
        >
          <CalendarCheck className="h-5 w-5" /> Booking Sekarang
        </a>
      </div>
    </div>
  );
};

export default PublicPackageCatalog;
