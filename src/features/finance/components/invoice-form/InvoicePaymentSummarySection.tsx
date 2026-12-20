import React from 'react';
import {
  DollarSign,
  Tag,
  Lock,
  Info,
  Upload,
  Trash2,
} from 'lucide-react';
import { PaymentStatus } from '../../../../types';
import { formatCurrency as formatIdr } from '../../../../utils/currency';
import RupiahInput from '../../../../shared/form/RupiahInput';
import { InvoiceFormData } from '../../types/invoiceForm';

const formatCurrency = (val: number) => formatIdr(val || 0);

interface InvoicePaymentSummarySectionProps {
  formData: InvoiceFormData;
  isEditMode: boolean;
  balanceDue: number;
  uploadingProofKey: string | null;
  onFieldChange: <K extends keyof InvoiceFormData>(field: K, value: InvoiceFormData[K]) => void;
  onReplaceProof: (key: string, file?: File) => Promise<void>;
  onDeleteProof: (key: string) => void;
}

export const InvoicePaymentSummarySection: React.FC<InvoicePaymentSummarySectionProps> = ({
  formData,
  isEditMode,
  balanceDue,
  uploadingProofKey,
  onFieldChange,
  onReplaceProof,
  onDeleteProof,
}) => (
  <>
    {/* Section 4: Biaya Tambahan & Diskon */}
    <div className="bg-brand-surface rounded-2xl p-4 sm:p-5 border border-brand-border space-y-4">
      <div className="flex items-center gap-2 border-b border-brand-border pb-3">
        <Tag className="w-4 h-4 text-brand-accent shrink-0" />
        <h4 className="text-sm font-bold text-brand-text-primary">
          Biaya Tambahan & Diskon
        </h4>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {/* Biaya Transport */}
        <div className="space-y-1.5">
          <label className="text-xs font-semibold text-brand-text-secondary">
            Biaya Transportasi / Akomodasi (Rp)
          </label>
          <RupiahInput
            value={String(formData.transportCost || '')}
            onChange={(raw) => onFieldChange('transportCost', Number(raw) || 0)}
            placeholder="0"
            className="w-full px-3.5 py-2.5 rounded-xl border border-brand-border bg-brand-surface text-brand-text-primary text-xs font-medium focus:outline-none focus:ring-2 focus:ring-brand-accent/40"
          />
          <p className="text-[11px] text-brand-text-secondary">
            Biaya bensin, tol, atau perjalanan luar kota jika ada
          </p>
        </div>

        {/* Diskon */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <label className="text-xs font-semibold text-brand-text-secondary">
              Potongan Harga / Diskon
            </label>
            <div className="inline-flex rounded-lg border border-brand-border bg-brand-bg p-0.5 text-[11px] font-bold">
              <button
                type="button"
                onClick={() => onFieldChange('discountType', 'fixed')}
                className={`px-2 py-0.5 rounded transition-all ${
                  formData.discountType === 'fixed'
                    ? 'bg-brand-surface text-brand-accent shadow-sm'
                    : 'text-brand-text-secondary'
                }`}
              >
                Rp
              </button>
              <button
                type="button"
                onClick={() => onFieldChange('discountType', 'percentage')}
                className={`px-2 py-0.5 rounded transition-all ${
                  formData.discountType === 'percentage'
                    ? 'bg-brand-surface text-brand-accent shadow-sm'
                    : 'text-brand-text-secondary'
                }`}
              >
                %
              </button>
            </div>
          </div>

          {formData.discountType === 'percentage' ? (
            <div className="relative">
              <input
                type="number"
                min="0"
                max="100"
                value={formData.discountValue || ''}
                onChange={(e) => onFieldChange('discountValue', Number(e.target.value) || 0)}
                placeholder="0"
                className="w-full px-3.5 py-2.5 rounded-xl border border-brand-border bg-brand-surface text-brand-text-primary text-xs font-medium focus:outline-none focus:ring-2 focus:ring-brand-accent/40"
              />
              <div className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-bold text-brand-text-secondary">
                % ({formatCurrency(formData.discountAmount)})
              </div>
            </div>
          ) : (
            <RupiahInput
              value={String(formData.discountValue || '')}
              onChange={(raw) => onFieldChange('discountValue', Number(raw) || 0)}
              placeholder="0"
              className="w-full px-3.5 py-2.5 rounded-xl border border-brand-border bg-brand-surface text-brand-text-primary text-xs font-medium focus:outline-none focus:ring-2 focus:ring-brand-accent/40"
            />
          )}
        </div>
      </div>
    </div>

    {/* Section 5: Ringkasan Total & Pembayaran */}
    <div className="bg-brand-surface rounded-2xl p-4 sm:p-5 border border-brand-border space-y-4">
      <div className="flex items-center gap-2 border-b border-brand-border pb-3">
        <DollarSign className="w-4 h-4 text-brand-accent shrink-0" />
        <h4 className="text-sm font-bold text-brand-text-primary">
          Ringkasan Pembayaran & Status
        </h4>
      </div>

      {/* In edit mode: show informational note about payment source of truth */}
      {isEditMode && (
        <div className="flex items-start gap-2 p-3 rounded-xl bg-blue-500/8 border border-blue-500/20 text-xs text-blue-600 dark:text-blue-400">
          <Info className="w-4 h-4 shrink-0 mt-0.5" />
          <span>
            <strong>Pembayaran dikunci.</strong> Nilai &ldquo;Sudah Dibayar&rdquo; dihitung otomatis dari total transaksi pembayaran nyata untuk invoice ini.
            Ubah tanggal DP di bawah bila tanggal masuk berbeda. Untuk menambah pembayaran, gunakan fitur <strong>Tambah Transaksi</strong> di menu Keuangan.
          </span>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Input Pembayaran Awal / DP */}
        <div className="space-y-4">
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-brand-text-secondary flex items-center gap-1.5">
              Sudah Dibayar / Uang Muka (DP) (Rp)
              {isEditMode && <Lock className="w-3 h-3 text-blue-500" />}
            </label>
            {isEditMode ? (
              <div className="w-full px-3.5 py-2.5 rounded-xl border border-blue-300/40 bg-blue-500/5 text-brand-text-primary text-xs font-bold flex items-center gap-2">
                <Lock className="w-3.5 h-3.5 text-blue-500 shrink-0" />
                <span className="font-mono">
                  {new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(formData.amountPaid)}
                </span>
                <span className="text-brand-text-secondary font-normal">(dari transaksi)</span>
              </div>
            ) : (
              <>
                <RupiahInput
                  value={String(formData.amountPaid || '')}
                  onChange={(raw) => onFieldChange('amountPaid', Number(raw) || 0)}
                  placeholder="0"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-brand-border bg-brand-surface text-brand-text-primary text-xs font-medium focus:outline-none focus:ring-2 focus:ring-brand-accent/40"
                />
                <p className="text-[11px] text-brand-text-secondary">
                  Masukkan nominal jika pengantin telah menyetor DP saat invoice dibuat
                </p>
              </>
            )}
          </div>

          {isEditMode && (
            <div className="space-y-1.5">
              <label htmlFor="invoice-payment-date" className="text-xs font-semibold text-brand-text-secondary">
                Edit / Tanggal DP Masuk
              </label>
              <input
                id="invoice-payment-date"
                type="date"
                value={formData.paymentDate || ''}
                onChange={(e) => onFieldChange('paymentDate', e.target.value)}
                disabled={!formData.paymentDateTransactionId}
                className="w-full px-3.5 py-2.5 rounded-xl border border-brand-border bg-brand-surface text-brand-text-primary text-xs focus:outline-none focus:ring-2 focus:ring-brand-accent/40 font-medium disabled:cursor-not-allowed disabled:bg-brand-bg disabled:text-brand-text-secondary"
              />
              {!formData.paymentDateTransactionId && (
                <p className="text-[11px] text-brand-text-secondary">Belum ada transaksi pembayaran yang dapat disesuaikan.</p>
              )}
            </div>
          )}

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-brand-text-secondary flex items-center gap-1.5">
              Status Pembayaran
              {isEditMode && <Lock className="w-3 h-3 text-blue-500" />}
            </label>
            {isEditMode ? (
              <div className="w-full px-3.5 py-2.5 rounded-xl border border-blue-300/40 bg-blue-500/5 text-brand-text-primary text-xs font-bold flex items-center gap-2">
                <Lock className="w-3.5 h-3.5 text-blue-500 shrink-0" />
                <span>{
                  formData.paymentStatus === PaymentStatus.LUNAS ? 'Lunas (Paid in Full)'
                  : formData.paymentStatus === PaymentStatus.DP_TERBAYAR ? 'DP Terbayar (Partial Paid)'
                  : 'Belum Bayar (Unpaid)'
                }</span>
                <span className="text-brand-text-secondary font-normal">(otomatis)</span>
              </div>
            ) : (
              <select
                value={formData.paymentStatus}
                onChange={(e) => onFieldChange('paymentStatus', e.target.value as PaymentStatus)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-brand-border bg-brand-surface text-brand-text-primary text-xs font-bold focus:outline-none focus:ring-2 focus:ring-brand-accent/40"
              >
                <option value={PaymentStatus.BELUM_BAYAR}>Belum Bayar (Unpaid)</option>
                <option value={PaymentStatus.DP_TERBAYAR}>DP Terbayar (Partial Paid)</option>
                <option value={PaymentStatus.LUNAS}>Lunas (Paid in Full)</option>
              </select>
            )}
          </div>
        </div>

        {isEditMode && (
          <div className="space-y-3 border-t border-brand-border pt-4">
            <div>
              <h5 className="text-xs font-bold text-brand-text-primary">Lampiran Bukti Transfer</h5>
              <p className="mt-1 text-[11px] text-brand-text-secondary">Ganti atau hapus bukti satu per satu. Perubahan diterapkan setelah invoice disimpan.</p>
            </div>
            {formData.dpProofUrl || formData.paymentProofs.length > 0 ? (
              <div className="grid grid-cols-1 gap-3">
                {formData.dpProofUrl && (
                  <div className="flex items-center gap-3 rounded-xl border border-brand-border p-3">
                    <a href={formData.dpProofUrl} target="_blank" rel="noopener noreferrer" title="Lihat bukti transfer DP">
                      <img src={formData.dpProofUrl} alt="Bukti transfer DP" className="h-16 w-20 rounded-lg border border-brand-border object-cover" loading="lazy" decoding="async" />
                    </a>
                    <div className="min-w-0 flex-1">
                      <p className="break-words text-xs font-semibold text-brand-text-primary">Bukti Transfer DP</p>
                      <div className="mt-2 flex items-center gap-2">
                        <label htmlFor="replace-dp-proof" title="Unggah ulang bukti DP" className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-brand-border text-brand-accent hover:bg-brand-bg">
                          <Upload className="h-4 w-4" />
                        </label>
                        <input id="replace-dp-proof" type="file" accept="image/*" disabled={uploadingProofKey === 'dp'} onChange={event => { void onReplaceProof('dp', event.target.files?.[0]); event.currentTarget.value = ''; }} className="sr-only" />
                        <button type="button" onClick={() => onDeleteProof('dp')} title="Hapus bukti DP" aria-label="Hapus bukti DP" className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-red-200 text-red-600 hover:bg-red-50">
                          <Trash2 className="h-4 w-4" />
                        </button>
                        {uploadingProofKey === 'dp' && <span className="text-[10px] text-brand-text-secondary">Mengunggah...</span>}
                      </div>
                    </div>
                  </div>
                )}
                {formData.paymentProofs.map((proof, index) => {
                  const key = `payment-${index}`;
                  return (
                    <div key={`${proof.url}-${index}`} className="flex items-center gap-3 rounded-xl border border-brand-border p-3">
                      <a href={proof.url} target="_blank" rel="noopener noreferrer" title="Lihat bukti pembayaran">
                        <img src={proof.url} alt={`Bukti pembayaran ${index + 1}`} className="h-16 w-20 rounded-lg border border-brand-border object-cover" loading="lazy" decoding="async" />
                      </a>
                      <div className="min-w-0 flex-1">
                        <p className="break-words text-xs font-semibold text-brand-text-primary">Bukti Pembayaran {index + 1}</p>
                        <p className="break-words text-[10px] text-brand-text-secondary">{formatCurrency(proof.amount)} · {proof.date}</p>
                        <div className="mt-2 flex items-center gap-2">
                          <label htmlFor={`replace-proof-${index}`} title="Unggah ulang bukti pembayaran" className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-brand-border text-brand-accent hover:bg-brand-bg">
                            <Upload className="h-4 w-4" />
                          </label>
                          <input id={`replace-proof-${index}`} type="file" accept="image/*" disabled={uploadingProofKey === key} onChange={event => { void onReplaceProof(key, event.target.files?.[0]); event.currentTarget.value = ''; }} className="sr-only" />
                          <button type="button" onClick={() => onDeleteProof(key)} title="Hapus bukti pembayaran" aria-label={`Hapus bukti pembayaran ${index + 1}`} className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-red-200 text-red-600 hover:bg-red-50">
                            <Trash2 className="h-4 w-4" />
                          </button>
                          {uploadingProofKey === key && <span className="text-[10px] text-brand-text-secondary">Mengunggah...</span>}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <p className="rounded-xl border border-dashed border-brand-border px-3 py-4 text-center text-xs text-brand-text-secondary">Belum ada bukti transfer pada invoice ini.</p>
            )}
          </div>
        )}

        {/* Financial Summary Card */}
        <div className="p-4 rounded-xl bg-brand-bg/60 border border-brand-border space-y-2.5 text-xs">
          <div className="flex justify-between items-center text-brand-text-secondary">
            <span>Subtotal Item Layanan:</span>
            <span className="font-semibold text-brand-text-primary">
              {formatCurrency(formData.subtotal - (formData.transportCost || 0))}
            </span>
          </div>

          {formData.transportCost > 0 && (
            <div className="flex justify-between items-center text-brand-text-secondary">
              <span>Biaya Transportasi:</span>
              <span className="font-semibold text-brand-text-primary">
                +{formatCurrency(formData.transportCost)}
              </span>
            </div>
          )}

          {formData.discountAmount > 0 && (
            <div className="flex justify-between items-center text-emerald-600 font-medium">
              <span>Diskon Potongan:</span>
              <span>-{formatCurrency(formData.discountAmount)}</span>
            </div>
          )}

          <div className="border-t border-brand-border/80 pt-2 flex justify-between items-center">
            <span className="text-sm font-bold text-brand-text-primary">Grand Total Pembayaran:</span>
            <span className="text-base font-black text-brand-accent">
              {formatCurrency(formData.grandTotal)}
            </span>
          </div>

          <div className="flex justify-between items-center text-brand-text-secondary">
            <span>Sudah Dibayar:</span>
            <span className="font-semibold text-[#166534]">
              {formatCurrency(formData.amountPaid)}
            </span>
          </div>

          <div className="border-t border-brand-border/60 pt-2 flex justify-between items-center font-bold">
            <span className="text-slate-700">Sisa Pembayaran:</span>
            <span className={balanceDue > 0 ? 'text-[#DC2626] font-black' : 'text-[#166534]'}>
              {formatCurrency(balanceDue)}
            </span>
          </div>
        </div>
      </div>
    </div>
  </>
);
