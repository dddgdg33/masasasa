import React, { useState } from 'react';
import { Project, Client, Package, Profile, Transaction } from '../../../types';
import Modal from '../../../shared/ui/Modal';
import { useInvoiceFormModal } from '../hooks/useInvoiceFormModal';
import InvoiceLineItemsEditor from './InvoiceLineItemsEditor';
import InvoicePreviewModal from './InvoicePreviewModal';
import { InvoiceClientSection } from './invoice-form/InvoiceClientSection';
import { InvoiceEventInfoSection } from './invoice-form/InvoiceEventInfoSection';
import { InvoicePaymentSummarySection } from './invoice-form/InvoicePaymentSummarySection';
import {
  CheckCircle2,
  AlertCircle,
  Loader2,
  Eye,
} from 'lucide-react';
import { uploadDpProof } from '../../../services/storage';

interface InvoiceFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  projectToEdit?: Project | null;
  clients: Client[];
  packages: Package[];
  /** All transactions — used to derive amountPaid from actual payment records in edit mode */
  transactions?: Transaction[];
  userProfile?: Profile;
  showNotification: (msg: string) => void;
  onSuccess: (savedProject: Project, newTransaction?: Transaction) => void;
}

const InvoiceFormModal: React.FC<InvoiceFormModalProps> = ({
  isOpen,
  onClose,
  projectToEdit,
  clients,
  packages,
  transactions,
  userProfile,
  showNotification,
  onSuccess,
}) => {
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);
  const [uploadingProofKey, setUploadingProofKey] = useState<string | null>(null);

  const {
    formData,
    isSubmitting,
    errorMsg,
    handleFieldChange,
    handleClientSelect,
    handleAddLineItem,
    handleUpdateLineItem,
    handleRemoveLineItem,
    handleSubmit,
  } = useInvoiceFormModal({
    isOpen,
    projectToEdit,
    clients,
    packages,
    transactions,
    showNotification,
    onSuccess: (project, newTx) => {
      onSuccess(project, newTx);
      onClose();
    },
  });

  const isEditMode = Boolean(formData.id);
  const modalTitle = isEditMode
    ? `Edit Invoice: ${formData.invoiceNumber || formData.title || 'Invoice'}`
    : 'Buat Invoice Manual Baru';

  const balanceDue = Math.max(0, formData.grandTotal - formData.amountPaid);

  const handleReplaceProof = async (key: string, file?: File) => {
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      showNotification('Pilih file gambar untuk bukti transfer.');
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      showNotification('Ukuran bukti transfer maksimal 10 MB.');
      return;
    }

    setUploadingProofKey(key);
    try {
      const url = await uploadDpProof(file);
      if (key === 'dp') {
        handleFieldChange('dpProofUrl', url);
      } else {
        const index = Number(key.replace('payment-', ''));
        handleFieldChange('paymentProofs', formData.paymentProofs.map((proof, proofIndex) =>
          proofIndex === index ? { ...proof, url } : proof,
        ));
      }
      showNotification('Bukti transfer berhasil diunggah. Simpan perubahan invoice untuk menerapkannya.');
    } catch (error) {
      console.error('[InvoiceFormModal] Payment proof upload failed:', error);
      showNotification('Gagal mengunggah bukti transfer. Coba lagi.');
    } finally {
      setUploadingProofKey(null);
    }
  };

  const handleDeleteProof = (key: string) => {
    if (key === 'dp') {
      handleFieldChange('dpProofUrl', '');
      return;
    }
    const index = Number(key.replace('payment-', ''));
    handleFieldChange('paymentProofs', formData.paymentProofs.filter((_, proofIndex) => proofIndex !== index));
  };

  const handleOpenPreview = () => {
    const hasClient = formData.isNewClient
      ? Boolean(formData.clientName.trim())
      : Boolean(formData.clientId || formData.clientName.trim());

    if (!hasClient) {
      showNotification('Silakan pilih atau masukkan nama pengantin terlebih dahulu untuk melihat pratinjau.');
      return;
    }

    if (formData.lineItems.length === 0) {
      showNotification('Tambahkan minimal 1 item layanan untuk melihat pratinjau.');
      return;
    }

    setIsPreviewOpen(true);
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={modalTitle} size="4xl">
      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Error Notification */}
        {errorMsg && (
          <div className="p-3.5 bg-red-500/10 border border-red-500/30 rounded-xl flex items-center gap-2.5 text-red-500 text-xs font-semibold">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        {/* Quick Preview & Guidance Bar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3 bg-brand-surface rounded-xl border border-brand-border">
          <p className="hidden sm:block text-xs text-brand-text-secondary">
            Lengkapi rincian pembayaran di bawah, lalu klik <span className="font-bold text-brand-text-primary">Pratinjau Invoice</span> untuk melihat dokumen read-only sebelum difinalisasi.
          </p>
          <button
            type="button"
            onClick={handleOpenPreview}
            className="inline-flex items-center justify-center gap-1.5 px-3.5 py-1.5 rounded-lg border border-brand-accent/30 bg-brand-accent/10 hover:bg-brand-accent/20 text-brand-accent text-xs font-bold transition-all shrink-0 w-full sm:w-auto self-start sm:self-center"
          >
            <Eye className="w-3.5 h-3.5" />
            <span>Pratinjau Invoice</span>
          </button>
        </div>

        <InvoiceClientSection
          formData={formData}
          clients={clients}
          isEditMode={isEditMode}
          onFieldChange={handleFieldChange}
          onClientSelect={handleClientSelect}
        />

        <InvoiceEventInfoSection
          formData={formData}
          onFieldChange={handleFieldChange}
        />

        {/* Section 3: Rincian Item Layanan (Line Items Editor) */}
        <div className="bg-brand-surface rounded-2xl p-4 sm:p-5 border border-brand-border">
          <InvoiceLineItemsEditor
            items={formData.lineItems}
            onAddItem={handleAddLineItem}
            onUpdateItem={handleUpdateLineItem}
            onRemoveItem={handleRemoveLineItem}
            packages={packages}
          />
        </div>

        <InvoicePaymentSummarySection
          formData={formData}
          isEditMode={isEditMode}
          balanceDue={balanceDue}
          uploadingProofKey={uploadingProofKey}
          onFieldChange={handleFieldChange}
          onReplaceProof={handleReplaceProof}
          onDeleteProof={handleDeleteProof}
        />

        {/* Section 6: Catatan / Syarat & Ketentuan */}
        <div className="bg-brand-surface rounded-2xl p-4 sm:p-5 border border-brand-border space-y-3">
          <label className="block text-xs font-bold text-brand-text-primary">
            Catatan Invoice / Ketentuan Pembayaran
          </label>
          <textarea
            rows={3}
            value={formData.notes}
            onChange={(e) => handleFieldChange('notes', e.target.value)}
            placeholder="Ketentuan transfer, nomor rekening, atau catatan khusus untuk pengantin..."
            className="w-full px-3.5 py-2.5 rounded-xl border border-brand-border bg-brand-surface text-brand-text-primary text-xs focus:outline-none focus:ring-2 focus:ring-brand-accent/40 font-medium leading-relaxed"
          />
        </div>

        {/* Modal Actions Footer */}
        <div className="flex flex-col-reverse sm:flex-row sm:justify-between items-center gap-3 pt-4 border-t border-brand-border">
          <button
            type="button"
            onClick={onClose}
            disabled={isSubmitting}
            className="button-secondary w-full sm:w-auto px-4 py-2 text-xs font-bold"
          >
            Batal
          </button>

          <div className="flex flex-col sm:flex-row items-center gap-2.5 w-full sm:w-auto">
            <button
              type="button"
              onClick={handleOpenPreview}
              disabled={isSubmitting}
              className="button-secondary w-full sm:w-auto px-3.5 py-2 text-xs font-bold flex items-center justify-center gap-2 border-brand-accent/40 text-brand-accent hover:bg-brand-accent/10 transition-colors"
              title="Lihat tampilan dokumen invoice sebelum finalisasi"
            >
              <Eye className="w-4 h-4" />
              <span>Pratinjau Invoice</span>
            </button>

            <button
              type="submit"
              disabled={isSubmitting}
              className="button-primary w-full sm:w-auto px-5 py-2 text-xs font-bold shadow-lg flex items-center justify-center gap-1.5"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin mr-1.5" />
                  <span>Menyimpan Invoice...</span>
                </>
              ) : (
                <>
                  <CheckCircle2 className="w-4 h-4 mr-1.5" />
                  <span>{isEditMode ? 'Simpan Perubahan' : 'Buat Invoice Sekarang'}</span>
                </>
              )}
            </button>
          </div>
        </div>
      </form>

      {/* ── Read-Only Invoice Preview Modal ──────────────────────────── */}
      <InvoicePreviewModal
        isOpen={isPreviewOpen}
        onClose={() => setIsPreviewOpen(false)}
        onConfirmFinalize={() => {
          setIsPreviewOpen(false);
          handleSubmit();
        }}
        isSubmitting={isSubmitting}
        formData={formData}
        profile={userProfile}
        packages={packages}
        isEditMode={isEditMode}
      />
    </Modal>
  );
};

export default InvoiceFormModal;
