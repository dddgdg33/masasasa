import React from 'react';
import { Gallery } from '../../../../types';
import Modal from '../../../../shared/ui/Modal';
import GalleryDraftImagePicker from './GalleryDraftImagePicker';
import {
    BOOKING_LINKS_BY_REGION,
    GalleryFormDraft,
    getSelectedRegionValue,
} from '../../hooks/useGalleryUploadManager';

interface GalleryCreateEditModalsProps {
    isCreateModalOpen: boolean;
    onCloseCreateModal: () => void;
    newGallery: GalleryFormDraft;
    setNewGallery: React.Dispatch<React.SetStateAction<GalleryFormDraft>>;
    createImageFiles: File[];
    onAddCreateImageFiles: (files: File[]) => void;
    onRemoveCreateImageFile: (index: number) => void;
    onNewBookingLinkSelect: (regionValue: string) => void;
    onCreateGallery: (e: React.FormEvent) => void;

    isEditModalOpen: boolean;
    onCloseEditModal: () => void;
    selectedGallery: Gallery | null;
    editGallery: GalleryFormDraft;
    setEditGallery: React.Dispatch<React.SetStateAction<GalleryFormDraft>>;
    editImageFiles: File[];
    onAddEditImageFiles: (files: File[]) => void;
    onRemoveEditImageFile: (index: number) => void;
    onBookingLinkSelect: (regionValue: string) => void;
    onEditGallery: (e: React.FormEvent) => void;

    isSubmitting: boolean;
    isUploadingDraftImages: boolean;
    draftImageUploadProgress: number;
    imageRatios: Record<string, number>;
    isAllPhotosOpen: boolean;
    onToggleAllPhotos: () => void;
    onImageLoad: (imageId: string, event: React.SyntheticEvent<HTMLImageElement>) => void;
    onMoveGalleryImage: (galleryId: string, imageId: string, direction: 'up' | 'down') => void;
    onDeleteGalleryImage: (galleryId: string, imageId: string) => void;

    pdfDisplayName: string;
    onPdfDisplayNameChange: (value: string) => void;
    selectedPdfFile: File | null;
    onPdfFileSelect: (e: React.ChangeEvent<HTMLInputElement>) => void;
    onClearSelectedPdf: () => void;
    onUploadPdf: () => void;
}

