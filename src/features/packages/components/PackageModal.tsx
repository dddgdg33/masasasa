import React, { useState } from 'react';
import Modal from '../../../shared/ui/Modal';
import {
    PackageFormBasicSection,
    PackageFormCoverSection,
    PackageFormDeliverablesSection,
    PackageFormDurationSection,
} from './package-modal/PackageFormSections';

interface PackageModalProps {
    isOpen: boolean;
    onClose: () => void;
    formData: any;
    setFormData: React.Dispatch<React.SetStateAction<any>>;
    editMode: string | null;
    packageCategories: string[];
    unionRegions: { value: string; label: string }[];
    isSubmitting: boolean;
    validationError?: string;
    onDismissValidationError?: () => void;
    onSubmit: (e: React.FormEvent) => Promise<void>;
    onCoverImagesUpload: (e: React.ChangeEvent<HTMLInputElement>) => Promise<void>;
    onRemoveCover: (index: number) => void;
}

export const PackageModal: React.FC<PackageModalProps> = ({
    isOpen,
    onClose,
    formData,
    setFormData,
    editMode,
    packageCategories,
    unionRegions,
    isSubmitting,
    validationError,
    onDismissValidationError,
    onSubmit,
    onCoverImagesUpload,
    onRemoveCover,
}) => {
    const [expandedDurationIdx, setExpandedDurationIdx] = useState<number | null>(null);

    const handleDurationChange = (index: number, field: string, value: any) => {
        const list = [...formData.durationOptions];
        if (field === 'default') {
            list.forEach((opt: any, i: number) => { opt.default = i === index ? Boolean(value) : false; });
        } else {
            (list[index] as any)[field] = value;
        }
        setFormData((prev: any) => ({ ...prev, durationOptions: list }));
    };

    const addDurationOption = () => {
        setFormData((prev: any) => ({
            ...prev,
            durationOptions: [
                ...(prev.durationOptions || []),
                { label: '', price: '', default: prev.durationOptions?.length === 0 },
            ],
        }));
    };

    const removeDurationOption = (index: number) => {
        const list = [...formData.durationOptions];
        list.splice(index, 1);
        const final = list.length > 0 ? list : [{ label: '', price: '', default: true }];
        if (!final.some((o: any) => o.default)) final[0].default = true;
        setFormData((prev: any) => ({ ...prev, durationOptions: final }));
        if (expandedDurationIdx === index) setExpandedDurationIdx(null);
    };

    // Vendor / Fisik: ditampilkan sebagai satu catatan teks, tetap tersimpan pada data physicalItems
    const physicalNote = (formData.physicalItems || [])
        .map((item: any) => item?.name || '')
        .filter(Boolean)
        .join(', ');

    const handlePhysicalNoteChange = (val: string) => {
        const price = formData.physicalItems?.[0]?.price ?? '';
        setFormData((prev: any) => ({
            ...prev,
            physicalItems: val.trim() ? [{ name: val, price }] : [],
        }));
    };

    const hasDurationOptions = Array.isArray(formData.durationOptions) &&
        formData.durationOptions.some((o: any) => String(o.label || '').trim() !== '' && String(o.price || '') !== '');

    const defaultDurationOption = hasDurationOptions
        ? formData.durationOptions.find((o: any) => o.default) || formData.durationOptions[0]
        : null;

    return (
        <Modal
            isOpen={isOpen}
            onClose={onClose}
            title={editMode === 'new' ? 'Tambah Paket Baru' : 'Edit Paket Layanan'}
            size="3xl"
        >
            <form onSubmit={onSubmit} className="space-y-5">
                {validationError && (
                    <div className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-red-700" role="alert">
                        <span className="flex-1">{validationError}</span>
                        {onDismissValidationError && (
                            <button
                                type="button"
                                onClick={onDismissValidationError}
                                className="rounded-lg px-2 py-1 font-semibold text-red-700 hover:bg-red-100"
                            >
                                Tutup
                            </button>
                        )}
                    </div>
                )}

                <PackageFormBasicSection
                    formData={formData}
                    setFormData={setFormData}
                    packageCategories={packageCategories}
                    unionRegions={unionRegions}
                    hasDurationOptions={hasDurationOptions}
                    defaultDurationOption={defaultDurationOption}
                />

                <PackageFormDurationSection
                    formData={formData}
                    expandedDurationIdx={expandedDurationIdx}
                    setExpandedDurationIdx={setExpandedDurationIdx}
                    onDurationChange={handleDurationChange}
                    onAddDurationOption={addDurationOption}
                    onRemoveDurationOption={removeDurationOption}
                />

                <PackageFormDeliverablesSection
                    formData={formData}
                    setFormData={setFormData}
                    physicalNote={physicalNote}
                    onPhysicalNoteChange={handlePhysicalNoteChange}
                />

                <PackageFormCoverSection
                    coverImages={formData.coverImages}
                    onCoverImagesUpload={onCoverImagesUpload}
                    onRemoveCover={onRemoveCover}
                />

                <div className="sticky bottom-0 z-10 -mx-2 mt-2 flex items-center justify-end gap-2 border-t border-[#EAEFF4] bg-white/95 px-2 pb-1 pt-3 backdrop-blur-sm sm:-mx-6 sm:px-6">
                    <button
                        type="button"
                        onClick={onClose}
                        className="min-h-[44px] flex-1 rounded-xl border border-[#EAEFF4] bg-white px-4 text-xs font-semibold text-[#5A6A85] transition-colors hover:bg-[#F4F6F9] sm:flex-initial"
                    >
                        Batal
                    </button>
                    <button
                        type="submit"
                        disabled={isSubmitting}
                        className="min-h-[44px] flex-1 rounded-xl bg-brand-accent px-5 text-xs font-semibold text-white shadow-brand-accent/25 transition-all hover:bg-brand-accent-hover disabled:opacity-60 sm:flex-initial"
                    >
                        {isSubmitting ? 'Menyimpan...' : editMode === 'new' ? 'Simpan Paket' : 'Perbarui Paket'}
                    </button>
                </div>
            </form>
        </Modal>
    );
};
