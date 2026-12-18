import React, { useEffect, useRef, useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { ChevronLeft, ChevronRight, ImagePlus, Loader2, Save, Trash2 } from 'lucide-react';
import {
  createCatalogHeroImage,
  deleteCatalogHeroImage,
  updateCatalogHeroImage,
} from '../../services/catalogHero';
import { useCatalogHeroQuery } from '../../hooks/queries';
import { uploadImageAsset } from '../../services/storage';
import { useSupabaseRealtimeRefresh } from '../../hooks/useSupabaseRealtimeRefresh';

interface CatalogHeroEditorProps {
  showNotification: (message: string, duration?: number) => void;
}

interface HeroDraft {
  id: string | null;
  imageUrl: string;
}

/**
 * Editor hero (banner) halaman publik /katalog-paket. Gambar diunggah ke
 * Storage lalu disimpan sebagai daftar; urutannya menentukan giliran di
 * slideshow. Perubahan disimpan sekaligus lewat tombol Simpan.
 */
const CatalogHeroEditor: React.FC<CatalogHeroEditorProps> = ({ showNotification }) => {
  const queryClient = useQueryClient();
  const { data: images = [], isLoading } = useCatalogHeroQuery();
  const [drafts, setDrafts] = useState<HeroDraft[]>([]);
  const [removedIds, setRemovedIds] = useState<string[]>([]);
  const [dirty, setDirty] = useState(false);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useSupabaseRealtimeRefresh('catalog-hero-editor', ['package_catalog_hero'], () =>
    queryClient.invalidateQueries({ queryKey: ['catalogHero'] }),
  );

  // Sinkronkan draft dari server selama belum ada perubahan lokal yang tertunda.
  useEffect(() => {
    if (dirty) return;
    setDrafts(images.map(image => ({ id: image.id, imageUrl: image.imageUrl })));
    setRemovedIds([]);
  }, [images, dirty]);

  const handleUpload = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    const selected = Array.from(files).filter(file => file.type.startsWith('image/'));
    if (selected.length === 0) {
      showNotification('File harus berupa gambar.');
      return;
    }
    setUploading(true);
    try {
      const uploaded: HeroDraft[] = [];
      for (const file of selected) {
        const url = await uploadImageAsset(file, 'package-catalog-hero');
        uploaded.push({ id: null, imageUrl: url });
      }
      setDirty(true);
      setDrafts(current => [...current, ...uploaded]);
    } catch (uploadError) {
      console.error('[CatalogHero] Upload failed:', uploadError);
      showNotification('Gagal mengunggah gambar. Silakan coba lagi.');
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const removeImage = (index: number) => {
    setDirty(true);
    setDrafts(current => {
      const target = current[index];
      if (target?.id) setRemovedIds(ids => [...ids, target.id as string]);
      return current.filter((_, i) => i !== index);
    });
  };

  const moveImage = (index: number, delta: number) => {
    setDirty(true);
    setDrafts(current => {
      const target = index + delta;
      if (target < 0 || target >= current.length) return current;
      const next = [...current];
      [next[index], next[target]] = [next[target], next[index]];
      return next;
    });
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      for (const id of removedIds) {
        await deleteCatalogHeroImage(id);
      }
      for (let index = 0; index < drafts.length; index += 1) {
        const draft = drafts[index];
        const sortOrder = index + 1;
        if (draft.id) {
          await updateCatalogHeroImage(draft.id, { imageUrl: draft.imageUrl, sortOrder });
        } else {
          await createCatalogHeroImage({ imageUrl: draft.imageUrl, sortOrder });
        }
      }
      setDirty(false);
      setRemovedIds([]);
      await queryClient.invalidateQueries({ queryKey: ['catalogHero'] });
      showNotification('Hero halaman katalog berhasil disimpan.');
    } catch (saveError) {
      console.error('[CatalogHero] Save failed:', saveError);
      showNotification('Gagal menyimpan hero halaman katalog.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <section className="mt-8 rounded-2xl border border-brand-border bg-white p-5 sm:p-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="text-lg font-bold text-brand-text-primary">Hero Halaman Katalog</h2>
          <p className="mt-1 text-sm text-brand-text-secondary">
            Banner full-width di bagian atas halaman publik{' '}
            <span className="font-semibold">/katalog-paket</span>. Gambar berganti otomatis sesuai
            urutan.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            disabled={uploading}
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-1.5 rounded-xl border border-brand-border bg-white px-3.5 py-2.5 text-sm font-semibold text-brand-text-primary transition hover:border-brand-accent hover:text-brand-accent disabled:opacity-60"
          >
            {uploading ? <Loader2 className="h-4 w-4 animate-spin" /> : <ImagePlus className="h-4 w-4" />}
            Unggah gambar
          </button>
          <button
            type="button"
            onClick={handleSave}
            disabled={saving || !dirty}
            className="inline-flex items-center gap-1.5 rounded-xl bg-brand-accent px-4 py-2.5 text-sm font-semibold text-white transition hover:opacity-90 disabled:opacity-60"
          >
            {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
            Simpan
          </button>
        </div>
      </div>

      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        multiple
        hidden
        onChange={event => handleUpload(event.target.files)}
      />

      <div className="mt-4">
        {isLoading && drafts.length === 0 ? (
          <div className="flex items-center justify-center py-10 text-brand-text-secondary">
            <Loader2 className="mr-2 h-5 w-5 animate-spin" /> Memuat hero...
          </div>
        ) : drafts.length === 0 ? (
          <div className="rounded-xl border border-dashed border-brand-border p-6 text-center text-sm text-brand-text-secondary">
            Belum ada gambar hero. Klik "Unggah gambar" untuk menambahkan.
          </div>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {drafts.map((draft, index) => (
              <div
                key={draft.id ?? `new-${index}`}
                className="overflow-hidden rounded-xl border border-brand-border"
              >
                <div className="relative h-36 w-full bg-brand-bg">
                  <img src={draft.imageUrl} alt={`Hero ${index + 1}`} className="h-full w-full object-cover" />
                  <span className="absolute left-2 top-2 rounded-full bg-black/55 px-2 py-0.5 text-[11px] font-semibold text-white">
                    {String(index + 1).padStart(2, '0')}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-1 p-2">
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => moveImage(index, -1)}
                      disabled={index === 0}
                      aria-label="Geser ke kiri"
                      className="flex h-8 w-8 items-center justify-center rounded-lg border border-brand-border text-brand-text-secondary transition hover:border-brand-accent hover:text-brand-accent disabled:opacity-40 disabled:hover:border-brand-border disabled:hover:text-brand-text-secondary"
                    >
                      <ChevronLeft className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => moveImage(index, 1)}
                      disabled={index === drafts.length - 1}
                      aria-label="Geser ke kanan"
                      className="flex h-8 w-8 items-center justify-center rounded-lg border border-brand-border text-brand-text-secondary transition hover:border-brand-accent hover:text-brand-accent disabled:opacity-40 disabled:hover:border-brand-border disabled:hover:text-brand-text-secondary"
                    >
                      <ChevronRight className="h-4 w-4" />
                    </button>
                  </div>
                  <button
                    type="button"
                    onClick={() => removeImage(index)}
                    aria-label="Hapus gambar"
                    className="flex h-8 w-8 items-center justify-center rounded-lg border border-brand-danger/30 text-brand-danger transition hover:bg-brand-danger/10"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
};

export default CatalogHeroEditor;
