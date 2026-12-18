import React, { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, CalendarCheck, ChevronLeft, ChevronRight, Images, MessageCircle } from 'lucide-react';
import { AddOn, PackageCatalogEntry, Profile } from '../../types';
import { useAddOnsQuery, useCatalogHeroQuery, usePackageCatalogQuery, usePackageOrderFlowQuery } from '../../hooks/queries';
import { getPublicContactProfile } from '../../services/profile';
import { cleanPhoneNumber } from '../../constants';
import CatalogHero from './CatalogHero';
import OrderFlowSection from './OrderFlowSection';

interface PublicPackageCatalogProps {
  /** ID atau slug paket. Kosong = tampilkan daftar katalog. */
  entryIdentifier?: string;
}

const formatPrice = (value: number) => `IDR. ${Number(value || 0).toLocaleString('id-ID')}`;

const toSlug = (value: string) =>
  value
    .trim()
    .replace(/&/g, 'and')
    .replace(/[^A-Za-z0-9]+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
    .toLowerCase();

const entrySlug = (entry: PackageCatalogEntry) => toSlug(entry.cardTitle || entry.name);

/** Daftar bernomor 01, 02, ... sesuai tampilan kartu katalog. */
const NumberedList: React.FC<{ items: string[]; className?: string }> = ({ items, className = '' }) => (
  <ul className={`space-y-1.5 ${className}`}>
    {items.map((item, index) => (
      <li key={`${index}-${item}`} className="flex gap-2 text-[13px] leading-relaxed text-slate-600">
        <span className="font-bold text-slate-600 tabular-nums select-none">
          {String(index + 1).padStart(2, '0')}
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

const PublicPackageCatalog: React.FC<PublicPackageCatalogProps> = ({ entryIdentifier }) => {
  const { data: entries = [], isLoading, error } = usePackageCatalogQuery();
  const { data: orderFlow = [] } = usePackageOrderFlowQuery();
  const { data: addOns = [] } = useAddOnsQuery();
  const { data: heroImages = [] } = useCatalogHeroQuery();
  const [profile, setProfile] = useState<Profile | null>(null);

  useEffect(() => {
    getPublicContactProfile().then(setProfile).catch(() => setProfile(null));
  }, []);

  const visibleEntries = useMemo(
    () => entries.filter(entry => entry.isPublished !== false),
    [entries],
  );

  const activeEntry = useMemo(() => {
    if (!entryIdentifier) return null;
    return (
      visibleEntries.find(entry => entry.id === entryIdentifier) ||
      visibleEntries.find(entry => entrySlug(entry) === entryIdentifier.toLowerCase()) ||
      null
    );
  }, [entryIdentifier, visibleEntries]);

  const whatsappHref = useMemo(() => {
    const number = cleanPhoneNumber(profile?.phone || '');
    const message = activeEntry
      ? `Halo, saya tertarik dengan paket "${activeEntry.name}".`
      : 'Halo, saya ingin bertanya tentang paket yang tersedia.';
    return number ? `https://wa.me/${number}?text=${encodeURIComponent(message)}` : '';
  }, [profile?.phone, activeEntry]);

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

  // ── Detail paket ─────────────────────────────────────────────────────────
  if (entryIdentifier) {
    if (!activeEntry) {
      return (
        <div className="min-h-screen bg-slate-50">
          <div className="mx-auto max-w-md px-4 py-24 text-center">
            <p className="text-sm font-semibold text-slate-700">Paket tidak ditemukan.</p>
            <a
              href="#/katalog-paket"
              className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-slate-900 underline"
            >
              <ArrowLeft className="h-4 w-4" /> Kembali ke katalog
            </a>
          </div>
        </div>
      );
    }

    return (
      <div className="min-h-screen bg-slate-50 pb-16">
        <div className="mx-auto w-full max-w-3xl px-4 py-6 sm:px-6">
          <a
            href="#/katalog-paket"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 transition hover:text-slate-900"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Kembali ke katalog
          </a>

          <article className="mt-4 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
            <CardGallery images={activeEntry.cardImages} title={activeEntry.cardTitle || activeEntry.name} />

            <div className="space-y-5 p-5 sm:p-6">
              <div>
                {activeEntry.category && (
                  <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-slate-400">
                    {activeEntry.category}
                  </p>
                )}
                <h1 className="mt-1 text-xl font-bold text-slate-900">{activeEntry.cardTitle || activeEntry.name}</h1>
                <p className="text-sm font-medium text-slate-500">{activeEntry.name}</p>
                {activeEntry.duration && (
                  <p className="mt-1 text-sm text-slate-600">{activeEntry.duration}</p>
                )}
              </div>

              {activeEntry.description && (
                <p className="text-sm leading-relaxed text-slate-600">{activeEntry.description}</p>
              )}

              {activeEntry.packageContents.length > 0 && (
                <section>
                  <h2 className="mb-2 text-[11px] font-bold uppercase tracking-[0.14em] text-slate-500">
                    Isi Paket
                  </h2>
                  <NumberedList items={activeEntry.packageContents} />
                </section>
              )}

              {activeEntry.workSop.length > 0 && (
                <section>
                  <h2 className="mb-2 text-[11px] font-bold uppercase tracking-[0.14em] text-slate-500">
                    SOP Kerja
                  </h2>
                  <NumberedList items={activeEntry.workSop} />
                </section>
              )}

              <div className="border-t border-slate-100 pt-4">
                <p className="text-lg font-extrabold text-slate-900">{formatPrice(activeEntry.price)}</p>
              </div>

              <a
                href={whatsappHref || '#/public-booking'}
                target={whatsappHref ? '_blank' : undefined}
                rel={whatsappHref ? 'noopener noreferrer' : undefined}
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-slate-900 px-4 py-3 text-sm font-semibold text-white transition hover:bg-slate-800"
              >
                <MessageCircle className="h-4 w-4" /> Booking Sekarang
              </a>
            </div>
          </article>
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
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {visibleEntries.map(entry => (
              <article
                key={entry.id}
                className="flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"
              >
                <a href={`#/katalog-paket/${encodeURIComponent(entrySlug(entry) || entry.id)}`}>
                  <CardGallery images={entry.cardImages} title={entry.cardTitle || entry.name} />
                </a>

                <div className="flex flex-1 flex-col gap-4 p-5">
                  <div>
                    {entry.category && (
                      <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-slate-400">
                        {entry.category}
                      </p>
                    )}
                    <a
                      href={`#/katalog-paket/${encodeURIComponent(entrySlug(entry) || entry.id)}`}
                      className="mt-1 block text-lg font-bold text-slate-900 transition hover:text-slate-600"
                    >
                      {entry.cardTitle || entry.name}
                    </a>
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
                      <NumberedList items={entry.packageContents} />
                    </section>
                  )}

                  {entry.workSop.length > 0 && (
                    <section>
                      <h3 className="mb-1.5 text-[11px] font-bold uppercase tracking-[0.14em] text-slate-500">
                        SOP Kerja
                      </h3>
                      <NumberedList items={entry.workSop} />
                    </section>
                  )}

                  <div className="mt-auto border-t border-slate-100 pt-4">
                    <p className="text-lg font-extrabold text-slate-900">{formatPrice(entry.price)}</p>
                  </div>
                </div>
              </article>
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
          className="inline-flex items-center gap-2 rounded-full bg-[#25D366] px-4 py-3 text-sm font-bold text-white shadow-lg shadow-black/25 transition hover:brightness-95"
        >
          <MessageCircle className="h-5 w-5" /> Chat WA
        </a>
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
