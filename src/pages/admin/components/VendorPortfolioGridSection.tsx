import React from 'react';
import { CameraIcon, PencilIcon, PlusIcon, TrashIcon } from 'lucide-react';
import { VendorPortfolio } from '../../../types';

interface VendorPortfolioGridSectionProps {
  portfolios: VendorPortfolio[];
  uploadingPortfolioId: string | null;
  onOpenCreateModal: () => void;
  onUploadCover: (e: React.ChangeEvent<HTMLInputElement>, id: string) => void;
  onUploadImages: (e: React.ChangeEvent<HTMLInputElement>, id: string) => void;
  onEditPortfolio: (portfolio: VendorPortfolio) => void;
  onDeletePortfolio: (id: string) => void;
}

const VendorPortfolioGridSection: React.FC<VendorPortfolioGridSectionProps> = ({
  portfolios,
  uploadingPortfolioId,
  onOpenCreateModal,
  onUploadCover,
  onUploadImages,
  onEditPortfolio,
  onDeletePortfolio,
}) => (
  <div className="bg-brand-surface border border-brand-border rounded-2xl p-6 space-y-6">
    <div className="flex flex-col items-start gap-3 border-b border-brand-border pb-4 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <h2 className="text-lg font-bold text-brand-text-primary">Portofolio Acara</h2>
        <p className="text-sm text-brand-text-secondary mt-0.5">{portfolios.length} portofolio</p>
      </div>
      <button
        onClick={onOpenCreateModal}
        className="flex items-center gap-2 px-4 py-2 bg-brand-accent text-white rounded-lg font-semibold hover:bg-brand-accent/90 transition-colors"
      >
        <PlusIcon className="w-4 h-4" />
        Tambah Portofolio
      </button>
    </div>

    {portfolios.length > 0 ? (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {portfolios.map(portfolio => (
          <div key={portfolio.id} className="border border-brand-border rounded-xl overflow-hidden shadow-sm flex flex-col group">
            <div className="aspect-video bg-gray-100 relative overflow-hidden">
              {portfolio.cover_image_url ? (
                <img
                  src={portfolio.cover_image_url}
                  alt="Cover"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  loading="lazy"
                  decoding="async"
                />
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center text-gray-400">
                  <CameraIcon className="w-8 h-8 mb-2 opacity-40" />
                  <span className="text-xs">No Cover</span>
                </div>
              )}
              <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center gap-2">
                <label className="cursor-pointer bg-white/20 hover:bg-white/30 backdrop-blur-md text-white px-3 py-1.5 rounded-full text-xs font-medium">
                  {uploadingPortfolioId === portfolio.id ? 'Mengunggah...' : 'Ganti Cover'}
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={e => onUploadCover(e, portfolio.id)}
                    disabled={uploadingPortfolioId === portfolio.id}
                  />
                </label>
              </div>
            </div>

            <div className="p-4 flex-grow flex flex-col">
              <div className="flex justify-between items-start mb-3">
                <div className="min-w-0 flex-1">
                  <h3 className="font-bold text-brand-text-primary line-clamp-1">{portfolio.title}</h3>
                  <span className="inline-block px-2 py-0.5 bg-brand-accent/10 text-brand-accent text-xs font-semibold rounded-md mt-1">
                    {portfolio.category}
                  </span>
                </div>
              </div>

              <div className="mt-auto flex gap-2">
                <label className="flex-1 cursor-pointer text-center bg-gray-50 hover:bg-gray-100 border border-gray-200 text-gray-700 py-1.5 rounded-lg text-xs font-medium transition-colors">
                  {uploadingPortfolioId === portfolio.id ? 'Uploading...' : `Upload Foto (${portfolio.images?.length || 0})`}
                  <input
                    type="file"
                    accept="image/*"
                    multiple
                    className="hidden"
                    onChange={e => onUploadImages(e, portfolio.id)}
                    disabled={uploadingPortfolioId === portfolio.id}
                  />
                </label>
                <button
                  onClick={() => onEditPortfolio(portfolio)}
                  className="px-3 py-1.5 bg-blue-50 hover:bg-blue-100 border border-blue-200 text-blue-700 rounded-lg text-xs font-medium transition-colors flex items-center gap-1"
                >
                  <PencilIcon className="w-3 h-3" /> Edit
                </button>
                <button
                  onClick={() => onDeletePortfolio(portfolio.id)}
                  className="px-3 py-1.5 bg-red-50 hover:bg-red-100 border border-red-200 text-red-600 rounded-lg text-xs font-medium transition-colors"
                >
                  <TrashIcon className="w-3 h-3" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    ) : (
      <div className="text-center py-12 text-brand-text-secondary border-2 border-dashed border-brand-border rounded-xl">
        <CameraIcon className="w-10 h-10 mx-auto mb-3 opacity-30" />
        <p className="font-medium">Belum ada portofolio.</p>
        <p className="text-sm mt-1">Klik "Tambah Portofolio" untuk mulai.</p>
      </div>
    )}
  </div>
);

export default VendorPortfolioGridSection;
