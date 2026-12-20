import React from 'react';
import {
    CheckSquare,
    ChevronDown,
    Clock,
    DollarSign,
    Image as ImageIcon,
    Info,
    MapPin,
    Package as PackageIcon,
    Plus,
    Tag,
    Trash2,
    Upload,
    Users,
} from 'lucide-react';
import RupiahInput from '../../../../shared/form/RupiahInput';

const LABEL_CLASS =
    'mb-1.5 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#2A3547]';
const INPUT_CLASS =
    'w-full px-3.5 py-2.5 rounded-xl border border-[#EAEFF4] bg-[#F4F6F9] focus:bg-white focus:border-brand-accent text-sm text-[#2A3547] outline-none transition-all placeholder:text-[#5A6A85]/50';

interface SectionHeaderProps {
    index: number;
    icon: React.ReactNode;
    title: string;
    hint?: string;
    aside?: React.ReactNode;
}

const SectionHeader: React.FC<SectionHeaderProps> = ({ index, icon, title, hint, aside }) => (
    <div className="flex items-start gap-3 border-b border-[#EAEFF4] pb-3">
        <span className="mt-0.5 flex h-7 w-7 flex-shrink-0 items-center justify-center rounded-lg bg-brand-accent/10 text-xs font-black text-brand-accent">
            {index}
        </span>
        <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                <span className="flex items-center gap-1.5 text-brand-accent">
                    {icon}
                    <h3 className="text-sm font-bold text-[#2A3547]">{title}</h3>
                </span>
                {aside}
            </div>
            {hint && <p className="mt-1 text-[11px] leading-relaxed text-[#5A6A85]">{hint}</p>}
        </div>
    </div>
);

interface BasicSectionProps {
    formData: any;
    setFormData: React.Dispatch<React.SetStateAction<any>>;
    packageCategories: string[];
    unionRegions: { value: string; label: string }[];
    hasDurationOptions: boolean;
    defaultDurationOption: any;
}

