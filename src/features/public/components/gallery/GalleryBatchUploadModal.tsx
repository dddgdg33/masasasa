import React from 'react';
import { Gallery } from '../../../../types';
import Modal from '../../../../shared/ui/Modal';

interface GalleryBatchUploadModalProps {
    isOpen: boolean;
    onClose: () => void;
    selectedGallery: Gallery | null;
    isSubmitting: boolean;
    imageRatios: Record<string, number>;
    isAllPhotosOpen: boolean;
    onToggleAllPhotos: () => void;
    onImageLoad: (imageId: string, event: React.SyntheticEvent<HTMLImageElement>) => void;
    onMoveGalleryImage: (galleryId: string, imageId: string, direction: 'up' | 'down') => void;
    onDeleteGalleryImage: (galleryId: string, imageId: string) => void;
    selectedFiles: File[];
    onResetSelectedFiles: () => void;
    onFileSelect: (e: React.ChangeEvent<HTMLInputElement>) => void;
    onUploadImages: () => void;
    pdfDisplayName: string;
    onPdfDisplayNameChange: (value: string) => void;
    selectedPdfFile: File | null;
    onPdfFileSelect: (e: React.ChangeEvent<HTMLInputElement>) => void;
    onClearSelectedPdf: () => void;
    onUploadPdf: () => void;
    uploadProgress: number;
}

