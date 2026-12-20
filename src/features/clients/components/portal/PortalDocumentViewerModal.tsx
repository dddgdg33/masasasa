import React, { useState } from 'react';
import { Client, Package, Profile, Project, Transaction } from '../../../../types';
import { DownloadIcon } from '../../../../constants';
import Modal from '../../../../shared/ui/Modal';
import SignaturePad from '../../../../shared/ui/SignaturePad';
import InvoiceDocument from '../../../finance/components/InvoiceDocument';
import { downloadInvoicePdf, getLatestInvoicePaymentDate } from '../../../finance/utils/invoicePdf';
import { downloadReceiptPdf } from '../../utils/receiptPdf';
import { logger } from '../../../../utils/logger';
import { formatDocumentCurrency, formatPortalDate, PortalViewingDocument } from './portalUtils';

interface PortalDocumentViewerModalProps {
  viewingDocument: PortalViewingDocument | null;
  onClose: () => void;
  profile: Profile;
  packages: Package[];
  client: Client;
  projects: Project[];
  transactions: Transaction[];
}

export const PortalDocumentViewerModal: React.FC<PortalDocumentViewerModalProps> = ({
  viewingDocument,
  onClose,
  profile,
  packages,
  client,
  projects,
  transactions,
}) => {
  const [isSigning, setIsSigning] = useState(false);
  const [isDownloadingPDF, setIsDownloadingPDF] = useState(false);
  const [downloadError, setDownloadError] = useState('');

  const handleSaveSignature = (signature: string) => {
    logger.log('Saving signature:', signature?.substring(0, 50) + '...');
    setIsSigning(false);
  };

  const handleDownloadPDF = async () => {
    if (!viewingDocument) return;
    setIsDownloadingPDF(true);
    setDownloadError('');
    try {
      if (viewingDocument.type === 'invoice') {
        await downloadInvoicePdf({
          project: viewingDocument.project,
          profile,
          packages,
          client,
          issuedDate: getLatestInvoicePaymentDate(viewingDocument.project.id, transactions),
        });
        return;
      }
      const tx = viewingDocument.data;
      await downloadReceiptPdf({
        transaction: tx,
        project: tx.projectId ? (projects || []).find(p => p.id === tx.projectId) || null : null,
        profile,
        client,
      });
    } catch (error) {
      console.error('[ClientPortal][document.download] Failed to download document PDF:', error);
      setDownloadError('PDF gagal diunduh. Silakan coba lagi.');
    } finally {
      setIsDownloadingPDF(false);
    }
  };

  const renderBody = () => {
    if (!viewingDocument) return null;
    if (viewingDocument.type === 'invoice') {
      return (
        <InvoiceDocument
          id="invoice-document"
          project={viewingDocument.project}
          profile={profile}
          packages={packages}
          client={client}
          issuedDate={getLatestInvoicePaymentDate(viewingDocument.project.id, transactions)}
        />
      );
    }
    const tx = viewingDocument.data;
    const proj = tx.projectId ? (projects || []).find(p => p.id === tx.projectId) : null;
    return (
      <div id="receipt-document" className="p-4 sm:p-8 bg-white border border-slate-200 shadow-xl mx-auto w-full font-sans text-slate-900">
        <div className="flex justify-between items-start mb-10 pb-6 border-b-2 border-blue-600">
          <div>
            {profile.logoBase64
              ? <img src={profile.logoBase64} alt="Logo" className="h-14 object-contain mb-2" loading="lazy" decoding="async" />
              : <h2 className="text-xl font-bold text-blue-600 mb-1">{profile.companyName}</h2>
            }
            <p className="text-xs text-slate-500">{profile.address}</p>
          </div>
          <div className="text-right">
            <h1 className="text-2xl font-black text-slate-400 uppercase tracking-widest">Tanda Terima</h1>
            <p className="text-xs font-mono text-slate-500 mt-1">#{tx.id.slice(0, 8).toUpperCase()}</p>
          </div>
        </div>
        <div className="bg-slate-50 p-6 rounded-xl mb-8 border border-slate-100">
          <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-1">Status</p>
          <p className="text-xs font-bold text-emerald-600 uppercase mb-2">Telah Diterima Secara Sah</p>
          <p className="text-4xl font-black text-slate-900 tracking-tighter">{formatDocumentCurrency(tx.amount)}</p>
          <p className="text-xs text-slate-500 mt-2">Tanggal: <span className="font-bold text-slate-700">{formatPortalDate(tx.date)}</span></p>
        </div>
        <div className="space-y-3 mb-8">
          {[['Diterima Dari', client.name], ['Metode', tx.method]].map(([l, v]) => (
            <div key={l} className="flex justify-between text-sm py-2 border-b border-slate-100">
              <span className="text-slate-500">{l}</span><span className="font-bold text-slate-800">{v}</span>
            </div>
          ))}
          <div className="py-3">
            <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-2">Keterangan</p>
            <p className="text-sm text-slate-700 bg-slate-50 p-3 rounded-xl">{tx.description}</p>
          </div>
          {proj && (
            <div className="p-3 bg-blue-50 border border-blue-100 rounded-xl text-xs text-blue-700">
              <p className="font-bold mb-1">{proj.projectName}</p>
              <div className="flex justify-between">
                <span>Total: {formatDocumentCurrency(proj.totalCost)}</span>
                <span className="font-bold">Sisa: {formatDocumentCurrency(proj.totalCost - proj.amountPaid)}</span>
              </div>
            </div>
          )}
        </div>
        <div className="flex justify-between items-end pt-6 border-t border-slate-100">
          <p className="text-[10px] text-slate-400 italic">Dicetak oleh {profile.companyName}</p>
          <div className="text-center w-40">
            <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-3">Penerima,</p>
            <div className="h-16 flex items-center justify-center mb-1">
              {tx.vendorSignature
                ? <img src={tx.vendorSignature} alt="TTD" className="max-h-full object-contain" loading="lazy" decoding="async" />
                : <div className="h-px w-24 bg-slate-200 mt-10 mx-auto" />
              }
            </div>
            <p className="text-sm font-bold text-slate-800 underline underline-offset-4 decoration-slate-300">
              ({profile.authorizedSigner || profile.companyName})
            </p>
          </div>
        </div>
      </div>
    );
  };

  return (
    <>
      <Modal
        isOpen={!!viewingDocument}
        onClose={onClose}
        title={viewingDocument ? `${viewingDocument.type === 'invoice' ? 'Invoice' : 'Tanda Terima'}: ${viewingDocument.project.projectName}` : ''}
        size="4xl"
      >
        {viewingDocument && (
          <div>
            <div className="overflow-y-auto pr-1">{renderBody()}</div>
            <div className="mt-5 flex justify-end border-t border-slate-100 pt-4">
              <button
                onClick={handleDownloadPDF}
                disabled={isDownloadingPDF}
                className="inline-flex items-center gap-2 px-5 py-2.5 bg-zinc-900 text-white text-sm font-bold rounded-xl shadow-sm hover:scale-105 active:scale-95 transition-all disabled:cursor-wait disabled:opacity-60"
              >
                <DownloadIcon className="w-4 h-4" /> {isDownloadingPDF ? 'Menyiapkan PDF...' : 'Unduh PDF'}
              </button>
            </div>
            {downloadError && (
              <p className="mt-2 text-right text-xs font-semibold text-red-600" role="alert">{downloadError}</p>
            )}
          </div>
        )}
      </Modal>

      {/* Signature pad overlay */}
      <div
        style={{ display: isSigning ? 'flex' : 'none', position: 'fixed', inset: 0, zIndex: 9999, background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(4px)' }}
        className="items-center justify-center p-4"
        onClick={e => { if (e.target === e.currentTarget) setIsSigning(false); }}
      >
        <div className="bg-white rounded-3xl shadow-2xl max-w-2xl w-full max-h-[90vh] flex flex-col" onClick={e => e.stopPropagation()}>
          <div className="flex justify-between items-center p-6 border-b">
            <h3 className="text-lg font-bold text-slate-800">Bubuhkan Tanda Tangan</h3>
            <button onClick={() => setIsSigning(false)} className="p-2 rounded-full hover:bg-slate-100 transition-colors">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
            </button>
          </div>
          <div className="p-6 flex-1 overflow-y-auto">
            <SignaturePad onSave={handleSaveSignature} onClose={() => setIsSigning(false)} />
          </div>
        </div>
      </div>
    </>
  );
};
