import React from 'react';
import { Plus, Settings } from 'lucide-react';
import { CheckIcon, TrendingDownIcon } from '../../../../constants';
import { ExpenseTemplate } from '../../../../hooks/useExpenseTemplates';
import { ExtraChargeTemplate } from '../../../../hooks/useExtraChargeTemplates';
import RupiahInput from '../../../../shared/form/RupiahInput';
import { Card, CardType, FinancialPocket, Package, Profile } from '../../../../types';
import {
    ActiveTransactionFormMode,
    ProjectChargeDraft,
    ProjectExpenseDraft,
    ProjectPaymentDraft,
} from '../../hooks/useClientDetailModal';
import { formatCurrency } from '../../utils/clientHelpers';

interface ClientDetailTransactionFormsProps {
    projectId: string;
    mode: ActiveTransactionFormMode;
    remainingBalance: number;
    profile: Profile;
    cards: Card[];
    pockets: FinancialPocket[];
    packagesByRegion: [string, Package[]][];
    templates: ExtraChargeTemplate[];
    templateCategories: [string, ExtraChargeTemplate[]][];
    expenseTemplateCategories: [string, ExpenseTemplate[]][];
    newPayment?: ProjectPaymentDraft;
    savingPayment: boolean;
    onPaymentChange: (projectId: string, field: 'amount' | 'destinationCardId', value: string) => void;
    onPaymentProofChange: (projectId: string, file: File | null) => void;
    onSubmitPayment: (projectId: string) => void;
    newExpense?: ProjectExpenseDraft;
    savingExpense: boolean;
    onExpenseChange: (projectId: string, field: 'date' | 'description' | 'amount' | 'category' | 'sourceId', value: string) => void;
    onApplyExpenseTemplate: (projectId: string, templateId: string) => void;
    onSubmitExpense: (projectId: string) => void;
    onCloseForm: () => void;
    selectedAddPkgId: string;
    onSelectAddPkg: (val: string) => void;
    onAddAdditionalPackage: (projectId: string, packageId: string) => void;
    newCharge?: ProjectChargeDraft;
    onChargeChange: (projectId: string, field: 'name' | 'amount', value: string) => void;
    onApplyTemplate: (projectId: string, template: { name: string; defaultAmount: number }) => void;
    onSetZeroAmount: (projectId: string) => void;
    onSubmitCharge: (projectId: string) => void;
    onOpenManageTemplates: () => void;
    onOpenManageExpenseTemplates: () => void;
}

