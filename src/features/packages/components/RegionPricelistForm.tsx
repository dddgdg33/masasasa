import React from 'react';
import { Check, Pencil, Plus } from 'lucide-react';
import { RegionPricelistPdf } from '../../../types';

interface RegionPricelistFormProps {
    editingItem: RegionPricelistPdf | null;
    regionOptions: { value: string; label: string }[];
    formRegion: string;
    formCustomRegion: string;
    setFormCustomRegion: React.Dispatch<React.SetStateAction<string>>;
    formTitle: string;
    setFormTitle: React.Dispatch<React.SetStateAction<string>>;
    formButtonLabel: string;
    setFormButtonLabel: React.Dispatch<React.SetStateAction<string>>;
    formFile: File | null;
    isSaving: boolean;
    onRegionChange: (value: string) => void;
    onFileChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
    onCancel: () => void;
    onSubmit: (e: React.FormEvent) => Promise<void>;
}

export const RegionPricelistForm: React.FC<RegionPricelistFormProps> = ({
    editingItem,
    regionOptions,
    formRegion,
    formCustomRegion,
    setFormCustomRegion,
    formTitle,
    setFormTitle,
    formButtonLabel,
    setFormButtonLabel,
    formFile,
    isSaving,
    onRegionChange,
    onFileChange,
    onCancel,
    onSubmit,
}) => (
    <form onSubmit={onSubmit} className="p-4 sm:p-5 bg-[#F8FAFC] border-2 border-brand-accent/30 rounded-2xl space-y-4">
        <div className="flex items-center justify-between pb-2 border-b border-[#EAEFF4]">
            <h4 className="font-bold text-sm text-[#2A3547] flex items-center gap-2">
                {editingItem ? <Pencil className="w-4 h-4 text-brand-accent" /> : <Plus className="w-4 h-4 text-brand-accent" />}
                <span>{editingItem ? 'Edit Pricelist Wilayah' : 'Upload Pricelist Wilayah Baru'}</span>
            </h4>
            <button
                type="button"
                onClick={onCancel}
                className="text-xs text-[#5A6A85] hover:text-[#2A3547] font-semibold"
            >
                Batal
            </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
                <label className="block text-xs font-bold text-[#2A3547] mb-1.5 uppercase tracking-wider">
                    Pilih Wilayah / Daerah <span className="text-rose-500">*</span>
                </label>
                <select
                    value={formRegion}
                    onChange={(e) => onRegionChange(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#EAEFF4] bg-white focus:border-brand-accent text-xs font-semibold text-[#2A3547] outline-none"
                    required
                >
                    <option value="semua">Semua Wilayah (Umum)</option>
                    {regionOptions.map(r => (
                        <option key={r.value} value={r.value}>
                            {r.label}
                        </option>
                    ))}
                    <option value="custom">+ Tentukan Wilayah Lainnya...</option>
                </select>
            </div>

            {formRegion === 'custom' && (
                <div>
                    <label className="block text-xs font-bold text-[#2A3547] mb-1.5 uppercase tracking-wider">
                        Nama Wilayah Kustom <span className="text-rose-500">*</span>
                    </label>
                    <input
                        type="text"
                        value={formCustomRegion}
                        onChange={(e) => setFormCustomRegion(e.target.value)}
                        placeholder="contoh: jogja, surabaya"
                        className="w-full px-3.5 py-2.5 rounded-xl border border-[#EAEFF4] bg-white focus:border-brand-accent text-xs text-[#2A3547] outline-none"
                        required
                    />
                </div>
            )}

            <div className={formRegion === 'custom' ? 'sm:col-span-2' : ''}>
                <label className="block text-xs font-bold text-[#2A3547] mb-1.5 uppercase tracking-wider">
                    Judul Pricelist <span className="text-rose-500">*</span>
                </label>
                <input
                    type="text"
                    value={formTitle}
                    onChange={(e) => setFormTitle(e.target.value)}
                    placeholder="contoh: Pricelist Wilayah Banten 2025"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#EAEFF4] bg-white focus:border-brand-accent text-xs text-[#2A3547] outline-none"
                    required
                />
            </div>

            <div className="sm:col-span-2">
                <label className="block text-xs font-bold text-[#2A3547] mb-1.5 uppercase tracking-wider">
                    Teks Nama Tombol Download PDF (Opsional)
                </label>
                <input
                    type="text"
                    value={formButtonLabel}
                    onChange={(e) => setFormButtonLabel(e.target.value)}
                    placeholder="contoh: Download Pricelist Banten"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#EAEFF4] bg-white focus:border-brand-accent text-xs text-[#2A3547] outline-none"
                />
            </div>
        </div>

        <div>
            <label className="block text-xs font-bold text-[#2A3547] mb-1.5 uppercase tracking-wider">
                {editingItem ? 'Ganti File PDF (Kosongkan jika tidak diganti)' : 'File PDF Pricelist'} <span className="text-rose-500">*</span>
            </label>
            <input
                type="file"
                accept=".pdf"
                onChange={onFileChange}
                className="w-full px-3 py-2 rounded-xl border border-[#EAEFF4] bg-white focus:border-brand-accent text-xs text-[#2A3547] outline-none"
                required={!editingItem}
            />
            <div className="flex justify-between items-center mt-1 text-[11px] text-[#5A6A85]">
                <span>Maksimal ukuran file: 10MB. Format: PDF.</span>
                {formFile && (
                    <span className="text-brand-accent font-semibold">
                        {formFile.name} ({(formFile.size / 1024).toFixed(0)} KB)
                    </span>
                )}
            </div>
        </div>

        <div className="flex justify-end gap-2 pt-2">
            <button
                type="button"
                onClick={onCancel}
                className="px-4 py-2 rounded-xl border border-[#EAEFF4] bg-white hover:bg-[#F4F6F9] text-[#5A6A85] text-xs font-semibold cursor-pointer"
            >
                Batal
            </button>
            <button
                type="submit"
                disabled={isSaving}
                className="px-4 py-2 rounded-xl bg-brand-accent hover:bg-brand-accent-hover text-white text-xs font-semibold flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
            >
                <Check className="w-3.5 h-3.5" />
                <span>{isSaving ? 'Menyimpan...' : (editingItem ? 'Simpan Perubahan' : 'Upload & Simpan')}</span>
            </button>
        </div>
    </form>
);
