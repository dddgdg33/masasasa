import React from 'react';
import { Check, Plus, Tag, Trash2, Upload } from 'lucide-react';
import { AddOn, Card, PromoCode } from '../../../../types';
import RupiahInput from '../../../../shared/form/RupiahInput';
import { ClientFormData, formatCurrency } from '../../utils/clientHelpers';
import { clientFormInputClass, clientFormLabelClass } from './ClientFormInfoSection';

interface ClientFormPriceSummary {
    packagePrice: number;
    addOnsPrice: number;
    totalProject: number;
    remainingPayment: number;
    discountAmount: number;
    discountApplied: string;
}

interface ClientFormPaymentSectionProps {
    formData: ClientFormData;
    setFormData: React.Dispatch<React.SetStateAction<ClientFormData>>;
    handleFormChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => void;
    visibleAddOns: AddOn[];
    customItemName: string;
    setCustomItemName: React.Dispatch<React.SetStateAction<string>>;
    customItemPrice: string;
    setCustomItemPrice: React.Dispatch<React.SetStateAction<string>>;
    onAddCustomItem: () => void;
    onRemoveCustomItem: (index: number) => void;
    promoCodes: PromoCode[];
    priceCalculations: ClientFormPriceSummary;
    modalMode: 'add' | 'edit';
    cards: Card[];
    onDpProofChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
}

