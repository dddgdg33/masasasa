import React, { useEffect, useMemo, useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { ExternalLink, Loader2, Save } from 'lucide-react';
import { useCatalogBookingQuery } from '../../hooks/queries';
import { saveCatalogBookingSettings } from '../../services/catalogBooking';
import { cleanPhoneNumber } from '../../constants';
import { useSupabaseRealtimeRefresh } from '../../hooks/useSupabaseRealtimeRefresh';
import FormField from '../../shared/ui/FormField';

interface CatalogBookingEditorProps {
  showNotification: (message: string, duration?: number) => void;
}

const DEFAULT_MESSAGE = 'Halo, saya ingin bertanya tentang paket yang tersedia.';

/**
 * Editor tombol "Booking Sekarang" halaman publik /katalog-paket: nomor WhatsApp
 * admin dan pesan pembuka yang muncul di aplikasi WhatsApp pengunjung.
 */
const CatalogBookingEditor: React.FC<CatalogBookingEditorProps> = ({ showNotification }) => {
  const queryClient = useQueryClient();
  const { data: settings, isLoading } = useCatalogBookingQuery();
  const [whatsappNumber, setWhatsappNumber] = useState('');
  const [message, setMessage] = useState('');
  const [dirty, setDirty] = useState(false);
  const [saving, setSaving] = useState(false);

  useSupabaseRealtimeRefresh('catalog-booking-editor', ['package_catalog_booking'], () =>
    queryClient.invalidateQueries({ queryKey: ['catalogBooking'] }),
  );

  // Sinkronkan dari server selama belum ada perubahan lokal yang tertunda.
  useEffect(() => {
    if (dirty || !settings) return;
    setWhatsappNumber(settings.whatsappNumber);
    setMessage(settings.message);
  }, [settings, dirty]);

  const previewHref = useMemo(() => {
    const number = cleanPhoneNumber(whatsappNumber);
    if (!number) return '';
    return `https://wa.me/${number}?text=${encodeURIComponent(message.trim() || DEFAULT_MESSAGE)}`;
  }, [whatsappNumber, message]);

  const handleSave = async () => {
    setSaving(true);
    try {
      await saveCatalogBookingSettings({
        whatsappNumber: whatsappNumber.trim(),
        message: message.trim(),
      });
      setDirty(false);
      await queryClient.invalidateQueries({ queryKey: ['catalogBooking'] });
      showNotification('Pengaturan tombol booking berhasil disimpan.');
    } catch (saveError) {
      console.error('[CatalogBooking] Save failed:', saveError);
      showNotification('Gagal menyimpan pengaturan tombol booking.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <section className="mt-8 rounded-2xl border border-brand-border bg-white p-5 sm:p-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="text-lg font-bold text-brand-text-primary">Tombol Booking (WhatsApp)</h2>
          <p className="mt-1 text-sm text-brand-text-secondary">
            Tombol mengambang <span className="font-semibold">Booking Sekarang</span> di halaman
            publik <span className="font-semibold">/katalog-paket</span> mengarah ke nomor ini.
          </p>
        </div>
        <button
          type="button"
          onClick={handleSave}
          disabled={saving || isLoading || !dirty}
          className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-brand-accent px-4 py-2.5 text-sm font-semibold text-white transition hover:opacity-90 disabled:opacity-60"
        >
          {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
          Simpan
        </button>
      </div>

      {isLoading ? (
        <div className="mt-4 flex items-center justify-center py-8 text-brand-text-secondary">
          <Loader2 className="mr-2 h-5 w-5 animate-spin" /> Memuat pengaturan booking...
        </div>
      ) : (
        <div className="mt-4">
          <FormField
            label="Nomor WhatsApp admin"
            value={whatsappNumber}
            inputMode="tel"
            placeholder="081234567890"
            onChange={event => {
              setDirty(true);
              setWhatsappNumber(event.target.value);
            }}
            hint="Boleh ditulis 08xx atau 62xx. Nomor otomatis dirapikan menjadi format 62."
          />

          <FormField
            as="textarea"
            rows={3}
            label="Pesan pembuka WhatsApp"
            value={message}
            placeholder={DEFAULT_MESSAGE}
            onChange={event => {
              setDirty(true);
              setMessage(event.target.value);
            }}
            hint={`Pesan ini terisi otomatis saat pengunjung menekan tombol booking. Kosongkan untuk memakai pesan bawaan: "${DEFAULT_MESSAGE}"`}
          />

          <div className="rounded-xl border border-brand-border bg-brand-bg p-3">
            <p className="text-xs font-semibold text-brand-text-secondary">Pratinjau link</p>
            {previewHref ? (
              <a
                href={previewHref}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-1 inline-flex items-center gap-1.5 break-all text-xs font-semibold text-brand-accent hover:underline"
              >
                <ExternalLink className="h-3.5 w-3.5 flex-shrink-0" /> {previewHref}
              </a>
            ) : (
              <p className="mt-1 text-xs text-brand-danger">
                Nomor WhatsApp belum diisi, tombol booking belum bisa dibuka.
              </p>
            )}
          </div>
        </div>
      )}
    </section>
  );
};

export default CatalogBookingEditor;
