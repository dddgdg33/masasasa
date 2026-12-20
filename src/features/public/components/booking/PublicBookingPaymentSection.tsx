import React from 'react';
import RupiahInput from '../../../../shared/form/RupiahInput';
import { formatCurrency } from '../../../../utils/currency';
import { PublicBookingFormState } from '../../hooks/usePublicBookingForm';

const UploadIcon = (props: React.SVGProps<SVGSVGElement>) => (
    <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
        <polyline points="17 8 12 3 7 8" />
        <line x1="12" y1="3" x2="12" y2="15" />
    </svg>
);

interface PublicBookingPaymentSectionProps {
    formData: PublicBookingFormState;
    setFormData: React.Dispatch<React.SetStateAction<PublicBookingFormState>>;
    promoFeedback: { type: string; message: string };
    totalBeforeDiscount: number;
    discountAmount: number;
    discountText: string;
    totalProject: number;
    suggestedDp: number;
    bankAccount: string;
    paymentProof: File | null;
    paymentProofPreviewUrl: string | null;
    onFormChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => void;
    onFileChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
}

export const PublicBookingPaymentSection: React.FC<PublicBookingPaymentSectionProps> = ({
    formData,
    setFormData,
    promoFeedback,
    totalBeforeDiscount,
    discountAmount,
    discountText,
    totalProject,
    suggestedDp,
    bankAccount,
    paymentProof,
    paymentProofPreviewUrl,
    onFormChange,
    onFileChange,
}) => (
    <>
        <div className="space-y-2">
            <label htmlFor="promoCode" className="block text-xs font-semibold text-black">Kode Promo (Opsional)</label>
            <input
                type="text"
                id="promoCode"
                name="promoCode"
                value={formData.promoCode}
                onChange={onFormChange}
                className="w-full px-4 py-3 rounded-xl border border-black bg-white font-semibold text-public-text-primary focus:outline-none focus:ring-2 focus:ring-neutral-900 focus:border-black transition-all"
                placeholder="Masukkan kode promo"
            />
            {!promoFeedback.message && <p className="text-xs text-public-text-secondary">Masukkan kode promo jika Anda memilikinya</p>}
            {promoFeedback.message && <p className={`text-xs ${promoFeedback.type === 'success' ? 'text-green-500' : 'text-red-500'}`}>{promoFeedback.message}</p>}
        </div>

        <div className="space-y-2 md:space-y-3">
            {discountAmount > 0 && (
                <>
                    <div className="flex justify-between items-center text-sm">
                        <span className="text-public-text-secondary">Subtotal</span>
                        <span className="text-public-text-primary">{formatCurrency(totalBeforeDiscount)}</span>
                    </div>
                    <div className="flex justify-between items-center text-sm">
                        <span className="text-public-text-secondary">Diskon ({discountText})</span>
                        <span className="text-green-500">-{formatCurrency(discountAmount)}</span>
                    </div>
                </>
            )}
            <div className="flex justify-between items-center font-bold text-lg">
                <span className="total-cost-label text-public-text-secondary">Total Biaya</span>
                <span className="total-cost-value text-public-text-primary">{formatCurrency(totalProject)}</span>
            </div>
            <hr className="border-public-border" />
            <p className="text-sm text-public-text-secondary">Silakan transfer Uang Muka (DP) ke rekening berikut:</p>
            <p className="font-semibold text-public-text-primary text-center py-2 bg-public-surface rounded-md border border-public-border">{bankAccount}</p>
            <div className="grid grid-cols-1 gap-4">
                <div className="space-y-2">
                    <label htmlFor="dp" className="block text-xs font-semibold text-black">Jumlah DP Ditransfer</label>
                    <RupiahInput
                        id="dp"
                        name="dp"
                        value={String(formData.dp ?? '')}
                        onChange={(raw) => setFormData(prev => ({ ...prev, dp: raw }))}
                        className="w-full px-4 py-3 rounded-xl border border-black bg-white font-semibold text-public-text-primary focus:outline-none focus:ring-2 focus:ring-neutral-900 focus:border-black transition-all text-right"
                        placeholder="0"
                    />
                    <p className="text-xs text-public-text-secondary text-right">Saran DP (30%): {formatCurrency(suggestedDp)}</p>
                </div>
            </div>
            <div className="space-y-2 !mt-4">
                <label htmlFor="dpPaymentProof" className="block text-xs font-semibold text-black">Bukti Transfer DP (Opsional)</label>
                <div className="booking-upload-box mt-2 flex justify-center rounded-2xl border-2 border-dashed border-black bg-gradient-to-br from-neutral-50 to-white transition-colors hover:border-neutral-900">
                    {paymentProof ? (
                        <div className="flex w-full min-w-0 flex-col gap-3 sm:flex-row sm:items-center">
                            {paymentProofPreviewUrl ? (
                                <img
                                    src={paymentProofPreviewUrl}
                                    alt={`Pratinjau bukti transfer ${paymentProof.name}`}
                                    className="h-36 w-full rounded-xl border border-neutral-200 object-contain bg-white sm:h-28 sm:w-36"
                                    loading="lazy"
                                    decoding="async"
                                />
                            ) : (
                                <div className="flex h-24 w-full items-center justify-center rounded-xl border border-neutral-200 bg-white text-sm font-bold text-black sm:h-20 sm:w-28">
                                    PDF
                                </div>
                            )}
                            <div className="min-w-0 flex-1 text-center sm:text-left">
                                <p className="text-sm font-bold text-neutral-950">Bukti transfer siap</p>
                                <p className="mt-1 break-all text-xs text-neutral-700">{paymentProof.name}</p>
                                <p className="mt-1 text-xs text-neutral-600">{(paymentProof.size / (1024 * 1024)).toFixed(2)} MB</p>
                                <label htmlFor="dpPaymentProof" className="mt-2 inline-flex cursor-pointer items-center rounded-lg bg-black px-3 py-2 text-xs font-semibold text-white shadow-sm transition-colors hover:bg-neutral-800">
                                    Ganti file
                                </label>
                            </div>
                        </div>
                    ) : (
                        <div className="text-center">
                            <span className="mx-auto flex h-10 w-10 items-center justify-center rounded-xl bg-neutral-100 text-black">
                                <UploadIcon className="booking-upload-icon h-6 w-6" />
                            </span>
                            <p className="mt-2 text-sm font-bold text-public-text-primary">Unggah bukti transfer</p>
                            <p className="booking-upload-instruction mt-1 text-xs text-public-text-secondary">Pilih gambar atau dokumen bukti pembayaran</p>
                            <label htmlFor="dpPaymentProof" className="mt-2 inline-flex cursor-pointer items-center rounded-lg bg-black px-4 py-2 text-xs font-semibold text-white shadow-sm transition-colors hover:bg-neutral-800">
                                Pilih file
                            </label>
                            <p className="booking-upload-hint mt-1 text-[11px] text-neutral-600">PNG, JPG, PDF · Maksimal 10 MB</p>
                        </div>
                    )}
                    <input
                        id="dpPaymentProof"
                        name="dpPaymentProof"
                        type="file"
                        className="sr-only"
                        onChange={onFileChange}
                        accept="image/png, image/jpeg, image/jpg, application/pdf"
                    />
                </div>
                {paymentProof && (
                    <div className="booking-upload-selected mt-2 flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs text-emerald-800">
                        <span aria-hidden="true" className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-emerald-100 font-bold">✓</span>
                        <span>File berhasil dipilih dan siap dikirim.</span>
                    </div>
                )}
            </div>
        </div>
    </>
);