export const PackageFormBasicSection: React.FC<BasicSectionProps> = ({
    formData,
    setFormData,
    packageCategories,
    unionRegions,
    hasDurationOptions,
    defaultDurationOption,
}) => (
    <section className="space-y-4">
        <SectionHeader
            index={1}
            icon={<Info className="h-4 w-4" />}
            title="Informasi & Harga"
            hint="Data utama paket: nama, kategori, harga, tim dokumentasi, dan wilayah berlaku."
        />
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div className="md:col-span-2">
                <label className={LABEL_CLASS}>
                    <PackageIcon className="h-3.5 w-3.5 text-brand-accent" />
                    <span>Nama Paket</span> <span className="text-rose-500">*</span>
                </label>
                <input
                    type="text"
                    value={formData.name}
                    onChange={e => setFormData((p: any) => ({ ...p, name: e.target.value }))}
                    placeholder="Contoh: Premium Wedding Documentation, Prewedding Gold..."
                    className={INPUT_CLASS}
                />
            </div>

            <div>
                <label className={LABEL_CLASS}>
                    <Tag className="h-3.5 w-3.5 text-brand-accent" />
                    <span>Kategori Layanan</span> <span className="text-rose-500">*</span>
                </label>
                <select
                    value={formData.category}
                    onChange={e => setFormData((p: any) => ({ ...p, category: e.target.value }))}
                    className={`${INPUT_CLASS} cursor-pointer`}
                >
                    <option value="">Pilih Kategori...</option>
                    {(packageCategories || []).map(cat => (
                        <option key={cat} value={cat}>{cat}</option>
                    ))}
                </select>
            </div>

            <div>
                <label className={LABEL_CLASS}>
                    <DollarSign className="h-3.5 w-3.5 text-brand-accent" />
                    <span>Harga Paket (IDR)</span> {!hasDurationOptions && <span className="text-rose-500">*</span>}
                </label>
                {hasDurationOptions ? (
                    <div className="space-y-1 rounded-xl border border-[#EAEFF4] bg-[#F4F6F9] px-3.5 py-2.5">
                        <div className="flex items-center justify-between gap-2 text-xs text-[#5A6A85]">
                            <span>Harga mengikuti opsi durasi default:</span>
                            <strong className="whitespace-nowrap text-sm text-brand-accent">
                                {defaultDurationOption
                                    ? new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(Number(defaultDurationOption.price || 0))
                                    : '-'}
                            </strong>
                        </div>
                        <p className="text-[11px] text-[#5A6A85]">
                            {defaultDurationOption?.label || 'Belum ada opsi'} · Ubah pada bagian Opsi Durasi di bawah.
                        </p>
                    </div>
                ) : (
                    <RupiahInput
                        value={formData.price.toString()}
                        onChange={raw => setFormData((p: any) => ({ ...p, price: raw }))}
                        placeholder="Contoh: 12.500.000"
                        className="w-full px-3.5 py-2.5 rounded-xl border border-[#EAEFF4] bg-[#F4F6F9] focus:bg-white focus:border-brand-accent text-sm font-semibold text-[#2A3547] outline-none transition-all placeholder:text-[#5A6A85]/50"
                    />
                )}
            </div>

            <div className="md:col-span-2">
                <label className={LABEL_CLASS}>
                    <Users className="h-3.5 w-3.5 text-brand-accent" />
                    <span>Tim Dokumentasi</span>
                </label>
                <input
                    type="text"
                    value={formData.photographers}
                    onChange={e => setFormData((p: any) => ({ ...p, photographers: e.target.value }))}
                    placeholder="Contoh: 2 Fotografer & 1 Videografer"
                    className={INPUT_CLASS}
                />
            </div>

            <div className="md:col-span-2">
                <label className={LABEL_CLASS}>
                    <MapPin className="h-3.5 w-3.5 text-brand-accent" />
                    <span>Paket Kustom per Wilayah</span>
                    <span className="text-[10px] font-medium normal-case tracking-normal text-[#5A6A85]">(opsional)</span>
                </label>
                <input
                    type="text"
                    list="pkg-region-suggestions"
                    value={formData.region}
                    onChange={e => setFormData((p: any) => ({ ...p, region: e.target.value }))}
                    placeholder="Kosongkan jika berlaku untuk semua wilayah"
                    className={INPUT_CLASS}
                />
                <datalist id="pkg-region-suggestions">
                    {unionRegions.map(r => (
                        <option key={r.value} value={r.value}>{r.label}</option>
                    ))}
                </datalist>
                <div className="mt-2 flex flex-wrap gap-1.5">
                    {unionRegions.map(region => (
                        <button
                            type="button"
                            key={region.value}
                            onClick={() => setFormData((p: any) => ({ ...p, region: region.value }))}
                            className={`rounded-lg border px-2.5 py-1 text-xs font-semibold transition-all ${
                                formData.region.toLowerCase() === region.value.toLowerCase()
                                    ? 'border-brand-accent bg-brand-accent text-white shadow-sm'
                                    : 'border-[#EAEFF4] bg-white text-[#5A6A85] hover:border-brand-accent/50'
                            }`}
                        >
                            {region.label}
                        </button>
                    ))}
                    {formData.region && (
                        <button
                            type="button"
                            onClick={() => setFormData((p: any) => ({ ...p, region: '' }))}
                            className="rounded-lg border border-red-600/20 bg-red-600/10 px-2.5 py-1 text-xs font-medium text-red-600"
                        >
                            Kosongkan
                        </button>
                    )}
                </div>
                <p className="mt-2 text-[11px] text-[#5A6A85]">
                    {formData.region ? `Paket ini hanya tampil di wilayah ${formData.region}.` : 'Tanpa wilayah berarti paket tampil di semua wilayah.'}
                </p>
            </div>
        </div>
    </section>
);

interface DurationSectionProps {
    formData: any;
    expandedDurationIdx: number | null;
    setExpandedDurationIdx: React.Dispatch<React.SetStateAction<number | null>>;
    onDurationChange: (index: number, field: string, value: any) => void;
    onAddDurationOption: () => void;
    onRemoveDurationOption: (index: number) => void;
}

