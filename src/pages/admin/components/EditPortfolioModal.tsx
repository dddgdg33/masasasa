import React, { useState } from 'react';
import { PlusIcon, TrashIcon } from 'lucide-react';
import { PortfolioImage, VendorPortfolio } from '../../../types';
import {
  getVendorPortfolio,
  updateVendorPortfolio,
  uploadPortfolioImages,
} from '../../../services/vendorPortfolios';
import Modal from '../../../shared/ui/Modal';
import PortfolioCategoryField, { DEFAULT_PORTFOLIO_CATEGORIES } from './PortfolioCategoryField';
import { appAlert } from '../../../shared/ui/ConfirmDialog';

interface EditPortfolioModalProps {
  portfolio: VendorPortfolio;
  categoryOptions: string[];
  onClose: () => void;
  onUpdated: (updated: VendorPortfolio) => void;
}

const EditPortfolioModal: React.FC<EditPortfolioModalProps> = ({
  portfolio,
  categoryOptions,
  onClose,
  onUpdated,
}) => {
  const [title, setTitle] = useState(portfolio.title);
  const [category, setCategory] = useState(portfolio.category);
  const [customCategory, setCustomCategory] = useState('');
  const [isCustomCategory, setIsCustomCategory] = useState(false);
  const [youtubeUrl, setYoutubeUrl] = useState(portfolio.youtube_url || '');
  const [images, setImages] = useState<PortfolioImage[]>(portfolio.images || []);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);

  const availableCategories = Array.from(
    new Set(
      [...DEFAULT_PORTFOLIO_CATEGORIES, ...categoryOptions, portfolio.category]
        .map(option => option.trim())
        .filter(Boolean)
    )
  );

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setSaving(true);
      const updated = await updateVendorPortfolio(portfolio.id, {
        title,
        category: (isCustomCategory ? customCategory : category).trim(),
        images,
        youtube_url: youtubeUrl,
      });
      onUpdated(updated);
      onClose();
    } catch {
      appAlert('Gagal menyimpan perubahan');
    } finally {
      setSaving(false);
    }
  };

  const handleAddImages = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files || e.target.files.length === 0) return;
    try {
      setUploading(true);
      await uploadPortfolioImages(portfolio.id, Array.from(e.target.files));
      const refreshed = await getVendorPortfolio(portfolio.id);
      if (refreshed) setImages(refreshed.images || []);
    } catch {
      appAlert('Gagal upload foto');
    } finally {
      setUploading(false);
    }
  };

  const handleDeleteImage = async (imgId: string) => {
    if (!confirm('Hapus foto ini?')) return;
    const newImages = images.filter(i => i.id !== imgId);
    setImages(newImages);
    await updateVendorPortfolio(portfolio.id, { images: newImages });
  };

  return (
    <Modal isOpen onClose={onClose} title="Edit Portofolio" size="4xl">
      <form onSubmit={handleSave} className="space-y-5 p-2">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-brand-text-secondary mb-1">Judul Acara</label>
            <input
              type="text"
              required
              value={title}
              onChange={e => setTitle(e.target.value)}
              className="w-full px-4 py-2 rounded-xl bg-brand-input border border-brand-border focus:ring-2 focus:ring-brand-accent outline-none"
              placeholder="Contoh: Budi & Sinta Wedding"
            />
          </div>
          <PortfolioCategoryField
            categories={availableCategories}
            value={category}
            customValue={customCategory}
            isCustom={isCustomCategory}
            label="Kategori"
            onValueChange={setCategory}
            onCustomValueChange={setCustomCategory}
            onCustomModeChange={setIsCustomCategory}
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-brand-text-secondary mb-1">Link Video YouTube (Opsional)</label>
          <input
            type="text"
            value={youtubeUrl}
            onChange={e => setYoutubeUrl(e.target.value)}
            className="w-full px-4 py-2 rounded-xl bg-brand-input border border-brand-border focus:ring-2 focus:ring-brand-accent outline-none"
            placeholder="Contoh: https://www.youtube.com/watch?v=..."
          />
        </div>

        <div>
          <div className="flex items-center justify-between mb-3">
            <span className="text-sm font-medium text-brand-text-secondary">
              Foto-foto ({images.length})
            </span>
            <label className="cursor-pointer flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 bg-brand-input border border-brand-border rounded-lg hover:bg-brand-border transition-colors">
              <PlusIcon className="w-3.5 h-3.5" />
              {uploading ? 'Mengunggah...' : 'Tambah Foto'}
              <input
                type="file"
                accept="image/*"
                multiple
                className="hidden"
                onChange={handleAddImages}
                disabled={uploading}
              />
            </label>
          </div>

          {images.length > 0 ? (
            <div
              className="vendor-gallery-scroll grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 gap-2 max-h-[50vh] overflow-y-auto p-1"
              role="region"
              aria-label="Daftar foto portofolio"
              tabIndex={0}
            >
              {images.map(img => (
                <div key={img.id} className="relative aspect-square rounded-lg overflow-hidden group border border-brand-border">
                  <img src={img.url} alt="" className="w-full h-full object-cover" loading="lazy" decoding="async" />
                  <button
                    type="button"
                    onClick={() => handleDeleteImage(img.id)}
                    className="absolute top-1 right-1 p-1 bg-red-600 text-white rounded-md opacity-0 group-hover:opacity-100 transition-opacity"
                  >
                    <TrashIcon className="w-3 h-3" />
                  </button>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8 border-2 border-dashed border-brand-border rounded-xl text-brand-text-secondary text-sm">
              Belum ada foto. Klik "Tambah Foto" untuk upload.
            </div>
          )}
        </div>

        <div className="flex gap-3 pt-2 border-t border-brand-border">
          <button
            type="button"
            onClick={onClose}
            className="flex-1 px-4 py-2 bg-gray-100 hover:bg-gray-200 rounded-xl font-semibold"
          >
            Batal
          </button>
          <button
            type="submit"
            disabled={saving}
            className="flex-1 px-4 py-2 bg-brand-accent text-white hover:bg-brand-accent/90 rounded-xl font-semibold disabled:opacity-50"
          >
            {saving ? 'Menyimpan...' : 'Simpan'}
          </button>
        </div>
      </form>
    </Modal>
  );
};

export default EditPortfolioModal;
