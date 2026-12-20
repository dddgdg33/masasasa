import React, { useEffect, useState } from 'react';
import { TrashIcon, UploadIcon } from '../../../../constants';

interface GalleryDraftImagePickerProps {
    inputId: string;
    files: File[];
    onFilesSelected: (files: File[]) => void;
    onRemoveFile: (index: number) => void;
    disabled: boolean;
    isUploading: boolean;
    progress: number;
}

const GalleryDraftImagePicker: React.FC<GalleryDraftImagePickerProps> = ({
    inputId,
    files,
    onFilesSelected,
    onRemoveFile,
    disabled,
    isUploading,
    progress,
}) => {
    const [previewUrls, setPreviewUrls] = useState<string[]>([]);

    useEffect(() => {
        const urls = files.map(file => URL.createObjectURL(file));
        setPreviewUrls(urls);
        return () => urls.forEach(url => URL.revokeObjectURL(url));
    }, [files]);

    return (
        <div className="space-y-3 rounded-xl border border-brand-border/50 bg-brand-bg/30 p-3">
            <div className="flex items-center justify-between gap-3">
                <span className="text-sm font-medium text-brand-text-light">Foto Pricelist ({files.length})</span>
                <label className={`inline-flex cursor-pointer items-center gap-2 rounded-lg border border-brand-accent/30 bg-brand-accent/5 px-3 py-2 text-xs font-semibold text-brand-accent transition-colors hover:bg-brand-accent/10 ${disabled ? 'pointer-events-none opacity-50' : ''}`}>
                    <UploadIcon className="h-4 w-4" />
                    Pilih Foto
                    <input
                        id={inputId}
                        type="file"
                        multiple
                        accept="image/*"
                        className="hidden"
                        disabled={disabled}
                        onChange={event => {
                            onFilesSelected(Array.from(event.target.files || []));
                            event.target.value = '';
                        }}
                    />
                </label>
            </div>

            {files.length > 0 ? (
                <div className="vendor-gallery-scroll grid max-h-48 grid-cols-3 gap-2 overflow-y-auto p-1 sm:grid-cols-4">
                    {files.map((file, index) => (
                        <div key={`${file.name}-${file.lastModified}-${index}`} className="group relative aspect-square overflow-hidden rounded-lg border border-brand-border">
                            {previewUrls[index] && <img src={previewUrls[index]} alt={file.name} className="h-full w-full object-cover" loading="lazy" decoding="async" />}
                            <button
                                type="button"
                                onClick={() => onRemoveFile(index)}
                                disabled={disabled}
                                aria-label={`Hapus ${file.name} dari pilihan foto`}
                                className="absolute right-1 top-1 rounded-md bg-red-600 p-1 text-white opacity-100 transition-opacity sm:opacity-0 sm:group-hover:opacity-100 disabled:opacity-50"
                            >
                                <TrashIcon className="h-3 w-3" />
                            </button>
                        </div>
                    ))}
                </div>
            ) : (
                <div className="rounded-lg border border-dashed border-brand-border px-3 py-4 text-center text-xs text-brand-text-secondary">
                    Belum ada foto dipilih
                </div>
            )}

            {isUploading && (
                <div className="space-y-2" role="status" aria-live="polite">
                    <div className="flex items-center justify-between text-xs text-brand-text-secondary">
                        <span className="inline-flex items-center gap-2">
                            <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-brand-accent border-t-transparent" aria-hidden="true" />
                            Mengunggah foto...
                        </span>
                        <span>{progress}%</span>
                    </div>
                    <div
                        className="h-2 overflow-hidden rounded-full bg-brand-input"
                        role="progressbar"
                        aria-label="Progres upload foto Pricelist"
                        aria-valuemin={0}
                        aria-valuemax={100}
                        aria-valuenow={progress}
                    >
                        <div className="h-full bg-brand-accent transition-all duration-300" style={{ width: `${progress}%` }} />
                    </div>
                </div>
            )}
        </div>
    );
};

export default GalleryDraftImagePicker;