export const PackageFormDurationSection: React.FC<DurationSectionProps> = ({
    formData,
    expandedDurationIdx,
    setExpandedDurationIdx,
    onDurationChange,
    onAddDurationOption,
    onRemoveDurationOption,
}) => {
    const filledCount = (formData.durationOptions || []).filter((o: any) => String(o.label || '').trim() !== '').length;

    return (
        <section className="space-y-4">
            <SectionHeader
                index={2}
                icon={<Clock className="h-4 w-4" />}
                title="Opsi Durasi"
                hint="Isi label dan harga untuk tiap durasi. Pilih satu Default; harganya dipakai sebagai harga paket."
                aside={
                    <span className="rounded-full border border-[#EAEFF4] bg-[#F4F6F9] px-2 py-0.5 text-[10px] font-semibold text-[#5A6A85]">
                        {filledCount} opsi terisi
                    </span>
                }
            />

            <div className="space-y-3">
                {(formData.durationOptions || []).map((opt: any, index: number) => (
                    <div key={index} className="space-y-3 rounded-xl border border-[#EAEFF4] bg-[#F4F6F9]/40 p-3.5 shadow-sm transition-all hover:border-brand-accent/30">
                        <div className="grid grid-cols-1 items-center gap-2.5 sm:grid-cols-5">
                            <div className="sm:col-span-2">
                                <input
                                    type="text"
                                    value={opt.label}
                                    onChange={e => onDurationChange(index, 'label', e.target.value)}
                                    placeholder="Label (cth: 4 Jam / Akad Only)"
                                    className="w-full rounded-xl border border-[#EAEFF4] bg-white px-3 py-2 text-xs font-semibold text-[#2A3547] outline-none focus:border-brand-accent sm:text-sm"
                                />
                            </div>
                            <div className="sm:col-span-2">
                                <RupiahInput
                                    value={opt.price?.toString() || ''}
                                    onChange={raw => onDurationChange(index, 'price', raw)}
                                    placeholder="Harga (IDR)"
                                    className="w-full rounded-xl border border-[#EAEFF4] bg-white px-3 py-2 text-xs font-semibold text-[#2A3547] outline-none focus:border-brand-accent sm:text-sm"
                                />
                            </div>
                            <div className="flex items-center justify-end gap-2">
                                <label className="inline-flex cursor-pointer items-center gap-1.5 text-xs font-semibold text-[#5A6A85]">
                                    <input
                                        type="radio"
                                        name="pkgDurationDefault"
                                        checked={!!opt.default}
                                        onChange={() => onDurationChange(index, 'default', true)}
                                        className="cursor-pointer text-brand-accent focus:ring-0"
                                    />
                                    <span>Default</span>
                                </label>

                                <button
                                    type="button"
                                    onClick={() => setExpandedDurationIdx(expandedDurationIdx === index ? null : index)}
                                    className="rounded-lg border border-[#EAEFF4] bg-white p-1.5 text-brand-accent transition-colors hover:bg-brand-accent/10"
                                    title="Detail Opsi"
                                    aria-label="Detail Opsi"
                                >
                                    <ChevronDown className={`h-4 w-4 transition-transform ${expandedDurationIdx === index ? 'rotate-180' : ''}`} />
                                </button>

                                <button
                                    type="button"
                                    onClick={() => onRemoveDurationOption(index)}
                                    className="rounded-lg border border-[#EAEFF4] bg-white p-1.5 text-red-500 transition-colors hover:bg-red-600/10"
                                    title="Hapus Opsi"
                                    aria-label="Hapus Opsi"
                                >
                                    <Trash2 className="h-4 w-4" />
                                </button>
                            </div>
                        </div>

                        {expandedDurationIdx === index && (
                            <div className="space-y-3 rounded-xl border border-[#EAEFF4] bg-white p-3 text-xs">
                                <p className="font-bold text-brand-accent">Detail Khusus Opsi "{opt.label || `Opsi ${index + 1}`}"</p>
                                <div>
                                    <label className="mb-1 block font-semibold text-[#5A6A85]">Jumlah Tim Khusus (Opsional)</label>
                                    <input
                                        type="text"
                                        value={opt.photographers || ''}
                                        onChange={e => onDurationChange(index, 'photographers', e.target.value)}
                                        placeholder="Contoh: 1 Fotografer saja"
                                        className="w-full rounded-lg border border-[#EAEFF4] bg-[#F4F6F9] px-3 py-2 outline-none focus:border-brand-accent focus:bg-white"
                                    />
                                </div>
                            </div>
                        )}
                    </div>
                ))}
            </div>

            <button
                type="button"
                onClick={onAddDurationOption}
                className="flex w-full items-center justify-center gap-1.5 rounded-xl border-2 border-dashed border-brand-accent/30 py-2.5 text-xs font-semibold text-brand-accent transition-colors hover:border-brand-accent"
            >
                <Plus className="h-4 w-4" />
                <span>Tambah Opsi Durasi Baru</span>
            </button>
        </section>
    );
};

interface DeliverablesSectionProps {
    formData: any;
    setFormData: React.Dispatch<React.SetStateAction<any>>;
    physicalNote: string;
    onPhysicalNoteChange: (val: string) => void;
}

export const PackageFormDeliverablesSection: React.FC<DeliverablesSectionProps> = ({
    formData,
    setFormData,
    physicalNote,
    onPhysicalNoteChange,
}) => (
    <section className="space-y-4">
        <SectionHeader
            index={3}
            icon={<CheckSquare className="h-4 w-4" />}
            title="Deliverables & Item"
            hint="Daftar hasil akhir yang diterima pengantin. Satu baris = satu item."
        />
        <div className="space-y-3">
            <textarea
                rows={6}
                value={(formData.digitalItems || []).join('\n')}
                onChange={e => {
                    const lines = e.target.value.split('\n');
                    setFormData((prev: any) => ({ ...prev, digitalItems: lines }));
                }}
                placeholder={`Semua file foto edit warna\nVideo Teaser 1 Menit\nVideo Full Highlight\nFlashdisk 64GB`}
                className="w-full resize-none rounded-xl border border-[#EAEFF4] bg-[#F4F6F9] px-4 py-3 text-xs leading-relaxed text-[#2A3547] outline-none transition-all focus:border-brand-accent focus:bg-white sm:text-sm"
            />
            <p className="text-[11px] text-[#5A6A85]">
                Tulis satu item per baris. Item ini tampil pada kartu paket dan katalog publik.
            </p>
        </div>

        <div className="space-y-2 border-t border-[#EAEFF4] pt-4">
            <label className="block text-xs font-bold text-[#5A6A85]">Catatan Fisik & Vendor</label>
            <input
                type="text"
                value={physicalNote}
                onChange={e => onPhysicalNoteChange(e.target.value)}
                placeholder="Contoh: Album Magazine 20x30, Cetak Canvas 40x60, Vendor MUA..."
                className="w-full rounded-xl border border-[#EAEFF4] bg-[#F4F6F9] px-3.5 py-2 text-xs font-bold italic text-[#2A3547] outline-none transition-all focus:border-brand-accent focus:bg-white"
            />
        </div>
    </section>
);