const GalleryBatchUploadModal: React.FC<GalleryBatchUploadModalProps> = ({
    isOpen,
    onClose,
    selectedGallery,
    isSubmitting,
    imageRatios,
    isAllPhotosOpen,
    onToggleAllPhotos,
    onImageLoad,
    onMoveGalleryImage,
    onDeleteGalleryImage,
    selectedFiles,
    onResetSelectedFiles,
    onFileSelect,
    onUploadImages,
    pdfDisplayName,
    onPdfDisplayNameChange,
    selectedPdfFile,
    onPdfFileSelect,
    onClearSelectedPdf,
    onUploadPdf,
    uploadProgress,
}) => (
    <Modal
        isOpen={isOpen}
        onClose={onClose}
        title={selectedGallery ? `Edit Pricelist - ${selectedGallery.title}` : 'Edit Pricelist'}
    >
        <div className="space-y-5 p-1">
            <div className="rounded-2xl border border-brand-border/50 bg-brand-bg/40 p-3.5 sm:p-4 space-y-3">
                {selectedGallery && (
                    <div className="space-y-2.5">
                        <div className="flex items-center justify-between gap-3">
                            <h4 className="text-xs font-semibold uppercase tracking-[0.12em] text-brand-text-secondary/80">Foto Saat Ini</h4>
                            <span className="text-[10px] font-medium text-brand-text-secondary">{selectedGallery.images.length} foto</span>
                        </div>

                        {selectedGallery.images.length > 0 ? (
                            <>
                                <div className="grid grid-cols-3 gap-2">
                                    {(isAllPhotosOpen ? selectedGallery.images : selectedGallery.images.slice(0, 6)).map((image, index) => {
                                        const ratio = imageRatios[image.id] || 1;
                                        const isPortrait = ratio < 1;
                                        const actualIndex = selectedGallery.images.findIndex(img => img.id === image.id);

                                        return (
                                            <div key={image.id || index} className="relative group">
                                                <img
                                                    src={image.url}
                                                    alt={`${selectedGallery.title} ${actualIndex + 1}`}
                                                    onLoad={(event) => onImageLoad(image.id, event)}
                                                    className={`w-full rounded-xl border border-brand-border/50 bg-brand-surface ${isPortrait ? 'h-auto object-contain' : 'h-auto object-cover'}`}
                                                    loading="lazy"
                                                    decoding="async"
                                                    style={{ aspectRatio: `${ratio}` }}
                                                />

                                                <div className="absolute bottom-2 right-2 flex gap-1">
                                                    <button
                                                        type="button"
                                                        onClick={() => onMoveGalleryImage(selectedGallery.id, image.id, 'up')}
                                                        disabled={actualIndex === 0 || isSubmitting}
                                                        className="flex h-6 w-6 items-center justify-center rounded-full border border-white/80 bg-white/90 text-[10px] font-bold text-brand-text-primary shadow-sm transition hover:bg-brand-accent/10 disabled:cursor-not-allowed disabled:opacity-40"
                                                        title="Geser ke atas"
                                                        aria-label="Geser ke atas"
                                                    >
                                                        ↑
                                                    </button>
                                                    <button
                                                        type="button"
                                                        onClick={() => onMoveGalleryImage(selectedGallery.id, image.id, 'down')}
                                                        disabled={actualIndex === selectedGallery.images.length - 1 || isSubmitting}
                                                        className="flex h-6 w-6 items-center justify-center rounded-full border border-white/80 bg-white/90 text-[10px] font-bold text-brand-text-primary shadow-sm transition hover:bg-brand-accent/10 disabled:cursor-not-allowed disabled:opacity-40"
                                                        title="Geser ke bawah"
                                                        aria-label="Geser ke bawah"
                                                    >
                                                        ↓
                                                    </button>
                                                </div>

                                                <button
                                                    type="button"
                                                    onClick={() => onDeleteGalleryImage(selectedGallery.id, image.id)}
                                                    className="delete-image-button absolute -top-2 -right-2 z-10 flex h-7 w-7 items-center justify-center rounded-full border border-red-200 bg-white text-[10px] font-bold text-red-600 shadow-md transition hover:scale-105 hover:bg-red-50"
                                                    title="Hapus gambar"
                                                    aria-label="Hapus gambar"
                                                >
                                                    ×
                                                </button>
                                            </div>
                                        );
                                    })}
                                </div>

                                {selectedGallery.images.length > 6 && (
                                    <button
                                        type="button"
                                        onClick={onToggleAllPhotos}
                                        className="w-full rounded-xl border border-brand-accent/25 bg-brand-accent/5 px-3 py-2 text-sm font-semibold text-brand-accent transition hover:border-brand-accent hover:bg-brand-accent/10"
                                    >
                                        {isAllPhotosOpen ? 'Tutup Semua Foto' : `Lihat Semua Foto (${selectedGallery.images.length})`}
                                    </button>
                                )}
                            </>
                        ) : (
                            <div className="rounded-xl border border-dashed border-brand-border/60 bg-brand-surface px-3 py-3 text-xs text-brand-text-secondary">
                                Belum ada foto pada pricelist ini.
                            </div>
                        )}

                        <div className="pt-1 space-y-2.5">
                            <input
                                type="file"
                                multiple
                                accept="image/*"
                                onChange={onFileSelect}
                                className="hidden"
                                id="file-upload"
                            />
                            <label
                                htmlFor="file-upload"
                                className="inline-flex w-full cursor-pointer items-center justify-center rounded-xl border border-brand-accent/30 bg-gradient-to-r from-brand-accent/10 to-brand-accent/20 px-3 py-2.5 text-sm font-semibold text-brand-accent shadow-sm transition-all hover:border-brand-accent hover:shadow-md hover:scale-[1.01]"
                            >
                                Pilih Foto Baru
                            </label>

                            {selectedFiles.length > 0 && (
                                <div className="bg-brand-surface border border-brand-border/50 rounded-xl p-4">
                                    <div className="flex justify-between items-center mb-3">
                                        <h5 className="text-sm font-semibold text-brand-text-light flex items-center gap-2">
                                            <span className="w-6 h-6 rounded-full bg-brand-accent/10 flex items-center justify-center text-brand-accent text-[10px]">{selectedFiles.length}</span>
                                            File Siap Upload
                                        </h5>
                                        <button type="button" onClick={onResetSelectedFiles} className="text-xs text-brand-danger hover:underline font-medium">Reset</button>
                                    </div>
                                    <div className="max-h-40 overflow-y-auto space-y-2 pr-1 custom-scrollbar">
                                        {selectedFiles.map((file, index) => (
                                            <div key={index} className="flex justify-between items-center p-2 rounded-lg bg-brand-bg text-xs">
                                                <span className="truncate flex-grow text-brand-text-primary pr-3 font-medium">{file.name}</span>
                                                <span className="flex-shrink-0 text-brand-text-secondary">{(file.size / 1024 / 1024).toFixed(1)} MB</span>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}

                            <button
                                type="button"
                                onClick={onUploadImages}
                                disabled={selectedFiles.length === 0 || isSubmitting}
                                className="button-primary w-full !py-2.5 !text-sm font-semibold"
                            >
                                {isSubmitting ? 'Mengupload...' : 'Upload Gambar'}
                            </button>
                        </div>
                    </div>
                )}
            </div>

            <div className="rounded-2xl border border-brand-border/50 bg-brand-surface/80 p-3.5 sm:p-4 space-y-3">
                <div className="flex items-center justify-between gap-3">
                    <div className="min-w-0">
                        <h4 className="text-sm font-semibold text-brand-text-light">PDF Pricelist</h4>
                        <p className="text-[10px] sm:text-[11px] text-brand-text-secondary mt-0.5 leading-relaxed">
                            Lampiran PDF untuk pengunjung di halaman publik.
                        </p>
                    </div>
                    {selectedGallery?.pdf_url && (
                        <a
                            href={selectedGallery.pdf_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-[10px] sm:text-[11px] font-medium text-brand-accent underline underline-offset-2 whitespace-nowrap"
                        >
                            Lihat PDF
                        </a>
                    )}
                </div>

                <div className="space-y-2">
                    <label htmlFor="pdf-display-name" className="block text-[10px] font-semibold uppercase tracking-[0.14em] text-brand-text-secondary/80">
                        Nama PDF di Halaman Publik
                    </label>

                    <div className="flex items-center gap-2 rounded-xl border border-brand-border/60 bg-brand-bg/40 px-2 py-2 min-h-[42px]">
                        <input
                            id="pdf-display-name"
                            type="text"
                            value={pdfDisplayName}
                            onChange={(e) => onPdfDisplayNameChange(e.target.value)}
                            className="w-full bg-transparent text-sm text-brand-text-primary outline-none placeholder:text-brand-text-secondary/60"
                            placeholder="Masukkan nama PDF custom"
                        />

                        <input
                            type="file"
                            accept=".pdf,application/pdf"
                            onChange={onPdfFileSelect}
                            className="hidden"
                            id="pdf-upload"
                        />

                        <label
                            htmlFor="pdf-upload"
                            className="inline-flex cursor-pointer items-center justify-center rounded-lg border border-brand-border bg-brand-surface px-3 py-2 text-[11px] font-semibold text-brand-text-light hover:border-brand-accent hover:text-brand-accent transition-colors whitespace-nowrap"
                        >
                            {selectedPdfFile ? 'Ganti PDF' : 'Pilih PDF'}
                        </label>

                        {selectedPdfFile && (
                            <button
                                type="button"
                                onClick={onClearSelectedPdf}
                                className="text-[10px] font-medium text-brand-danger hover:opacity-80 whitespace-nowrap"
                            >
                                Reset
                            </button>
                        )}
                    </div>
                </div>

                <button
                    type="button"
                    onClick={onUploadPdf}
                    disabled={!selectedPdfFile || isSubmitting}
                    className="button-primary w-full !py-2.5 !text-sm font-semibold"
                >
                    {isSubmitting ? 'Mengupload PDF...' : 'Upload PDF'}
                </button>
            </div>

            <div className="rounded-2xl border border-brand-border/50 bg-brand-bg/20 p-2.5 sm:p-3">
                <p className="text-[10px] sm:text-[11px] text-brand-text-secondary leading-relaxed">
                    PDF maksimal 5 MB. Gambar maksimal 10 MB per file (JPG, PNG, WebP).
                </p>
            </div>

            {uploadProgress > 0 && uploadProgress < 100 && (
                <div className="bg-brand-surface rounded-xl p-4 border border-brand-border/50">
                    <div className="flex justify-between text-sm mb-2 font-medium">
                        <span className="text-brand-text-light flex items-center gap-2">
                            <div className="w-4 h-4 rounded-full border-2 border-brand-accent border-t-transparent animate-spin"></div>
                            Mengupload...
                        </span>
                        <span className="text-brand-accent">{uploadProgress}%</span>
                    </div>
                    <div className="w-full bg-brand-input rounded-full h-2.5 overflow-hidden">
                        <div
                            className="bg-brand-accent h-full rounded-full transition-all duration-300 relative"
                            style={{ width: `${uploadProgress}%` }}
                        >
                            <div className="absolute inset-0 bg-white/20 animate-pulse"></div>
                        </div>
                    </div>
                </div>
            )}

            <div className="flex gap-3 pt-4 border-t border-brand-border/50 sticky bottom-0 bg-brand-surface">
                <button
                    type="button"
                    onClick={onClose}
                    className="flex-1 button-secondary"
                >
                    Batal
                </button>
            </div>
        </div>
    </Modal>
);

export default GalleryBatchUploadModal;
