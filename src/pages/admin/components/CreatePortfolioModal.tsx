import React from 'react';
import { UploadCloudIcon, XIcon } from 'lucide-react';
import Modal from '../../../shared/ui/Modal';
import PortfolioCategoryField from './PortfolioCategoryField';

export interface NewPortfolioDraft {
  title: string;
  category: string;
  customCategory: string;
  isCustomCategory: boolean;
  youtube_url: string;
}

export interface StagedPortfolioImage {
  file: File;
  previewUrl: string;
}

interface CreatePortfolioModalProps {
  isOpen: boolean;
  onClose: () => void;
  newPortfolio: NewPortfolioDraft;
  setNewPortfolio: React.Dispatch<React.SetStateAction<NewPortfolioDraft>>;
  portfolioCategories: string[];
  newPortfolioImages: StagedPortfolioImage[];
  onSelectImages: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onRemoveImage: (previewUrl: string) => void;
  isCreatingPortfolio: boolean;
  isUploadingNewPortfolioImages: boolean;
  newPortfolioUploadProgress: number;
  onSubmit: (e: React.FormEvent) => void;
}

const CreatePortfolioModal: React.FC<CreatePortfolioModalProps> = ({
  isOpen,
  onClose,
  newPortfolio,
  setNewPortfolio,
  portfolioCategories,
  newPortfolioImages,
  onSelectImages,
  onRemoveImage,
  isCreatingPortfolio,
  isUploadingNewPortfolioImages,
  newPortfolioUploadProgress,
  onSubmit,
}) => (
  <Modal
    isOpen={isOpen}
    onClose={() => {
      if (!isCreatingPortfolio) onClose();
    }}
    title="Tambah Portofolio Baru"
  >
    <form onSubmit={onSubmit} className="space-y-4 p-2">
      <div>
        <label className="block text-sm font-medium text-brand-text-secondary mb-1">Judul Acara</label>
        <input
          type="text"
          required
          value={newPortfolio.title}
          onChange={e => setNewPortfolio({ ...newPortfolio, title: e.target.value })}
          className="w-full px-4 py-2 rounded-xl bg-brand-input border border-brand-border focus:ring-2 focus:ring-brand-accent outline-none"
          placeholder="Contoh: Budi & Sinta Wedding"
        />
      </div>
      <PortfolioCategoryField
        categories={portfolioCategories}
        value={newPortfolio.category}
        customValue={newPortfolio.customCategory}
        isCustom={newPortfolio.isCustomCategory}
        label="Kategori / Layanan"
        onValueChange={category => setNewPortfolio(current => ({ ...current, category }))}
        onCustomValueChange={customCategory => setNewPortfolio(current => ({ ...current, customCategory }))}
        onCustomModeChange={isCustomCategory => setNewPortfolio(current => ({ ...current, isCustomCategory }))}
      />
      <div>
        <label className="block text-sm font-medium text-brand-text-secondary mb-1">Link Video YouTube (Opsional)</label>
        <input
          type="text"
          value={newPortfolio.youtube_url}
          onChange={e => setNewPortfolio({ ...newPortfolio, youtube_url: e.target.value })}
          className="w-full px-4 py-2 rounded-xl bg-brand-input border border-brand-border focus:ring-2 focus:ring-brand-accent outline-none"
          placeholder="Contoh: https://www.youtube.com/watch?v=..."
        />
      </div>
      <div className="space-y-3">
        <div className="flex items-center justify-between gap-3">
          <span className="text-sm font-medium text-brand-text-secondary">
            Foto Portofolio ({newPortfolioImages.length})
          </span>
          <label
            className={`cursor-pointer inline-flex items-center gap-2 text-xs font-semibold px-3 py-2 bg-brand-input border border-brand-border rounded-lg hover:bg-brand-border transition-colors ${isCreatingPortfolio ? 'opacity-50 pointer-events-none' : ''}`}
          >
            <UploadCloudIcon className="w-4 h-4" />
            Pilih Foto
            <input
              type="file"
              accept="image/*"
              multiple
              className="hidden"
              onChange={onSelectImages}
              disabled={isCreatingPortfolio}
            />
          </label>
        </div>

        {newPortfolioImages.length > 0 ? (
          <div className="vendor-gallery-scroll grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 gap-2 max-h-48 overflow-y-auto p-1">
            {newPortfolioImages.map(({ file, previewUrl }) => (
              <div key={previewUrl} className="relative aspect-square rounded-lg overflow-hidden group border border-brand-border">
                <img src={previewUrl} alt={file.name} className="w-full h-full object-cover" loading="lazy" decoding="async" />
                <button
                  type="button"
                  onClick={() => onRemoveImage(previewUrl)}
                  disabled={isCreatingPortfolio}
                  aria-label={`Hapus ${file.name} dari pilihan foto`}
                  className="absolute top-1 right-1 p-1 bg-red-600 text-white rounded-md opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity disabled:opacity-50"
                >
                  <XIcon className="w-3 h-3" />
                </button>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-5 border-2 border-dashed border-brand-border rounded-xl text-brand-text-secondary text-sm">
            Belum ada foto dipilih
          </div>
        )}

        {isUploadingNewPortfolioImages && (
          <div className="space-y-2" role="status" aria-live="polite">
            <div className="flex items-center justify-between text-xs text-brand-text-secondary">
              <span className="inline-flex items-center gap-2">
                <span className="w-3.5 h-3.5 border-2 border-brand-accent border-t-transparent rounded-full animate-spin" aria-hidden="true" />
                Mengunggah foto...
              </span>
              <span>{newPortfolioUploadProgress}%</span>
            </div>
            <div
              className="h-2 overflow-hidden rounded-full bg-brand-input"
              role="progressbar"
              aria-label="Progres upload foto"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={newPortfolioUploadProgress}
            >
              <div
                className="h-full bg-brand-accent transition-all duration-300"
                style={{ width: `${newPortfolioUploadProgress}%` }}
              />
            </div>
          </div>
        )}
      </div>
      <div className="flex gap-3 pt-4 border-t border-brand-border">
        <button
          type="button"
          onClick={onClose}
          disabled={isCreatingPortfolio}
          className="flex-1 px-4 py-2 bg-gray-100 hover:bg-gray-200 rounded-xl font-semibold disabled:opacity-50"
        >
          Batal
        </button>
        <button
          type="submit"
          disabled={isCreatingPortfolio}
          className="flex-1 px-4 py-2 bg-brand-accent text-white hover:bg-brand-accent/90 rounded-xl font-semibold disabled:opacity-50"
        >
          {isUploadingNewPortfolioImages
            ? `Mengunggah ${newPortfolioUploadProgress}%`
            : isCreatingPortfolio
              ? 'Menyimpan...'
              : 'Buat Portofolio'}
        </button>
      </div>
    </form>
  </Modal>
);

export default CreatePortfolioModal;