const GalleryFormModals: React.FC<GalleryCreateEditModalsProps> = ({
    isCreateModalOpen,
    onCloseCreateModal,
    newGallery,
    setNewGallery,
    createImageFiles,
    onAddCreateImageFiles,
    onRemoveCreateImageFile,
    onNewBookingLinkSelect,
    onCreateGallery,
    isEditModalOpen,
    onCloseEditModal,
    selectedGallery,
    editGallery,
    setEditGallery,
    editImageFiles,
    onAddEditImageFiles,
    onRemoveEditImageFile,
    onBookingLinkSelect,
    onEditGallery,
    isSubmitting,
    isUploadingDraftImages,
    draftImageUploadProgress,
    imageRatios,
    isAllPhotosOpen,
    onToggleAllPhotos,
    onImageLoad,
    onMoveGalleryImage,
    onDeleteGalleryImage,
    pdfDisplayName,
    onPdfDisplayNameChange,
    selectedPdfFile,
    onPdfFileSelect,
    onClearSelectedPdf,
    onUploadPdf,
}) => (
    <>
        {/* Create Gallery Modal */}
        <Modal
            isOpen={isCreateModalOpen}
            onClose={onCloseCreateModal}
            title="Buat Pricelist Baru"
        >
            <form onSubmit={onCreateGallery} className="space-y-5 p-1">
                <div className="input-group">
                    <input
                        type="text"
                        id="newTitle"
                        value={newGallery.title}
                        onChange={(e) => setNewGallery(prev => ({ ...prev, title: e.target.value }))}
                        className="input-field"
                        placeholder=" "
                        required
                    />
                    <label htmlFor="newTitle" className="input-label">Judul Pricelist</label>
                </div>

                <div className="input-group">
                    <input
                        type="text"
                        id="newRegion"
                        value={newGallery.region}
                        onChange={(e) => setNewGallery(prev => ({ ...prev, region: e.target.value }))}
                        className="input-field"
                        placeholder=" "
                        required
                    />
                    <label htmlFor="newRegion" className="input-label">Daerah/Tempat (cth: Jakarta)</label>
                </div>

                <div className="input-group">
                    <textarea
                        id="newDesc"
                        value={newGallery.description}
                        onChange={(e) => setNewGallery(prev => ({ ...prev, description: e.target.value }))}
                        className="input-field"
                        rows={3}
                        placeholder=" "
                    />
                    <label htmlFor="newDesc" className="input-label">Deskripsi Opsional</label>
                </div>

                <div className="input-group">
                    <label htmlFor="newLinkSelect" className="input-label">Tautan Booking &amp; Paket per Wilayah</label>
                    <select
                        id="newLinkSelect"
                        value={getSelectedRegionValue(newGallery.booking_link)}
                        onChange={(e) => onNewBookingLinkSelect(e.target.value)}
                        className="input-field"
                    >
                        {BOOKING_LINKS_BY_REGION.map(option => (
                            <option key={option.value} value={option.value}>
                                {option.label}
                            </option>
                        ))}
                    </select>
                    <p className="text-[10px] text-brand-text-secondary mt-1 pl-1">Pilih wilayah untuk otomatis mengisi tautan booking di bawah.</p>
                </div>

                <div className="input-group">
                    <input
                        type="url"
                        id="newLink"
                        value={newGallery.booking_link}
                        onChange={(e) => setNewGallery(prev => ({ ...prev, booking_link: e.target.value }))}
                        className="input-field"
                        placeholder=" "
                    />
                    <label htmlFor="newLink" className="input-label">Tautan Booking (opsional)</label>
                    <p className="text-[10px] text-brand-text-secondary mt-1 pl-1">Jika diisi, tombol Booking di halaman Pricelist akan dialihkan ke tautan ini.</p>
                </div>

                <div className="flex items-center p-3 rounded-xl border border-brand-border/50 bg-brand-bg/50">
                    <input
                        type="checkbox"
                        id="is_public"
                        checked={newGallery.is_public}
                        onChange={(e) => setNewGallery(prev => ({ ...prev, is_public: e.target.checked }))}
                        className="h-4 w-4 rounded border-brand-border text-brand-accent focus:ring-brand-accent focus:ring-offset-brand-surface"
                    />
                    <label htmlFor="is_public" className="ml-3 text-sm font-medium text-brand-text-light cursor-pointer select-none">
                        Buat Pricelist publik (dapat diakses pengantin)
                    </label>
                </div>

                <GalleryDraftImagePicker
                    inputId="new-gallery-images"
                    files={createImageFiles}
                    onFilesSelected={onAddCreateImageFiles}
                    onRemoveFile={onRemoveCreateImageFile}
                    disabled={isSubmitting}
                    isUploading={isUploadingDraftImages}
                    progress={draftImageUploadProgress}
                />

                <div className="flex gap-3 pt-6 border-t border-brand-border/50 sticky bottom-0 bg-brand-surface">
                    <button
                        type="button"
                        onClick={onCloseCreateModal}
                        disabled={isSubmitting}
                        className="flex-1 button-secondary"
                    >
                        Batal
                    </button>
                    <button
                        type="submit"
                        disabled={isSubmitting}
                        className="flex-1 button-primary"
                    >
                        {isUploadingDraftImages ? `Mengunggah foto ${draftImageUploadProgress}%` : isSubmitting ? 'Menyimpan...' : 'Buat Pricelist'}
                    </button>
                </div>
            </form>
        </Modal>

        {/* Edit Gallery Modal */}
        <Modal
            isOpen={isEditModalOpen}
            onClose={onCloseEditModal}
            title="Edit Pricelist"
        >
            <form onSubmit={onEditGallery} className="space-y-5 p-1">
                <div className="input-group">
                    <input
                        type="text"
                        id="editTitle"
                        value={editGallery.title}
                        onChange={(e) => setEditGallery(prev => ({ ...prev, title: e.target.value }))}
                        className="input-field"
                        placeholder=" "
                        required
                    />
                    <label htmlFor="editTitle" className="input-label">Judul Pricelist</label>
                </div>

                <div className="input-group">
                    <input
                        type="text"
                        id="editRegion"
                        value={editGallery.region}
                        onChange={(e) => setEditGallery(prev => ({ ...prev, region: e.target.value }))}
                        className="input-field"
                        placeholder=" "
                        required
                    />
                    <label htmlFor="editRegion" className="input-label">Daerah/Tempat</label>
                </div>

                <div className="input-group">
                    <textarea
                        id="editDesc"
                        value={editGallery.description}
                        onChange={(e) => setEditGallery(prev => ({ ...prev, description: e.target.value }))}
                        className="input-field"
                        rows={3}
                        placeholder=" "
                    />
                    <label htmlFor="editDesc" className="input-label">Deskripsi Opsional</label>
                </div>

                <div className="input-group">
                    <label htmlFor="editLinkSelect" className="input-label">Tautan Booking &amp; Paket per Wilayah</label>
                    <select
                        id="editLinkSelect"
                        value={getSelectedRegionValue(editGallery.booking_link)}
                        onChange={(e) => onBookingLinkSelect(e.target.value)}
                        className="input-field"
                    >
                        {BOOKING_LINKS_BY_REGION.map(option => (
                            <option key={option.value} value={option.value}>
                                {option.label}
                            </option>
                        ))}
                    </select>
                    <p className="text-[10px] text-brand-text-secondary mt-1 pl-1">Pilih wilayah untuk otomatis mengisi tautan booking di bawah.</p>
                </div>

                <div className="input-group">
                    <input
                        type="url"
                        id="editLink"
                        value={editGallery.booking_link}
                        onChange={(e) => setEditGallery(prev => ({ ...prev, booking_link: e.target.value }))}
                        className="input-field"
                        placeholder=" "
                    />
                    <label htmlFor="editLink" className="input-label">Tautan Booking (opsional)</label>
                    <p className="text-[10px] text-brand-text-secondary mt-1 pl-1">Kosongkan untuk memakai tautan booking default berdasarkan wilayah.</p>
                </div>

                <div className="flex items-center p-3 rounded-xl border border-brand-border/50 bg-brand-bg/50">
                    <input
                        type="checkbox"
                        id="edit_is_public"
                        checked={editGallery.is_public}
                        onChange={(e) => setEditGallery(prev => ({ ...prev, is_public: e.target.checked }))}
                        className="h-4 w-4 rounded border-brand-border text-brand-accent focus:ring-brand-accent focus:ring-offset-brand-surface"
                    />
                    <label htmlFor="edit_is_public" className="ml-3 text-sm font-medium text-brand-text-light cursor-pointer select-none">
                        Buat Pricelist publik (dapat diakses pengantin)
                    </label>
                </div>

                <GalleryDraftImagePicker
                    inputId="edit-gallery-images"
                    files={editImageFiles}
                    onFilesSelected={onAddEditImageFiles}
                    onRemoveFile={onRemoveEditImageFile}
                    disabled={isSubmitting}
                    isUploading={isUploadingDraftImages}
                    progress={draftImageUploadProgress}
                />

                {selectedGallery && (
                    <div className="space-y-4">
                        <section className="space-y-3 rounded-2xl border border-brand-border/50 bg-brand-bg/30 p-3 sm:p-4">
                            <div className="flex items-center justify-between gap-3">
                                <h4 className="text-sm font-semibold text-brand-text-light">Foto Saat Ini</h4>
                                <span className="text-xs text-brand-text-secondary">{selectedGallery.images.length} foto</span>
                            </div>

                            {selectedGallery.images.length > 0 ? (
                                <>
                                    <div className="vendor-gallery-scroll grid max-h-[45vh] grid-cols-3 gap-2 overflow-y-auto p-1 sm:grid-cols-4">
                                        {(isAllPhotosOpen ? selectedGallery.images : selectedGallery.images.slice(0, 6)).map((image, index) => {
                                            const ratio = imageRatios[image.id] || 1;
                                            const actualIndex = selectedGallery.images.findIndex(item => item.id === image.id);
                                            return (
                                                <div key={image.id || index} className="group relative">
                                                    <img
                                                        src={image.url}
                                                        alt={`${selectedGallery.title} ${actualIndex + 1}`}
                                                        onLoad={(event) => onImageLoad(image.id, event)}
                                                        className="h-auto w-full rounded-xl border border-brand-border/50 bg-brand-surface object-contain"
                                                        loading="lazy"
                                                        decoding="async"
                                                        style={{ aspectRatio: `${ratio}` }}
                                                    />
                                                    <div className="absolute bottom-2 right-2 flex gap-1">
                                                        <button
                                                            type="button"
                                                            onClick={() => onMoveGalleryImage(selectedGallery.id, image.id, 'up')}
                                                            disabled={actualIndex === 0 || isSubmitting}
                                                            className="flex h-7 w-7 items-center justify-center rounded-full border border-white/80 bg-white/90 text-xs font-bold text-brand-text-primary shadow-sm disabled:opacity-40"
                                                            aria-label={`Geser foto ${actualIndex + 1} ke atas`}
                                                        >
                                                            ↑
                                                        </button>
                                                        <button
                                                            type="button"
                                                            onClick={() => onMoveGalleryImage(selectedGallery.id, image.id, 'down')}
                                                            disabled={actualIndex === selectedGallery.images.length - 1 || isSubmitting}
                                                            className="flex h-7 w-7 items-center justify-center rounded-full border border-white/80 bg-white/90 text-xs font-bold text-brand-text-primary shadow-sm disabled:opacity-40"
                                                            aria-label={`Geser foto ${actualIndex + 1} ke bawah`}
                                                        >
                                                            ↓
                                                        </button>
                                                    </div>
                                                    <button
                                                        type="button"
                                                        onClick={() => onDeleteGalleryImage(selectedGallery.id, image.id)}
                                                        disabled={isSubmitting}
                                                        className="absolute -right-1 -top-1 z-10 flex h-7 w-7 items-center justify-center rounded-full border border-red-200 bg-white text-sm font-bold text-red-600 shadow-md disabled:opacity-50"
                                                        title="Hapus gambar"
                                                        aria-label={`Hapus foto ${actualIndex + 1}`}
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
                                            className="w-full rounded-xl border border-brand-accent/25 bg-brand-accent/5 px-3 py-2 text-sm font-semibold text-brand-accent"
                                        >
                                            {isAllPhotosOpen ? 'Tutup Semua Foto' : `Lihat Semua Foto (${selectedGallery.images.length})`}
                                        </button>
                                    )}
                                </>
                            ) : (
                                <div className="rounded-xl border border-dashed border-brand-border/60 bg-brand-surface px-3 py-4 text-center text-xs text-brand-text-secondary">
                                    Belum ada foto pada pricelist ini.
                                </div>
                            )}
                        </section>

                        <section className="space-y-3 rounded-2xl border border-brand-border/50 bg-brand-surface/80 p-3 sm:p-4">
                            <div className="flex items-center justify-between gap-3">
                                <div>
                                    <h4 className="text-sm font-semibold text-brand-text-light">PDF Pricelist</h4>
                                    <p className="mt-0.5 text-xs text-brand-text-secondary">Lampiran PDF untuk halaman publik.</p>
                                </div>
                                {selectedGallery.pdf_url && (
                                    <a href={selectedGallery.pdf_url} target="_blank" rel="noopener noreferrer" className="text-xs font-medium text-brand-accent underline underline-offset-2">
                                        Lihat PDF
                                    </a>
                                )}
                            </div>
                            <label htmlFor="edit-pdf-display-name" className="block text-xs font-medium text-brand-text-secondary">
                                Nama PDF di Halaman Publik
                            </label>
                            <div className="flex items-center gap-2">
                                <input
                                    id="edit-pdf-display-name"
                                    type="text"
                                    value={pdfDisplayName}
                                    onChange={event => onPdfDisplayNameChange(event.target.value)}
                                    className="input-field min-w-0 flex-1"
                                    placeholder="Nama PDF"
                                />
                                <input id="edit-pdf-upload" type="file" accept=".pdf,application/pdf" onChange={onPdfFileSelect} className="hidden" />
                                <label htmlFor="edit-pdf-upload" className="inline-flex cursor-pointer items-center justify-center rounded-lg border border-brand-border bg-brand-surface px-3 py-2 text-xs font-semibold text-brand-text-light hover:border-brand-accent">
                                    {selectedPdfFile ? 'Ganti PDF' : 'Pilih PDF'}
                                </label>
                            </div>
                            {selectedPdfFile && (
                                <div className="flex items-center justify-between gap-3 text-xs text-brand-text-secondary">
                                    <span className="truncate">{selectedPdfFile.name}</span>
                                    <button
                                        type="button"
                                        onClick={onClearSelectedPdf}
                                        className="shrink-0 text-brand-danger hover:underline"
                                    >
                                        Hapus pilihan
                                    </button>
                                </div>
                            )}
                            <button
                                type="button"
                                onClick={onUploadPdf}
                                disabled={!selectedPdfFile || isSubmitting}
                                className="button-primary w-full !py-2.5 !text-sm font-semibold"
                            >
                                {isSubmitting && selectedPdfFile ? 'Mengunggah PDF...' : 'Upload PDF'}
                            </button>
                        </section>
                        <p className="text-xs text-brand-text-secondary">PDF maksimal 5 MB. Gambar maksimal 10 MB per file (JPG, PNG, WebP).</p>
                    </div>
                )}

                <div className="flex gap-3 pt-6 border-t border-brand-border/50 sticky bottom-0 bg-brand-surface">
                    <button
                        type="button"
                        onClick={onCloseEditModal}
                        disabled={isSubmitting}
                        className="flex-1 button-secondary"
                    >
                        Batal
                    </button>
                    <button
                        type="submit"
                        disabled={isSubmitting}
                        className="flex-1 button-primary"
                    >
                        {isUploadingDraftImages ? `Mengunggah foto ${draftImageUploadProgress}%` : isSubmitting ? 'Menyimpan...' : 'Simpan Perubahan'}
                    </button>
                </div>
            </form>
        </Modal>
    </>
);

export default GalleryFormModals;
