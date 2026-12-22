import React, { useState } from 'react';
import { ArrowDownIcon, ArrowUpIcon, TrashIcon, UploadIcon } from '../../../constants';

interface PriceListGalleryUploaderProps {
    images: string[];
    uploading: boolean;
    disabled: boolean;
    onFilesSelected: (files: File[]) => void;
    onRemove: (url: string) => void;
    onReorder: (from: number, to: number) => void;
}

const PRICE_LIST_GALLERY_LIMIT = 20;

const PriceListGalleryUploader: React.FC<PriceListGalleryUploaderProps> = ({
    images,
    uploading,
    disabled,
    onFilesSelected,
    onRemove,
    onReorder,
}) => {
    const [dragIndex, setDragIndex] = useState<number | null>(null);
    const [overIndex, setOverIndex] = useState<number | null>(null);
    const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});
    const isFull = images.length >= PRICE_LIST_GALLERY_LIMIT;
    const isLocked = disabled || uploading;

    const resetDrag = () => {
        setDragIndex(null);
        setOverIndex(null);
    };

    return (
        <section className="rounded-2xl border border-brand-accent/25 bg-white p-4 shadow-sm sm:p-5 md:p-6">
            <div className="mb-3 flex flex-wrap items-start justify-between gap-3 border-b border-brand-accent/25 pb-3">
                <div>
                    <h3 className="text-sm font-semibold text-brand-text-primary md:text-lg">Foto Pricelist</h3>
                    <p className="mt-1 text-[11px] leading-relaxed text-brand-text-secondary md:text-xs">
                        Foto ini tampil berurutan di bagian Pricelist halaman publik. Geser foto untuk mengubah urutan, atau pakai tombol panah.
                    </p>
                </div>
                <div className="flex items-center gap-2">
                    <span className="text-[11px] font-semibold text-brand-accent">
                        {images.length} / {PRICE_LIST_GALLERY_LIMIT} foto
                    </span>
                    <label
                        className={`inline-flex h-11 cursor-pointer items-center gap-2 rounded-lg border border-brand-accent/30 bg-brand-accent/5 px-3 text-xs font-semibold text-brand-accent transition-colors hover:bg-brand-accent/15 ${
                            isLocked || isFull ? 'pointer-events-none opacity-50' : ''
                        }`}
                    >
                        {uploading ? <UploadIcon className="h-4 w-4 animate-pulse" aria-hidden="true" /> : <UploadIcon className="h-4 w-4" aria-hidden="true" />}
                        {uploading ? 'Mengunggah...' : 'Tambah Foto'}
                        <input
                            id="price-list-gallery-upload"
                            type="file"
                            multiple
                            accept="image/jpeg,image/png,image/webp"
                            className="hidden"
                            disabled={isLocked || isFull}
                            onChange={(event) => {
                                onFilesSelected(Array.from(event.target.files || []));
                                event.target.value = '';
                            }}
                        />
                    </label>
                </div>
            </div>

            {images.length === 0 ? (
                <div className="rounded-xl border border-dashed border-brand-border bg-brand-bg/40 px-4 py-8 text-center text-xs text-brand-text-secondary">
                    Belum ada foto pricelist. Tambahkan foto untuk ditampilkan di halaman publik.
                </div>
            ) : (
                <ul className="vendor-gallery-scroll grid max-h-[28rem] grid-cols-1 gap-3 overflow-y-auto p-1 sm:grid-cols-2 lg:grid-cols-3">
                    {images.map((image, index) => (
                        <li
                            key={`${image}-${index}`}
                            draggable={!isLocked}
                            onDragStart={() => setDragIndex(index)}
                            onDragOver={(event) => {
                                event.preventDefault();
                                setOverIndex(index);
                            }}
                            onDrop={(event) => {
                                event.preventDefault();
                                if (dragIndex !== null && dragIndex !== index) onReorder(dragIndex, index);
                                resetDrag();
                            }}
                            onDragEnd={resetDrag}
                            aria-label={`Foto pricelist ${index + 1}`}
                            className={`relative overflow-hidden rounded-xl border bg-brand-bg/50 p-2 transition-opacity ${
                                dragIndex === index ? 'opacity-40' : 'opacity-100'
                            } ${overIndex === index && dragIndex !== index ? 'border-brand-accent ring-2 ring-brand-accent/40' : 'border-brand-border/60'}`}
                        >
                            <div className="relative flex h-40 items-center justify-center overflow-hidden rounded-lg bg-brand-bg">
                                {failedImages[image] ? (
                                    <div className="px-2 text-center text-[10px] text-brand-text-secondary">
                                        Gambar tidak dapat dimuat.
                                    </div>
                                ) : (
                                    <img
                                        src={image}
                                        alt={`Foto pricelist ${index + 1}`}
                                        className="h-full w-full object-contain"
                                        loading="lazy"
                                        decoding="async"
                                        draggable={false}
                                        onError={() => setFailedImages(prev => ({ ...prev, [image]: true }))}
                                    />
                                )}
                                <span className="absolute left-2 top-2 rounded-md bg-black/60 px-2 py-0.5 text-[10px] font-semibold text-white">
                                    {index + 1}
                                </span>
                            </div>
                            <div className="mt-2 flex items-center justify-end gap-1">
                                <button
                                    type="button"
                                    onClick={() => onReorder(index, index - 1)}
                                    disabled={isLocked || index === 0}
                                    aria-label={`Geser foto ${index + 1} ke atas`}
                                    className="flex h-11 w-11 items-center justify-center rounded-lg border border-brand-border text-brand-text-primary transition-colors hover:bg-brand-accent/10 disabled:cursor-not-allowed disabled:opacity-40"
                                >
                                    <ArrowUpIcon className="h-4 w-4" aria-hidden="true" />
                                </button>
                                <button
                                    type="button"
                                    onClick={() => onReorder(index, index + 1)}
                                    disabled={isLocked || index === images.length - 1}
                                    aria-label={`Geser foto ${index + 1} ke bawah`}
                                    className="flex h-11 w-11 items-center justify-center rounded-lg border border-brand-border text-brand-text-primary transition-colors hover:bg-brand-accent/10 disabled:cursor-not-allowed disabled:opacity-40"
                                >
                                    <ArrowDownIcon className="h-4 w-4" aria-hidden="true" />
                                </button>
                                <button
                                    type="button"
                                    onClick={() => onRemove(image)}
                                    disabled={isLocked}
                                    aria-label={`Hapus foto pricelist ${index + 1}`}
                                    className="flex h-11 w-11 items-center justify-center rounded-lg border border-red-200 text-red-600 transition-colors hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-40"
                                >
                                    <TrashIcon className="h-4 w-4" aria-hidden="true" />
                                </button>
                            </div>
                        </li>
                    ))}
                </ul>
            )}

            {uploading && (
                <p className="mt-3 text-xs text-brand-accent" role="status" aria-live="polite">
                    Mengunggah foto pricelist. Harap tunggu.
                </p>
            )}
        </section>
    );
};

export default PriceListGalleryUploader;
