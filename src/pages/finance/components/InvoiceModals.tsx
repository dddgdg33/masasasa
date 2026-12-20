import React from 'react';
import Modal from '../../../shared/ui/Modal';
import { InvoiceDoc } from '../../../features/finance/hooks/useInvoices';
import { ReceiptEditFormState } from '../hooks/useInvoicePageManager';

interface DeleteConfirmModalProps {
    doc: InvoiceDoc | null;
    isDeleting: boolean;
    onConfirm: () => void;
    onCancel: () => void;
}

export const InvoiceDeleteConfirmModal: React.FC<DeleteConfirmModalProps> = ({
    doc,
    isDeleting,
    onConfirm,
    onCancel,
}) => (
    <Modal isOpen={!!doc} onClose={onCancel} title="Konfirmasi Hapus" size="sm">
        <div className="space-y-4">
            <p className="text-sm text-brand-text-secondary">
                Yakin ingin menghapus{' '}
                <span className="font-bold text-brand-text-primary">
                    {doc?.kind === 'invoice' ? 'invoice' : 'tanda terima'}
                </span>{' '}
                <span className="font-mono text-brand-accent">{doc?.number}</span> untuk pengantin{' '}
                <span className="font-bold text-brand-text-primary">{doc?.clientName}</span>?
            </p>
            {doc?.kind === 'invoice' && (
                <p className="text-xs text-red-400 bg-red-500/10 border border-red-500/20 rounded-lg px-3 py-2">
                    ⚠️ Menghapus invoice akan menghapus seluruh data acara terkait secara permanen.
                </p>
            )}
            <div className="flex justify-end gap-2 pt-2">
                <button
                    onClick={onCancel}
                    disabled={isDeleting}
                    className="button-secondary px-4 py-2 text-sm"
                >
                    Batal
                </button>
                <button
                    onClick={onConfirm}
                    disabled={isDeleting}
                    className="px-4 py-2 text-sm font-semibold rounded-xl bg-red-500 hover:bg-red-600 text-white transition-colors disabled:opacity-50"
                >
                    {isDeleting ? 'Menghapus...' : 'Hapus'}
                </button>
            </div>
        </div>
    </Modal>
);

interface ReceiptEditModalProps {
    isOpen: boolean;
    receiptForm: ReceiptEditFormState;
    setReceiptForm: React.Dispatch<React.SetStateAction<ReceiptEditFormState>>;
    onClose: () => void;
    onSubmit: (event: React.FormEvent) => void;
}

export const ReceiptEditModal: React.FC<ReceiptEditModalProps> = ({
    isOpen,
    receiptForm,
    setReceiptForm,
    onClose,
    onSubmit,
}) => (
    <Modal isOpen={isOpen} onClose={onClose} title="Edit Tanda Terima" size="lg">
        <form onSubmit={onSubmit} className="space-y-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <label className="input-group">
                    <span className="input-label">Tanggal</span>
                    <input
                        type="date"
                        value={receiptForm.date}
                        onChange={event => setReceiptForm(prev => ({ ...prev, date: event.target.value }))}
                        className="input-field"
                        required
                    />
                </label>
                <label className="input-group">
                    <span className="input-label">Jumlah</span>
                    <input
                        type="number"
                        min="0"
                        step="1"
                        value={receiptForm.amount}
                        onChange={event => setReceiptForm(prev => ({ ...prev, amount: event.target.value }))}
                        className="input-field"
                        required
                    />
                </label>
            </div>
            <label className="input-group">
                <span className="input-label">Deskripsi</span>
                <input
                    type="text"
                    value={receiptForm.description}
                    onChange={event => setReceiptForm(prev => ({ ...prev, description: event.target.value }))}
                    className="input-field"
                    required
                />
            </label>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <label className="input-group">
                    <span className="input-label">Kategori</span>
                    <input
                        type="text"
                        value={receiptForm.category}
                        onChange={event => setReceiptForm(prev => ({ ...prev, category: event.target.value }))}
                        className="input-field"
                        required
                    />
                </label>
                <label className="input-group">
                    <span className="input-label">Metode pembayaran</span>
                    <select
                        value={receiptForm.method}
                        onChange={event => setReceiptForm(prev => ({ ...prev, method: event.target.value }))}
                        className="input-field"
                        required
                    >
                        <option value="Transfer Bank">Transfer Bank</option>
                        <option value="Tunai">Tunai</option>
                        <option value="E-Wallet">E-Wallet</option>
                        <option value="Kartu Kredit">Kartu Kredit</option>
                    </select>
                </label>
            </div>
            <div className="flex justify-end gap-2 border-t border-brand-border pt-4">
                <button type="button" onClick={onClose} className="button-secondary">
                    Batal
                </button>
                <button type="submit" className="button-primary">
                    Simpan Perubahan
                </button>
            </div>
        </form>
    </Modal>
);