export const ClientDetailTransactionForms: React.FC<ClientDetailTransactionFormsProps> = ({
    projectId,
    mode,
    remainingBalance,
    profile,
    cards,
    pockets,
    packagesByRegion,
    templates,
    templateCategories,
    expenseTemplateCategories,
    newPayment,
    savingPayment,
    onPaymentChange,
    onPaymentProofChange,
    onSubmitPayment,
    newExpense,
    savingExpense,
    onExpenseChange,
    onApplyExpenseTemplate,
    onSubmitExpense,
    onCloseForm,
    selectedAddPkgId,
    onSelectAddPkg,
    onAddAdditionalPackage,
    newCharge,
    onChargeChange,
    onApplyTemplate,
    onSetZeroAmount,
    onSubmitCharge,
    onOpenManageTemplates,
    onOpenManageExpenseTemplates,
}) => {
    if (!mode) return null;

    return (
        <div className="mb-4 bg-white rounded-xl border border-gray-300 shadow-sm overflow-hidden p-4 space-y-6">
            {mode === 'payment' && (
                <div>
                    <div className="flex items-center justify-between mb-3">
                        <h4 className="text-sm font-bold text-gray-950">Catat Pembayaran Masuk</h4>
                        <span className="text-xs font-semibold bg-gray-100 text-gray-800 px-2.5 py-1 rounded-md border border-gray-200">
                            Sisa Pembayaran: {formatCurrency(remainingBalance)}
                        </span>
                    </div>

                    {remainingBalance > 0 && (
                        <div className="mb-2 flex justify-end">
                            <button
                                type="button"
                                onClick={() => onPaymentChange(projectId, 'amount', String(remainingBalance))}
                                className="text-[10px] font-bold text-gray-700 underline underline-offset-2 hover:text-gray-950"
                                title="Isi otomatis dengan seluruh sisa pembayaran"
                            >
                                Isi otomatis sisa pembayaran
                            </button>
                        </div>
                    )}
                    {remainingBalance <= 0 ? (
                        <div className="px-4 py-3 flex items-center gap-2 bg-gray-50 rounded-lg text-gray-800 border border-gray-200">
                            <CheckIcon className="w-4 h-4 text-emerald-600" />
                            <span className="text-xs font-semibold">Semua pembayaran telah lunas — tidak ada sisa pembayaran.</span>
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-end">
                            <div className="sm:col-span-6 space-y-1.5">
                                <label htmlFor={`amount-${projectId}`} className="text-xs font-semibold text-brand-text-light flex items-center justify-between">
                                    <span>Jumlah Pembayaran (Rp)</span>
                                    <span className="text-[10px] font-normal text-brand-text-secondary">Maks: {formatCurrency(remainingBalance)}</span>
                                </label>
                                <RupiahInput
                                    id={`amount-${projectId}`}
                                    value={newPayment?.amount || ''}
                                    onChange={(raw) => onPaymentChange(projectId, 'amount', raw)}
                                    max={remainingBalance}
                                    className="w-full h-[42px] px-3.5 text-xs font-semibold bg-white border border-gray-300 rounded-xl text-gray-950 focus:outline-none focus:border-gray-600 focus:ring-1 focus:ring-gray-400"
                                    placeholder="Masukkan nominal bayar..."
                                />
                            </div>
                            <div className="sm:col-span-4 space-y-1.5">
                                <label htmlFor={`dest-${projectId}`} className="text-xs font-semibold text-brand-text-light">
                                    Tujuan Rekening / Kas
                                </label>
                                <select
                                    id={`dest-${projectId}`}
                                    value={newPayment?.destinationCardId || ''}
                                    onChange={e => onPaymentChange(projectId, 'destinationCardId', e.target.value)}
                                    className="w-full h-[42px] px-3 text-xs font-medium bg-white border border-gray-300 rounded-xl text-gray-950 focus:outline-none focus:border-gray-600 focus:ring-1 focus:ring-gray-400 cursor-pointer"
                                >
                                    <option value="">Pilih Tujuan Rekening / Kas...</option>
                                    {cards.map(c => (
                                        <option key={c.id} value={c.id}>
                                            {c.bankName} {c.lastFourDigits !== 'CASH' ? `**** ${c.lastFourDigits}` : '(Tunai)'}
                                        </option>
                                    ))}
                                </select>
                            </div>
                            <div className="sm:col-span-10 space-y-1.5">
                                <label htmlFor={`payment-proof-${projectId}`} className="text-xs font-semibold text-brand-text-light">Bukti Transfer (Opsional)</label>
                                <input
                                    id={`payment-proof-${projectId}`}
                                    type="file"
                                    accept="image/*"
                                    onChange={event => onPaymentProofChange(projectId, event.target.files?.[0] || null)}
                                    className="w-full h-[42px] px-3 py-2 text-xs bg-white border border-gray-300 rounded-xl text-gray-700 file:mr-3 file:border-0 file:bg-gray-100 file:px-2 file:py-1 file:text-xs file:font-semibold"
                                />
                            </div>
                            <div className="sm:col-span-2">
                                <button
                                    type="button"
                                    onClick={() => void onSubmitPayment(projectId)}
                                    disabled={savingPayment}
                                    className="w-full h-[42px] bg-gray-950 hover:bg-gray-800 text-white !py-0 flex items-center justify-center gap-1.5 text-xs font-bold rounded-xl shadow-sm transition-all active:scale-95"
                                >
                                    <CheckIcon className="w-3.5 h-3.5" />
                                    {savingPayment ? 'Mengunggah...' : 'Catat'}
                                </button>
                            </div>
                        </div>
                    )}
                </div>
            )}

            {mode === 'expense' && (
                <form
                    onSubmit={event => {
                        event.preventDefault();
                        void onSubmitExpense(projectId);
                    }}
                    className="space-y-3"
                >
                    <div>
                        <h4 className="text-sm font-bold text-gray-950">Catat Pengeluaran Acara</h4>
                        <p className="mt-0.5 text-xs text-gray-600">Transaksi ini masuk ke laporan pengeluaran dan tidak mengubah tagihan klien.</p>
                    </div>
                    <div>
                        <div className="mb-1 flex items-center justify-between gap-2">
                            <label htmlFor={`expense-template-${projectId}`} className="text-xs font-semibold text-brand-text-light">
                                Template Pengeluaran
                            </label>
                            <button
                                type="button"
                                onClick={onOpenManageExpenseTemplates}
                                className="inline-flex items-center gap-1.5 rounded-lg border border-gray-300 bg-white px-2.5 py-1 text-[11px] font-semibold text-gray-700 transition-all hover:bg-gray-100 hover:text-gray-950 active:scale-95"
                                title="Kelola template pengeluaran / biaya yang sering dipakai"
                            >
                                <Settings className="h-3.5 w-3.5" />
                                <span>Kelola Template</span>
                            </button>
                        </div>
                        <select
                            id={`expense-template-${projectId}`}
                            defaultValue=""
                            onChange={event => {
                                const val = event.target.value;
                                if (val) onApplyExpenseTemplate(projectId, val);
                                event.target.value = '';
                            }}
                            className="h-[42px] w-full rounded-xl border border-gray-300 bg-white px-3 text-xs font-medium text-gray-950 focus:border-brand-accent focus:outline-none focus:ring-1 focus:ring-brand-accent cursor-pointer"
                        >
                            <option value="">Pilih dari Template Pengeluaran (opsional)...</option>
                            {expenseTemplateCategories.map(([category, items]) => (
                                <optgroup key={category} label={category}>
                                    {items.map(t => (
                                        <option key={t.id} value={t.id}>
                                            {t.name}{t.defaultAmount > 0 ? ` — ${formatCurrency(t.defaultAmount)}` : ''}
                                        </option>
                                    ))}
                                </optgroup>
                            ))}
                        </select>
                    </div>
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                        <label className="space-y-1 text-xs font-semibold text-brand-text-light">
                            Tanggal
                            <input
                                type="date"
                                required
                                value={newExpense?.date || ''}
                                onChange={event => onExpenseChange(projectId, 'date', event.target.value)}
                                className="h-[42px] w-full rounded-xl border border-gray-300 bg-white px-3 text-xs font-medium text-gray-950 focus:border-brand-accent focus:outline-none focus:ring-1 focus:ring-brand-accent"
                            />
                        </label>
                        <label className="space-y-1 text-xs font-semibold text-brand-text-light">
                            Jumlah (Rp)
                            <RupiahInput
                                value={newExpense?.amount || ''}
                                onChange={value => onExpenseChange(projectId, 'amount', value)}
                                className="h-[42px] w-full rounded-xl border border-gray-300 bg-white px-3 text-xs font-semibold text-gray-950 focus:border-brand-accent focus:outline-none focus:ring-1 focus:ring-brand-accent"
                                placeholder="0"
                            />
                        </label>
                    </div>
                    <label className="block space-y-1 text-xs font-semibold text-brand-text-light">
                        Deskripsi
                        <input
                            type="text"
                            required
                            value={newExpense?.description || ''}
                            onChange={event => onExpenseChange(projectId, 'description', event.target.value)}
                            className="h-[42px] w-full rounded-xl border border-gray-300 bg-white px-3 text-xs font-medium text-gray-950 focus:border-brand-accent focus:outline-none focus:ring-1 focus:ring-brand-accent"
                            placeholder="Contoh: Transportasi kru"
                        />
                    </label>
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                        <label className="space-y-1 text-xs font-semibold text-brand-text-light">
                            Kategori
                            <select
                                required
                                value={newExpense?.category || ''}
                                onChange={event => onExpenseChange(projectId, 'category', event.target.value)}
                                className="h-[42px] w-full rounded-xl border border-gray-300 bg-white px-3 text-xs font-medium text-gray-950 focus:border-brand-accent focus:outline-none focus:ring-1 focus:ring-brand-accent"
                            >
                                {(profile.expenseCategories.length ? profile.expenseCategories : ['Biaya Acara']).map(category => (
                                    <option key={category} value={category}>{category}</option>
                                ))}
                            </select>
                        </label>
                        <label className="space-y-1 text-xs font-semibold text-brand-text-light">
                            Sumber dana
                            <select
                                required
                                value={newExpense?.sourceId || ''}
                                onChange={event => onExpenseChange(projectId, 'sourceId', event.target.value)}
                                className="h-[42px] w-full rounded-xl border border-gray-300 bg-white px-3 text-xs font-medium text-gray-950 focus:border-brand-accent focus:outline-none focus:ring-1 focus:ring-brand-accent"
                            >
                                <option value="">Pilih sumber dana...</option>
                                <optgroup label="Kartu / Kas">
                                    {cards.map(card => (
                                        <option key={card.id} value={`card-${card.id}`}>
                                            {card.cardHolderName} · {card.bankName} {card.cardType !== CardType.TUNAI ? `**** ${card.lastFourDigits}` : '(Tunai)'} · {formatCurrency(card.balance)}
                                        </option>
                                    ))}
                                </optgroup>
                                <optgroup label="Kantong">
                                    {pockets.map(pocket => (
                                        <option key={pocket.id} value={`pocket-${pocket.id}`}>
                                            {pocket.name} · {formatCurrency(pocket.amount)}
                                        </option>
                                    ))}
                                </optgroup>
                            </select>
                        </label>
                    </div>
                    <div className="flex justify-end gap-2">
                        <button
                            type="button"
                            onClick={onCloseForm}
                            className="min-h-10 rounded-lg border border-gray-300 bg-white px-3 py-2 text-xs font-semibold text-gray-700 hover:bg-gray-50"
                        >
                            Batal
                        </button>
                        <button
                            type="submit"
                            disabled={savingExpense}
                            className="inline-flex min-h-10 items-center gap-1.5 rounded-lg bg-red-700 px-3 py-2 text-xs font-bold text-white hover:bg-red-800 disabled:cursor-wait disabled:opacity-60"
                        >
                            <TrendingDownIcon className="h-3.5 w-3.5" />
                            {savingExpense ? 'Menyimpan...' : 'Simpan Pengeluaran'}
                        </button>
                    </div>
                </form>
            )}

            {mode === 'charges' && (
                <div>
                    <div className="flex justify-between items-center mb-3">
                        <h4 className="text-sm font-bold text-gray-950">Tambah Biaya Tambahan / Package</h4>
                        <button
                            type="button"
                            onClick={onOpenManageTemplates}
                            className="inline-flex items-center gap-1.5 text-xs font-semibold text-gray-700 hover:text-gray-950 bg-white hover:bg-gray-100 border border-gray-300 px-2.5 py-1.5 rounded-xl transition-all active:scale-95"
                            title="Kelola template biaya tambahan & bonus otomatis"
                        >
                            <Settings className="w-3.5 h-3.5" />
                            <span>Kelola Template</span>
                        </button>
                    </div>

                    <div className="space-y-4">
                        <div>
                            <h5 className="text-xs font-bold text-gray-950 mb-1.5">Pilih Package Tambahan</h5>
                            <div className="flex gap-2">
                                <select
                                    id={`charge-package-${projectId}`}
                                    value={selectedAddPkgId}
                                    onChange={e => onSelectAddPkg(e.target.value)}
                                    className="flex-1 h-[42px] px-3 text-xs font-medium bg-white border border-gray-300 rounded-lg text-gray-950 focus:outline-none focus:border-gray-600 focus:ring-1 focus:ring-gray-400 cursor-pointer"
                                >
                                    <option value="">Pilih Package Tambahan...</option>
                                    {packagesByRegion.map(([region, items]) => (
                                        <optgroup key={region} label={region}>
                                            {items.map(pkgItem => (
                                                <option key={pkgItem.id} value={pkgItem.id}>
                                                    {pkgItem.name} — {formatCurrency(pkgItem.price)}
                                                </option>
                                            ))}
                                        </optgroup>
                                    ))}
                                </select>
                                <button
                                    type="button"
                                    onClick={() => {
                                        if (!selectedAddPkgId) return;
                                        onAddAdditionalPackage(projectId, selectedAddPkgId);
                                        onSelectAddPkg('');
                                    }}
                                    disabled={!selectedAddPkgId}
                                    className="h-[42px] px-4 bg-gray-950 hover:bg-gray-800 disabled:bg-gray-300 disabled:text-gray-500 text-white flex items-center justify-center gap-1.5 text-xs font-bold rounded-lg shadow-sm transition-all active:scale-95 whitespace-nowrap"
                                >
                                    <Plus className="w-3.5 h-3.5" />
                                    Pilih
                                </button>
                            </div>
                        </div>

                        <div>
                            <select
                                id={`charge-template-${projectId}`}
                                defaultValue=""
                                onChange={e => {
                                    const val = e.target.value;
                                    if (!val) return;
                                    const t = templates.find(item => item.name === val);
                                    if (t) {
                                        onApplyTemplate(projectId, { name: t.name, defaultAmount: t.defaultAmount });
                                    }
                                    e.target.value = '';
                                }}
                                className="w-full h-[42px] px-3 text-xs font-medium bg-white border border-gray-300 rounded-lg text-gray-950 focus:outline-none focus:border-gray-600 focus:ring-1 focus:ring-gray-400 cursor-pointer"
                            >
                                <option value="">Pilih dari Template Biaya Tambahan...</option>
                                {templateCategories.map(([category, items]) => (
                                    <optgroup key={category} label={category}>
                                        {items.map(t => (
                                            <option key={`${category}-${t.name}`} value={t.name}>
                                                {t.name} — {t.defaultAmount === 0 ? 'Gratis (Rp 0)' : formatCurrency(t.defaultAmount)}
                                            </option>
                                        ))}
                                    </optgroup>
                                ))}
                            </select>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-end pt-1">
                            <div className="sm:col-span-6 space-y-1.5">
                                <label htmlFor={`charge-name-${projectId}`} className="text-xs font-semibold text-brand-text-light">
                                    Nama Biaya Tambahan Manual
                                </label>
                                <input
                                    type="text"
                                    id={`charge-name-${projectId}`}
                                    value={newCharge?.name || ''}
                                    onChange={e => onChargeChange(projectId, 'name', e.target.value)}
                                    className="w-full h-[42px] px-3.5 text-xs bg-brand-bg border border-brand-border rounded-xl text-brand-text-primary focus:outline-none focus:border-brand-accent focus:ring-1 focus:ring-brand-accent"
                                    placeholder="Contoh: Overtime Kru 1 Jam / Drone Aerial / Bonus"
                                />
                            </div>
                            <div className="sm:col-span-4 space-y-1.5">
                                <div className="flex items-center justify-between">
                                    <label htmlFor={`charge-amount-${projectId}`} className="text-xs font-semibold text-brand-text-light">
                                        Jumlah Biaya (Rp)
                                    </label>
                                    <button
                                        type="button"
                                        onClick={() => onSetZeroAmount(projectId)}
                                        className="text-[10px] font-bold text-gray-800 bg-gray-100 hover:bg-gray-200 border border-gray-300 px-2 py-0.5 rounded transition-all active:scale-95"
                                        title="Set sebagai Gratis / Bonus (Rp 0)"
                                    >
                                        Set Rp 0 (Gratis)
                                    </button>
                                </div>
                                <RupiahInput
                                    id={`charge-amount-${projectId}`}
                                    value={newCharge?.amount ?? ''}
                                    onChange={raw => onChargeChange(projectId, 'amount', raw)}
                                    className="w-full h-[42px] px-3.5 text-xs font-semibold bg-white border border-gray-300 rounded-xl text-gray-950 focus:outline-none focus:border-gray-600 focus:ring-1 focus:ring-gray-400"
                                    placeholder="0"
                                />
                            </div>
                            <div className="sm:col-span-2">
                                <button
                                    type="button"
                                    onClick={() => onSubmitCharge(projectId)}
                                    className="w-full h-[42px] bg-gray-950 hover:bg-gray-800 text-white !py-0 flex items-center justify-center gap-1.5 text-xs font-bold rounded-xl shadow-sm transition-all active:scale-95"
                                >
                                    <Plus className="w-3.5 h-3.5" />
                                    Tambah
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};
