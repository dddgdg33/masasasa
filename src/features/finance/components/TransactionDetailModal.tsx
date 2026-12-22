import React, { useEffect } from 'react';
import { X } from 'lucide-react';
import { Transaction, TransactionType } from '../../../types';
import { formatCurrency } from '../../../utils/currency';

interface TransactionDetailModalProps {
    transaction: Transaction;
    onClose: () => void;
    onEdit: (transaction: Transaction) => void;
}

export const TransactionDetailModal: React.FC<TransactionDetailModalProps> = ({
    transaction,
    onClose,
    onEdit,
}) => {
    useEffect(() => {
        const onKeyDown = (event: KeyboardEvent) => {
            if (event.key === 'Escape') onClose();
        };
        document.addEventListener('keydown', onKeyDown);
        return () => document.removeEventListener('keydown', onKeyDown);
    }, [onClose]);

    return (
    <div
        className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs"
        onClick={onClose}
    >
        <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="transaction-detail-title"
            className="w-full max-w-md max-h-[90vh] overflow-y-auto rounded-2xl border border-brand-border bg-brand-surface p-5 shadow-xl sm:p-6"
            onClick={event => event.stopPropagation()}
        >
            <div className="flex items-center justify-between gap-3 border-b border-brand-border pb-3">
                <div className="min-w-0">
                    <h3 id="transaction-detail-title" className="text-sm font-bold text-brand-text-primary">
                        Detail Transaksi
                    </h3>
                    <p className="mt-0.5 truncate font-mono text-[10px] text-brand-text-secondary">
                        {transaction.id}
                    </p>
                </div>
                <button
                    type="button"
                    onClick={onClose}
                    className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg text-brand-text-secondary transition-[background-color,transform] duration-150 hover:bg-brand-bg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-accent/40 active:scale-95"
                    aria-label="Tutup detail transaksi"
                >
                    <X className="h-5 w-5" />
                </button>
            </div>

            <div className="space-y-3 text-xs">
                <div className="flex justify-between gap-4 border-b border-brand-border/50 py-1.5">
                    <span className="text-brand-text-secondary">Tipe</span>
                    <span className={`font-bold ${transaction.type === TransactionType.INCOME ? 'text-emerald-600' : 'text-rose-500'}`}>
                        {transaction.type === TransactionType.INCOME ? 'Pemasukan (+)' : 'Pengeluaran (-)'}
                    </span>
                </div>
                <div className="flex justify-between gap-4 border-b border-brand-border/50 py-1.5">
                    <span className="text-brand-text-secondary">Jumlah</span>
                    <span className={`text-sm font-black ${transaction.type === TransactionType.INCOME ? 'text-[#166534]' : 'text-[#DC2626]'}`}>
                        {formatCurrency(transaction.amount)}
                    </span>
                </div>
                <div className="flex justify-between gap-4 border-b border-brand-border/50 py-1.5">
                    <span className="text-brand-text-secondary">Tanggal</span>
                    <span className="text-right font-semibold text-brand-text-primary">
                        {new Date(transaction.date).toLocaleDateString('id-ID', {
                            weekday: 'long',
                            day: 'numeric',
                            month: 'long',
                            year: 'numeric',
                        })}
                    </span>
                </div>
                <div className="flex justify-between gap-4 border-b border-brand-border/50 py-1.5">
                    <span className="text-brand-text-secondary">Kategori</span>
                    <span className="text-right font-semibold text-brand-text-primary">
                        {transaction.category || '-'}
                    </span>
                </div>
                {transaction.method && (
                    <div className="flex justify-between gap-4 border-b border-brand-border/50 py-1.5">
                        <span className="text-brand-text-secondary">Metode Pembayaran</span>
                        <span className="text-right font-semibold text-brand-text-primary">
                            {transaction.method}
                        </span>
                    </div>
                )}
                <div className="pt-1">
                    <span className="mb-1 block text-brand-text-secondary">Deskripsi</span>
                    <p className="rounded-xl bg-brand-bg p-3 text-xs font-medium leading-relaxed text-brand-text-primary">
                        {transaction.description || 'Tidak ada deskripsi'}
                    </p>
                </div>
            </div>

            <div className="flex justify-end gap-2 pt-1">
                <button
                    type="button"
                    onClick={() => {
                        onClose();
                        onEdit(transaction);
                    }}
                    className="min-h-11 rounded-xl bg-orange-600 px-4 py-2 text-xs font-bold text-white transition-[background-color,transform] duration-150 hover:bg-orange-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-500/50 active:scale-[0.97]"
                >
                    Edit Transaksi
                </button>
                <button
                    type="button"
                    onClick={onClose}
                    className="min-h-11 rounded-xl bg-brand-bg px-4 py-2 text-xs font-bold text-brand-text-primary transition-[background-color,transform] duration-150 hover:bg-brand-border focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-accent/40 active:scale-[0.97]"
                >
                    Tutup
                </button>
            </div>
        </section>
    </div>
    );
};
