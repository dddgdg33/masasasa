import React, { useMemo, useRef, useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import {
  Copy,
  ExternalLink,
  Eye,
  EyeOff,
  ImagePlus,
  Loader2,
  Pencil,
  Plus,
  Save,
  Trash2,
  X,
} from 'lucide-react';
import { PackageCatalogEntry } from '../../types';
import {
  createPackageCatalogEntry,
  deletePackageCatalogEntry,
  updatePackageCatalogEntry,
} from '../../services/packageCatalog';
import { usePackageCatalogQuery } from '../../hooks/queries';
import { uploadImageAsset } from '../../services/storage';
import { useSupabaseRealtimeRefresh } from '../../hooks/useSupabaseRealtimeRefresh';
import { copyToClipboard } from '../../utils/publicRouting';
import Modal from '../../shared/ui/Modal';
import FormField from '../../shared/ui/FormField';
import OrderFlowEditor from './OrderFlowEditor';
import CatalogHeroEditor from './CatalogHeroEditor';

interface PackageCatalogManagerProps {
  showNotification: (message: string, duration?: number) => void;
}

const MAX_CARD_IMAGES = 5;

const DEFAULT_WORK_SOP = [
  'DP 50% diterima, lalu tanggal sesi dikunci.',
  'Concept & meeting setelah DP dikonfirmasi.',
  'Pelunasan 3 hari sebelum pengambilan gambar.',
  'Editing foto & video maksimal 2 minggu.',
  'Revisi video 1 kali untuk kesalahan minor.',
  'Produksi album maksimal 1 bulan.',
];

interface CatalogFormState {
  name: string;
  cardTitle: string;
  category: string;
  duration: string;
  price: string;
  description: string;
  cardImages: string[];
  packageContents: string[];
  workSop: string[];
  isPublished: boolean;
}

const emptyForm = (): CatalogFormState => ({
  name: '',
  cardTitle: '',
  category: '',
  duration: '',
  price: '',
  description: '',
  cardImages: [],
  packageContents: [''],
  workSop: [...DEFAULT_WORK_SOP],
  isPublished: true,
});

const toFormState = (entry: PackageCatalogEntry): CatalogFormState => ({
  name: entry.name,
  cardTitle: entry.cardTitle,
  category: entry.category,
  duration: entry.duration,
  price: String(entry.price ?? ''),
  description: entry.description,
  cardImages: [...entry.cardImages],
  packageContents: entry.packageContents.length ? [...entry.packageContents] : [''],
  workSop: entry.workSop.length ? [...entry.workSop] : [...DEFAULT_WORK_SOP],
  isPublished: entry.isPublished !== false,
});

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

/** Editor daftar bernomor untuk "Isi paket" dan "SOP kerja". */
const TextListEditor: React.FC<{
  items: string[];
  onChange: (items: string[]) => void;
  placeholder: string;
  addLabel: string;
}> = ({ items, onChange, placeholder, addLabel }) => {
  const update = (index: number, value: string) => {
    onChange(items.map((item, i) => (i === index ? value : item)));
  };
  const remove = (index: number) => {
    const next = items.filter((_, i) => i !== index);
    onChange(next.length ? next : ['']);
  };

  return (
    <div className="space-y-2">
      {items.map((item, index) => (
        <div key={index} className="flex items-center gap-2">
          <span className="w-6 flex-shrink-0 text-xs font-semibold tabular-nums text-brand-text-secondary">
            {String(index + 1).padStart(2, '0')}
          </span>
          <input
            type="text"
            value={item}
            placeholder={placeholder}
            onChange={event => update(index, event.target.value)}
            className="min-h-[42px] w-full flex-1 rounded-lg border border-brand-border bg-white px-3 py-2 text-sm text-brand-text-primary outline-none transition focus:border-brand-accent focus:ring-2 focus:ring-brand-accent/20"
          />
          <button
            type="button"
            onClick={() => remove(index)}
            aria-label="Hapus baris"
            className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-lg text-brand-danger transition hover:bg-brand-danger/10"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      ))}
      <button
        type="button"
        onClick={() => onChange([...items, ''])}
        className="inline-flex items-center gap-1.5 rounded-lg border border-dashed border-brand-border px-3 py-2 text-xs font-semibold text-brand-text-secondary transition hover:border-brand-accent hover:text-brand-accent"
      >
        <Plus className="h-3.5 w-3.5" /> {addLabel}
      </button>
    </div>
  );
};

const PackageCatalogManager: React.FC<PackageCatalogManagerProps> = ({ showNotification }) => {
  const queryClient = useQueryClient();
  const { data: entries = [], isLoading, error } = usePackageCatalogQuery();
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<CatalogFormState>(emptyForm);
  const [saving, setSaving] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useSupabaseRealtimeRefresh(
    'package-catalog-manager',
    ['package_catalog'],
    () => queryClient.invalidateQueries({ queryKey: ['packageCatalog'] }),
  );

  const publicCatalogUrl = useMemo(
    () => `${window.location.origin}/#/katalog-paket`,
    [],
  );

  const refreshCatalog = () => queryClient.invalidateQueries({ queryKey: ['packageCatalog'] });

  const openCreate = () => {
    setEditingId(null);
    setForm(emptyForm());
    setIsFormOpen(true);
  };

  const openEdit = (entry: PackageCatalogEntry) => {
    setEditingId(entry.id);
    setForm(toFormState(entry));
    setIsFormOpen(true);
  };

  const updateForm = <K extends keyof CatalogFormState>(key: K, value: CatalogFormState[K]) => {
    setForm(current => ({ ...current, [key]: value }));
  };

  const handleViewPublic = (identifier?: string) => {
    const url = identifier
      ? `${window.location.origin}/#/katalog-paket/${encodeURIComponent(identifier)}`
      : publicCatalogUrl;
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  const handleCopyLink = async (identifier?: string) => {
    const url = identifier
      ? `${window.location.origin}/#/katalog-paket/${encodeURIComponent(identifier)}`
      : publicCatalogUrl;
    const ok = await copyToClipboard(url);
    showNotification(ok ? 'Link halaman publik disalin.' : 'Gagal menyalin link.');
  };

  const handleImageUpload = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    const remaining = MAX_CARD_IMAGES - form.cardImages.length;
    if (remaining <= 0) {
      showNotification(`Maksimal ${MAX_CARD_IMAGES} gambar kartu.`);
      return;
    }
    const selected = Array.from(files).slice(0, remaining);
    setUploadingImage(true);
    try {
      const urls: string[] = [];
      for (const file of selected) {
        if (!file.type.startsWith('image/')) continue;
        urls.push(await uploadImageAsset(file, 'package-catalog'));
      }
      if (urls.length) updateForm('cardImages', [...form.cardImages, ...urls]);
      else showNotification('File harus berupa gambar.');
    } catch (uploadError) {
      console.error('[PackageCatalog] Image upload failed:', uploadError);
      showNotification('Gagal mengunggah gambar. Silakan coba lagi.');
    } finally {
      setUploadingImage(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const removeImage = (url: string) => {
    updateForm('cardImages', form.cardImages.filter(item => item !== url));
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!form.name.trim()) {
      showNotification('Nama paket wajib diisi.');
      return;
    }
    setSaving(true);
    try {
      const payload = {
        name: form.name.trim(),
        cardTitle: form.cardTitle.trim(),
        category: form.category.trim(),
        duration: form.duration.trim(),
        price: Number(String(form.price).replace(/\D/g, '')) || 0,
        description: form.description.trim(),
        cardImages: form.cardImages,
        packageContents: form.packageContents.map(item => item.trim()).filter(Boolean),
        workSop: form.workSop.map(item => item.trim()).filter(Boolean),
        isPublished: form.isPublished,
      };

      if (editingId) {
        await updatePackageCatalogEntry(editingId, payload);
        showNotification('Paket katalog berhasil diperbarui.');
      } else {
        await createPackageCatalogEntry({ ...payload, sortOrder: entries.length + 1 });
        showNotification('Paket katalog berhasil ditambahkan.');
      }
      await refreshCatalog();
      setIsFormOpen(false);
      setEditingId(null);
      setForm(emptyForm());
    } catch (submitError) {
      console.error('[PackageCatalog] Save failed:', submitError);
      showNotification('Gagal menyimpan paket katalog.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (entry: PackageCatalogEntry) => {
    if (!window.confirm(`Hapus paket "${entry.name}" dari katalog?`)) return;
    try {
      await deletePackageCatalogEntry(entry.id);
      await refreshCatalog();
      showNotification('Paket katalog dihapus.');
    } catch (deleteError) {
      console.error('[PackageCatalog] Delete failed:', deleteError);
      showNotification('Gagal menghapus paket katalog.');
    }
  };

  const togglePublish = async (entry: PackageCatalogEntry) => {
    try {
      await updatePackageCatalogEntry(entry.id, { isPublished: entry.isPublished === false });
      await refreshCatalog();
    } catch (toggleError) {
      console.error('[PackageCatalog] Toggle publish failed:', toggleError);
      showNotification('Gagal mengubah status publikasi.');
    }
  };

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-5 sm:px-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-xl font-bold text-brand-text-primary sm:text-2xl">Katalog Paket</h1>
          <p className="mt-1 text-sm text-brand-text-secondary">
            Kelola paket yang tampil di halaman publik{' '}
            <span className="font-semibold">/katalog-paket</span>.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => handleViewPublic()}
            className="inline-flex items-center gap-1.5 rounded-xl border border-brand-border bg-white px-3.5 py-2.5 text-sm font-semibold text-brand-text-primary transition hover:border-brand-accent hover:text-brand-accent"
          >
            <ExternalLink className="h-4 w-4" /> Lihat halaman publik
          </button>
          <button
            type="button"
            onClick={() => handleCopyLink()}
            className="inline-flex items-center gap-1.5 rounded-xl border border-brand-border bg-white px-3.5 py-2.5 text-sm font-semibold text-brand-text-primary transition hover:border-brand-accent hover:text-brand-accent"
          >
            <Copy className="h-4 w-4" /> Salin link
          </button>
          <button
            type="button"
            onClick={openCreate}
            className="inline-flex items-center gap-1.5 rounded-xl bg-brand-accent px-4 py-2.5 text-sm font-semibold text-white transition hover:opacity-90"
          >
            <Plus className="h-4 w-4" /> Tambah paket
          </button>
        </div>
      </div>

      <div className="mt-5">
        {isLoading ? (
          <div className="flex items-center justify-center py-16 text-brand-text-secondary">
            <Loader2 className="mr-2 h-5 w-5 animate-spin" /> Memuat katalog...
          </div>
        ) : error ? (
          <div className="rounded-2xl border border-brand-danger/30 bg-brand-danger/5 p-6 text-sm text-brand-danger">
            Gagal memuat katalog: {error instanceof Error ? error.message : 'Terjadi kesalahan.'}
          </div>
        ) : entries.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-brand-border bg-white p-10 text-center">
            <p className="text-sm text-brand-text-secondary">Belum ada paket pada katalog.</p>
            <button
              type="button"
              onClick={openCreate}
              className="mt-3 inline-flex items-center gap-1.5 rounded-xl bg-brand-accent px-4 py-2.5 text-sm font-semibold text-white"
            >
              <Plus className="h-4 w-4" /> Tambah paket pertama
            </button>
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {entries.map(entry => (
              <article
                key={entry.id}
                className="flex flex-col overflow-hidden rounded-2xl border border-brand-border bg-white shadow-sm"
              >
                {entry.cardImages[0] ? (
                  <img
                    src={entry.cardImages[0]}
                    alt={entry.cardTitle || entry.name}
                    className="h-40 w-full object-cover"
                    loading="lazy"
                  />
                ) : (
                  <div className="flex h-40 w-full items-center justify-center bg-brand-bg text-brand-text-secondary">
                    <ImagePlus className="h-7 w-7" />
                  </div>
                )}

                <div className="flex flex-1 flex-col gap-2 p-4">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="truncate text-[11px] font-bold uppercase tracking-wide text-brand-text-secondary">
                        {entry.category || 'Tanpa kategori'}
                      </p>
                      <h2 className="truncate text-base font-bold text-brand-text-primary">
                        {entry.cardTitle || entry.name}
                      </h2>
                      <p className="truncate text-xs text-brand-text-secondary">{entry.name}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => togglePublish(entry)}
                      title={entry.isPublished ? 'Sembunyikan dari publik' : 'Tampilkan ke publik'}
                      className={`flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-lg transition ${
                        entry.isPublished
                          ? 'bg-emerald-50 text-emerald-600'
                          : 'bg-brand-bg text-brand-text-secondary'
                      }`}
                    >
                      {entry.isPublished ? <Eye className="h-4 w-4" /> : <EyeOff className="h-4 w-4" />}
                    </button>
                  </div>

                  <div className="text-xs text-brand-text-secondary">
                    {entry.duration && <span>{entry.duration} · </span>}
                    <span className="font-semibold text-brand-text-primary">{formatPrice(entry.price)}</span>
                  </div>

                  <div className="mt-1 flex flex-wrap gap-2 text-[11px] text-brand-text-secondary">
                    <span className="rounded-full bg-brand-bg px-2 py-0.5">
                      Isi paket: {entry.packageContents.length}
                    </span>
                    <span className="rounded-full bg-brand-bg px-2 py-0.5">
                      SOP: {entry.workSop.length}
                    </span>
                    <span className="rounded-full bg-brand-bg px-2 py-0.5">
                      Gambar: {entry.cardImages.length}
                    </span>
                  </div>

                  <div className="mt-auto flex flex-wrap gap-2 pt-3">
                    <button
                      type="button"
                      onClick={() => openEdit(entry)}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-brand-border px-3 py-2 text-xs font-semibold text-brand-text-primary transition hover:border-brand-accent hover:text-brand-accent"
                    >
                      <Pencil className="h-3.5 w-3.5" /> Ubah paket
                    </button>
                    <button
                      type="button"
                      onClick={() => handleViewPublic(entrySlug(entry) || entry.id)}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-brand-border px-3 py-2 text-xs font-semibold text-brand-text-primary transition hover:border-brand-accent hover:text-brand-accent"
                    >
                      <ExternalLink className="h-3.5 w-3.5" /> Halaman publik
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(entry)}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-brand-danger/30 px-3 py-2 text-xs font-semibold text-brand-danger transition hover:bg-brand-danger/10"
                    >
                      <Trash2 className="h-3.5 w-3.5" /> Hapus
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>

      <CatalogHeroEditor showNotification={showNotification} />

      <OrderFlowEditor showNotification={showNotification} />

      <Modal
        isOpen={isFormOpen}
        onClose={() => setIsFormOpen(false)}
        title={editingId ? 'Detail / Ubah paket katalog' : 'Tambah paket katalog'}
        size="3xl"
        footer={
          <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={() => setIsFormOpen(false)}
              className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-brand-border px-4 py-2.5 text-sm font-semibold text-brand-text-primary transition hover:bg-brand-bg"
            >
              Batal
            </button>
            <button
              type="submit"
              form="package-catalog-form"
              disabled={saving}
              className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-brand-accent px-4 py-2.5 text-sm font-semibold text-white transition hover:opacity-90 disabled:opacity-60"
            >
              {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
              {editingId ? 'Ubah paket' : 'Simpan paket'}
            </button>
          </div>
        }
      >
        <form id="package-catalog-form" onSubmit={handleSubmit} className="space-y-4">
          <div className="grid gap-3 sm:grid-cols-2">
            <FormField
              label="Nama paket"
              value={form.name}
              onChange={event => updateForm('name', event.target.value)}
              placeholder="PRE-WEDDING PHOTO · HALF DAY"
              required
            />
            <FormField
              label="Judul kartu"
              value={form.cardTitle}
              onChange={event => updateForm('cardTitle', event.target.value)}
              placeholder="Half Day Session"
            />
            <FormField
              label="Kategori"
              value={form.category}
              onChange={event => updateForm('category', event.target.value)}
              placeholder="Pre-Wedding Photography"
            />
            <FormField
              label="Durasi"
              value={form.duration}
              onChange={event => updateForm('duration', event.target.value)}
              placeholder="Max. 6 hours"
            />
            <FormField
              label="Harga (IDR)"
              value={form.price}
              inputMode="numeric"
              onChange={event => updateForm('price', event.target.value)}
              placeholder="2500000"
              hint={form.price ? formatPrice(Number(String(form.price).replace(/\D/g, '')) || 0) : undefined}
            />
            <FormField as="select" label="Status" value={form.isPublished ? '1' : '0'} onChange={event => updateForm('isPublished', event.target.value === '1')}>
              <option value="1">Tampilkan di halaman publik</option>
              <option value="0">Sembunyikan (draft)</option>
            </FormField>
          </div>

          <FormField
            as="textarea"
            rows={3}
            label="Deskripsi"
            value={form.description}
            onChange={event => updateForm('description', event.target.value)}
            placeholder="Sesi pre-wedding fotografi setengah hari dengan konsultasi konsep dan moodboard."
          />

          <div>
            <label className="mb-2 block text-sm font-semibold text-brand-text-primary">
              Gambar kartu ({form.cardImages.length}/{MAX_CARD_IMAGES})
            </label>
            <div className="flex flex-wrap gap-3">
              {form.cardImages.map(url => (
                <div key={url} className="group relative h-24 w-24 overflow-hidden rounded-xl border border-brand-border">
                  <img src={url} alt="Gambar kartu" className="h-full w-full object-cover" />
                  <button
                    type="button"
                    onClick={() => removeImage(url)}
                    aria-label="Hapus gambar"
                    className="absolute right-1 top-1 flex h-6 w-6 items-center justify-center rounded-full bg-black/55 text-white transition hover:bg-black/75"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
              {form.cardImages.length < MAX_CARD_IMAGES && (
                <button
                  type="button"
                  disabled={uploadingImage}
                  onClick={() => fileInputRef.current?.click()}
                  className="flex h-24 w-24 flex-col items-center justify-center gap-1 rounded-xl border border-dashed border-brand-border text-xs font-semibold text-brand-text-secondary transition hover:border-brand-accent hover:text-brand-accent disabled:opacity-60"
                >
                  {uploadingImage ? (
                    <Loader2 className="h-5 w-5 animate-spin" />
                  ) : (
                    <ImagePlus className="h-5 w-5" />
                  )}
                  Tambah
                </button>
              )}
            </div>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              multiple
              hidden
              onChange={event => handleImageUpload(event.target.files)}
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-semibold text-brand-text-primary">Isi paket</label>
            <TextListEditor
              items={form.packageContents}
              onChange={items => updateForm('packageContents', items)}
              placeholder="1 Photographer"
              addLabel="Tambah isi paket"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-semibold text-brand-text-primary">SOP kerja</label>
            <TextListEditor
              items={form.workSop}
              onChange={items => updateForm('workSop', items)}
              placeholder="DP 50% diterima, lalu tanggal sesi dikunci."
              addLabel="Tambah langkah SOP"
            />
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default PackageCatalogManager;