export const ClientFormPaymentSection: React.FC<ClientFormPaymentSectionProps> = ({
    formData,
    setFormData,
    handleFormChange,
    visibleAddOns,
    customItemName,
    setCustomItemName,
    customItemPrice,
    setCustomItemPrice,
    onAddCustomItem,
    onRemoveCustomItem,
    promoCodes,
    priceCalculations,
    modalMode,
    cards,
    onDpProofChange,
}) => (
    <>
        <div className="space-y-2">
            <label className="block text-xs font-semibold text-black">Add-On Lainnya (Opsional)</label>
            <div className="space-y-1">
                {visibleAddOns.length > 0 ? visibleAddOns.map(addon => (
                    <label
                        key={addon.id}
                        className={`flex items-center justify-between border-b border-neutral-200 px-2 py-2 last:border-b-0 cursor-pointer transition-colors ${formData.selectedAddOnIds.includes(addon.id) ? 'bg-neutral-200' : 'hover:bg-neutral-50'}`}
                    >
                        <span className="text-sm text-public-text-primary font-medium">
                            {addon.name}{addon.region ? ` (${addon.region})` : ''}
                        </span>
                        <div className="flex items-center gap-2">
                            <span className="text-sm font-semibold text-black">
                                {(formData.selectedAddOnPriceOverrides?.[addon.id] ?? addon.price) === 0
                                    ? 'Gratis (Rp 0)'
                                    : formatCurrency(formData.selectedAddOnPriceOverrides?.[addon.id] ?? addon.price)}
                            </span>
                            <input
                                type="checkbox"
                                id={addon.id}
                                name="addOns"
                                checked={formData.selectedAddOnIds.includes(addon.id)}
                                onChange={handleFormChange}
                                className="h-4 w-4 text-black rounded focus:ring-neutral-900 flex-shrink-0 cursor-pointer"
                            />
                        </div>
                    </label>
                )) : <p className="text-xs text-public-text-secondary">Tidak ada add-on untuk wilayah ini.</p>}
            </div>
        </div>

        <div className="space-y-2">
            <div className="flex items-center justify-between">
                <label className="text-xs font-semibold text-black uppercase tracking-wide">Item Tambahan Kustom</label>
                <span className="text-[11px] text-public-text-secondary">Bonus / item bebas</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-12 gap-2">
                <div className="sm:col-span-6">
                    <input
                        type="text"
                        value={customItemName}
                        onChange={(e) => setCustomItemName(e.target.value)}
                        placeholder="Nama item / bonus..."
                        className="w-full px-3 py-2 text-xs rounded-lg border border-public-border bg-white text-black focus:outline-none focus:border-black transition-all"
                        onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                                e.preventDefault();
                                onAddCustomItem();
                            }
                        }}
                    />
                </div>
                <div className="sm:col-span-4">
                    <RupiahInput
                        name="customItemPrice"
                        value={customItemPrice}
                        onChange={(val) => setCustomItemPrice(val)}
                        placeholder="Harga (Rp 0 bisa)"
                        className="w-full px-3 py-2 text-xs rounded-lg border border-public-border bg-white text-black focus:outline-none focus:border-black transition-all text-right"
                    />
                </div>
                <div className="sm:col-span-2">
                    <button
                        type="button"
                        onClick={onAddCustomItem}
                        disabled={!customItemName.trim()}
                        className="w-full h-full min-h-[34px] px-3 py-1.5 text-xs font-semibold bg-black text-white rounded-lg hover:bg-neutral-800 disabled:opacity-50 disabled:cursor-not-allowed transition-all flex items-center justify-center gap-1"
                    >
                        <Plus className="w-3.5 h-3.5" />
                        Tambah
                    </button>
                </div>
            </div>

            {formData.customItems && formData.customItems.length > 0 && (
                <div className="space-y-1.5 pt-2 border-t border-public-border">
                    <div className="text-[11px] font-semibold text-public-text-secondary">Item Kustom Tersimpan:</div>
                    <div className="space-y-1.5 max-h-32 overflow-y-auto">
                        {formData.customItems.map((item, idx) => (
                            <div key={item.id || idx} className="flex items-center justify-between px-3 py-2 bg-white border border-public-border rounded-lg text-xs">
                                <span className="font-medium text-black truncate pr-2">{item.name}</span>
                                <div className="flex items-center gap-2.5 shrink-0">
                                    <span className={`font-semibold ${item.price === 0 ? 'text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded' : 'text-black'}`}>
                                        {item.price === 0 ? 'Gratis (Rp 0)' : formatCurrency(item.price)}
                                    </span>
                                    <button
                                        type="button"
                                        onClick={() => onRemoveCustomItem(idx)}
                                        className="text-red-500 hover:text-red-700 p-1 rounded hover:bg-red-50 transition-colors"
                                        title="Hapus item"
                                    >
                                        <Trash2 className="w-3.5 h-3.5" />
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}
        </div>

        <div className="space-y-2">
            <div className="flex items-center justify-between">
                <label htmlFor="promoCodeId" className="text-xs font-semibold text-black uppercase tracking-wide flex items-center gap-1.5">
                    <Tag className="w-3.5 h-3.5" />
                    Kode Promo (Opsional)
                </label>
                {formData.promoCodeId && (
                    <button
                        type="button"
                        onClick={() => setFormData(prev => ({ ...prev, promoCodeId: '' }))}
                        className="text-[11px] font-medium text-red-500 hover:underline"
                    >
                        Hapus Promo
                    </button>
                )}
            </div>
            <select
                id="promoCodeId"
                name="promoCodeId"
                value={formData.promoCodeId || ''}
                onChange={handleFormChange}
                className={`${clientFormInputClass} text-sm`}
            >
                <option value="">Pilih Kode Promo...</option>
                {promoCodes.map(promo => {
                    const discountLabel = promo.discountType === 'percentage'
                        ? `Diskon ${promo.discountValue}%`
                        : `Potongan ${formatCurrency(promo.discountValue)}`;
                    return (
                        <option key={promo.id} value={promo.id}>
                            {promo.code} - {discountLabel} {promo.isActive ? '' : '(Non-aktif)'}
                        </option>
                    );
                })}
            </select>
            {priceCalculations.discountAmount > 0 && (
                <div className="p-2.5 bg-emerald-50 border border-emerald-200 rounded-xl flex items-center justify-between text-xs text-emerald-800 font-medium">
                    <div className="flex items-center gap-1.5">
                        <Check className="w-4 h-4 text-emerald-600" />
                        <span>Promo Berhasil Digunakan:</span>
                    </div>
                    <span className="font-bold">Hemat {formatCurrency(priceCalculations.discountAmount)} ({priceCalculations.discountApplied})</span>
                </div>
            )}
        </div>

        <div className="space-y-2 md:space-y-3">
            <div className="space-y-1.5 text-sm border-b border-public-border pb-2.5">
                <div className="flex justify-between items-center">
                    <span className="text-public-text-secondary">Harga Package</span>
                    <span className="text-public-text-primary font-medium">{formatCurrency(priceCalculations.packagePrice)}</span>
                </div>
                {priceCalculations.addOnsPrice > 0 && (
                    <div className="flex justify-between items-center">
                        <span className="text-public-text-secondary">Add-On & Item Tambahan</span>
                        <span className="text-public-text-primary font-medium">{formatCurrency(priceCalculations.addOnsPrice)}</span>
                    </div>
                )}
                {priceCalculations.discountAmount > 0 && (
                    <div className="flex justify-between items-center">
                        <span className="text-public-text-secondary">Diskon ({priceCalculations.discountApplied})</span>
                        <span className="text-green-500">-{formatCurrency(priceCalculations.discountAmount)}</span>
                    </div>
                )}
            </div>

            <div className="flex justify-between items-center font-bold text-lg">
                <span className="text-public-text-secondary">Total Biaya</span>
                <span className="text-public-text-primary">{formatCurrency(priceCalculations.totalProject)}</span>
            </div>

            <hr className="border-public-border" />

            <div className="space-y-2">
                <label htmlFor="dp" className={clientFormLabelClass}>Uang DP</label>
                <RupiahInput
                    id="dp"
                    name="dp"
                    value={String(formData.dp ?? '')}
                    onChange={(raw) => setFormData((prev) => ({ ...prev, dp: raw }))}
                    className={`${clientFormInputClass} text-right`}
                    placeholder="0"
                />
            </div>

            {Number(formData.dp) > 0 && (
                <div className="space-y-2">
                    <label htmlFor="dpDestinationCardId" className={clientFormLabelClass}>Kartu Tujuan</label>
                    <select
                        id="dpDestinationCardId"
                        name="dpDestinationCardId"
                        value={formData.dpDestinationCardId}
                        onChange={handleFormChange}
                        className={clientFormInputClass}
                        required={modalMode === 'add'}
                    >
                        <option value="">{modalMode === 'edit' ? 'Pilih Rekening / Kartu (Opsional jika sudah tercatat)' : 'Setor DP ke...'}</option>
                        {cards.map(c => (
                            <option key={c.id} value={c.id}>
                                {c.bankName} {c.lastFourDigits !== 'CASH' ? `**** ${c.lastFourDigits}` : '(Tunai)'}
                            </option>
                        ))}
                    </select>
                </div>
            )}

            {Number(formData.dp) > 0 && (
                <div className="space-y-2">
                    <span className={clientFormLabelClass}>Bukti Transfer DP (Opsional)</span>
                    <div className="flex justify-center rounded-2xl border-2 border-dashed border-black bg-gradient-to-br from-neutral-50 to-white p-4 transition-colors hover:border-neutral-900">
                        <div className="text-center">
                            <span className="mx-auto flex h-10 w-10 items-center justify-center rounded-xl bg-neutral-100 text-black">
                                <Upload className="h-5 w-5" />
                            </span>
                            <p className="mt-2 text-sm font-bold text-public-text-primary">
                                {formData.dpProofFile || formData.dpProofUrl ? 'Bukti transfer siap' : 'Unggah bukti transfer'}
                            </p>
                            {formData.dpProofFile && <p className="mt-1 break-all text-xs text-public-text-secondary">{formData.dpProofFile.name}</p>}
                            {formData.dpProofUrl && !formData.dpProofFile && (
                                <a href={formData.dpProofUrl} target="_blank" rel="noopener noreferrer" className="mt-1 inline-flex items-center gap-2 text-[11px] font-semibold text-black underline underline-offset-2">
                                    <img src={formData.dpProofUrl} alt="Pratinjau bukti transfer DP" className="h-12 w-16 rounded-md border border-public-border object-cover" loading="lazy" decoding="async" />
                                    Lihat bukti transfer saat ini
                                </a>
                            )}
                            <label htmlFor="dp-proof-upload" className="mt-2 inline-flex cursor-pointer items-center rounded-lg bg-black px-4 py-2 text-xs font-semibold text-white shadow-sm transition-colors hover:bg-neutral-800">
                                {formData.dpProofFile || formData.dpProofUrl ? 'Ganti file' : 'Pilih file'}
                            </label>
                            <input id="dp-proof-upload" type="file" accept="image/*" onChange={onDpProofChange} className="sr-only" />
                            <p className="mt-1 text-[11px] text-neutral-600">JPG, PNG, atau WebP · Maksimal 10 MB</p>
                        </div>
                    </div>
                </div>
            )}

            <hr className="border-public-border" />
            <div className="flex justify-between items-center font-bold text-lg">
                <span className="text-public-text-secondary">Sisa Pembayaran</span>
                <span className="text-public-accent">{formatCurrency(priceCalculations.remainingPayment)}</span>
            </div>
        </div>
    </>
);