interface CoverSectionProps {
    coverImages?: string[];
    onCoverImagesUpload: (e: React.ChangeEvent<HTMLInputElement>) => Promise<void>;
    onRemoveCover: (index: number) => void;
}

export const PackageFormCoverSection: React.FC<CoverSectionProps> = ({
    coverImages,
    onCoverImagesUpload,
    onRemoveCover,
}) => (
    <section className="space-y-4">
        <SectionHeader
            index={4}
            icon={<ImageIcon className="h-4 w-4" />}
            title="Foto Sampul"
            hint="Maksimal 10 gambar, 2MB per gambar. Foto pertama menjadi sampul kartu paket."
            aside={
                coverImages && coverImages.length > 0 ? (
                    <span className="rounded-full border border-[#EAEFF4] bg-[#F4F6F9] px-2 py-0.5 text-[10px] font-semibold text-[#5A6A85]">
                        {coverImages.length}/10 foto
                    </span>
                ) : undefined
            }
        />
        <div className="relative rounded-2xl border-2 border-dashed border-[#EAEFF4] bg-[#F4F6F9]/50 p-4 text-center transition-all hover:bg-[#F4F6F9] sm:p-6">
            {coverImages && coverImages.length > 0 ? (
                <div className="space-y-4">
                    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
                        {coverImages.map((img, idx) => (
                            <div key={idx} className="group relative">
                                <img
                                    src={img}
                                    alt={`Sampul paket ${idx + 1}`}
                                    className="h-24 w-full rounded-xl border border-white object-cover shadow-md sm:h-28"
                                    loading="lazy"
                                    decoding="async"
                                />
                                {idx === 0 && (
                                    <span className="absolute bottom-1.5 left-1.5 rounded-md bg-black/60 px-1.5 py-0.5 text-[9px] font-semibold text-white backdrop-blur-sm">
                                        Sampul
                                    </span>
                                )}
                                <button
                                    type="button"
                                    onClick={() => onRemoveCover(idx)}
                                    className="absolute right-1.5 top-1.5 rounded-lg bg-red-600 p-1.5 text-white shadow-sm hover:bg-red-700"
                                    aria-label={`Hapus foto ${idx + 1}`}
                                    title="Hapus foto"
                                >
                                    <Trash2 className="h-3.5 w-3.5" />
                                </button>
                            </div>
                        ))}
                    </div>
                    <label className={`inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-brand-accent px-4 py-2 text-xs font-semibold text-white shadow-sm transition-colors hover:bg-brand-accent-hover ${coverImages.length >= 10 ? 'pointer-events-none opacity-50' : ''}`}>
                        <Upload className="h-4 w-4" />
                        <span>Tambah Foto ({coverImages.length}/10)</span>
                        <input
                            type="file"
                            accept="image/*"
                            multiple
                            disabled={coverImages.length >= 10}
                            onChange={onCoverImagesUpload}
                            className="hidden"
                        />
                    </label>
                </div>
            ) : (
                <div className="space-y-3 py-6">
                    <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-[#EAEFF4] bg-white text-brand-accent shadow-sm">
                        <ImageIcon className="h-7 w-7" />
                    </div>
                    <div>
                        <p className="text-sm font-bold text-[#2A3547]">Unggah Foto Sampul Paket</p>
                        <p className="mt-1 text-xs text-[#5A6A85]">
                            Foto pertama dipakai sebagai sampul kartu. Format JPG atau PNG.
                        </p>
                    </div>
                    <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-brand-accent px-4 py-2 text-xs font-semibold text-white shadow-brand-accent/25 transition-all hover:bg-brand-accent-hover">
                        <Upload className="h-4 w-4" />
                        <span>Pilih File Gambar</span>
                        <input
                            type="file"
                            accept="image/*"
                            multiple
                            onChange={onCoverImagesUpload}
                            className="hidden"
                        />
                    </label>
                </div>
            )}
        </div>
    </section>
);
