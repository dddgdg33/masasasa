import React from 'react';
import { formatCurrency, formatDateId } from '../../../utils/formatters';
import { Project, Profile, Package, Client, PaymentStatus, PhysicalItem } from '../../../types';
import { getInvoiceDocumentStyles } from './invoiceDocumentStyles';
import { InvoiceItemsTable } from './InvoiceItemsTable';

interface InvoiceDocumentProps {
  project: Project;
  profile: Profile;
  packages: Package[];
  client?: Client;
  issuedDate?: string;
  invoiceNumber?: string;
  id?: string;
}

const InvoiceDocument: React.FC<InvoiceDocumentProps> = ({
  project,
  profile,
  packages = [],
  client,
  issuedDate,
  invoiceNumber,
  id = 'invoice-document',
}) => {
  const safeProfile = profile || ({} as Partial<Profile>);
  const safePackages = packages || [];
  const [logoError, setLogoError] = React.useState(false);

  React.useEffect(() => {
    setLogoError(false);
  }, [safeProfile.logoBase64]);

  const formatDate = (dateString?: string) =>
    formatDateId(dateString, { day: 'numeric', month: 'long', year: 'numeric' }, 'Tanpa Tanggal');

  const eventDateLabel = formatDate(project.date);
  const projectNameWithoutPrefix = (project.projectName || '').replace(/^Acara Pernikahan\s+/i, '').trim();
  const displayProjectName = eventDateLabel !== 'Tanpa Tanggal' && projectNameWithoutPrefix.endsWith(eventDateLabel)
    ? projectNameWithoutPrefix.slice(0, -eventDateLabel.length).replace(/[\s,–—-]+$/, '').trim()
    : projectNameWithoutPrefix;

  const safeAddOns = Array.isArray(project.addOns) ? project.addOns : [];
  const safeAdditionalPackages = Array.isArray(project.additionalPackages) ? project.additionalPackages : [];
  const safeCustomCosts = Array.isArray(project.customCosts) ? project.customCosts : [];
  const subtotal = (Number(project.totalCost) || 0) + (Number(project.discountAmount) || 0);
  const addOnsTotal = safeAddOns.reduce((acc, curr) => acc + (Number(curr?.price) || 0), 0);
  const additionalPackagesTotal = safeAdditionalPackages.reduce((acc, packageItem) => acc + (Number(packageItem?.price) || 0), 0);
  const customCostsTotal = safeCustomCosts.reduce((acc, curr) => acc + (Number(curr?.amount) || 0), 0);
  const packagePrice = Math.max(0, subtotal - addOnsTotal - additionalPackagesTotal - (Number(project.transportCost) || 0) - customCostsTotal);
  const paidAmount = Number(project.amountPaid) || 0;
  const balanceDue = Math.max(0, (Number(project.totalCost) || 0) - paidAmount);
  const isFullyPaid = balanceDue <= 0;

  const mainPackage = safePackages.find(p => p.id === project.packageId || p.name === project.packageName);
  let displayTeam = '';
  let displayDigitalItems: string[] = [];
  let displayPhysicalItems: PhysicalItem[] = [];
  if (mainPackage) {
    const selectedOption = mainPackage.durationOptions?.find(opt => opt.label === project.durationSelection);
    displayTeam = selectedOption?.photographers?.trim()
      || [mainPackage.photographers, mainPackage.videographers].filter(Boolean).join(' & ');

    if (selectedOption) {
      if (selectedOption.digitalItems && selectedOption.digitalItems.length > 0) {
        displayDigitalItems = selectedOption.digitalItems;
      }
      if (selectedOption.physicalItems && selectedOption.physicalItems.length > 0) {
        displayPhysicalItems = selectedOption.physicalItems;
      }
    }

    if (displayDigitalItems.length === 0 && mainPackage.digitalItems && mainPackage.digitalItems.length > 0) {
      displayDigitalItems = mainPackage.digitalItems;
    }

    if (displayPhysicalItems.length === 0 && mainPackage.physicalItems && mainPackage.physicalItems.length > 0) {
      displayPhysicalItems = mainPackage.physicalItems;
    }
  }

  const proofEntries = [
    ...(project.dpProofUrl ? [{ url: project.dpProofUrl, label: 'Bukti Transfer DP' }] : []),
    ...(project.paymentProofs || []).map((proof, index) => ({
      url: proof.url,
      label: `Bukti Pembayaran ${index + 1}${proof.amount ? ` - ${formatCurrency(proof.amount)}` : ''}`,
    })),
  ];

  return (
    <div id={id} className="invoice-container invoice-document-mobile bg-white rounded-none border border-slate-200 shadow-xl overflow-visible print:shadow-none print:border-none print:bg-white print:rounded-none mx-auto w-full min-w-0 font-sans text-slate-900">
      {/* Professional Header Section */}
      <div className="invoice-header avoid-break p-2.5 sm:p-6 border-b-2 sm:border-b-4 border-brand-accent bg-slate-50 print:bg-white print:p-0 print:pt-4 print:pb-4">
        <div className="invoice-header-content flex flex-row justify-between items-start gap-2.5 sm:gap-4">
          <div className="invoice-brand-panel flex flex-col gap-1 sm:gap-2 flex-1 min-w-0 pr-1">
            {safeProfile.logoBase64 && !logoError ? (
              <img
                src={safeProfile.logoBase64}
                alt={safeProfile.companyName || 'Logo'}
                onError={() => setLogoError(true)}
                className="invoice-logo h-9 sm:h-20 w-auto max-w-[130px] sm:max-w-[220px] object-contain object-left self-start block shrink-0"
              />
            ) : (
              <div className="invoice-logo-fallback flex items-center gap-1.5 sm:gap-3">
                <div className="w-7 h-7 sm:w-10 sm:h-10 rounded-md sm:rounded-lg bg-brand-accent flex items-center justify-center shrink-0">
                  <span className="text-white font-bold text-xs sm:text-xl">{safeProfile.companyName?.charAt(0) || 'V'}</span>
                </div>
                <h1 className="text-xs sm:text-xl font-bold text-slate-800 truncate">{safeProfile.companyName || 'Vendor'}</h1>
              </div>
            )}
            <div className="invoice-company-meta text-[7.5px] sm:text-[11px] leading-snug sm:leading-relaxed text-slate-500 max-w-full sm:max-w-[280px] break-words print:text-black">
              <p className="font-bold text-slate-700 print:text-black">{safeProfile.companyName}</p>
              <p>{safeProfile.address}</p>
              <p className="break-words">{safeProfile.phone}{safeProfile.phone && safeProfile.email ? ' • ' : ''}{safeProfile.email}</p>
            </div>
          </div>

          <div className="invoice-meta-panel text-right flex flex-col items-end shrink-0">
            <h2 className="invoice-title text-base sm:text-3xl font-black text-brand-accent tracking-tighter mb-0.5 sm:mb-1.5">INVOICE</h2>
            <div className="invoice-meta-badge bg-slate-200 px-1.5 py-0.5 sm:px-3 sm:py-1 rounded-sm text-[7.5px] sm:text-[11px] font-bold text-slate-700 mb-1 sm:mb-2 print:bg-white print:border print:border-slate-300">
              ID: #{invoiceNumber || `INV-${project.id.slice(-8).toUpperCase()}`}
            </div>
            <div className="invoice-meta-text text-[7.5px] sm:text-[11px] text-slate-500 text-right space-y-0 sm:space-y-0.5 print:text-black">
              <p>Diterbitkan: <span className="font-bold text-slate-700 print:text-black">{formatDate(issuedDate || new Date().toISOString().slice(0, 10))}</span></p>
              <p>Status: <span className={`font-bold ${project.paymentStatus === PaymentStatus.LUNAS ? 'text-green-600' : 'text-orange-600'} print:text-black uppercase`}>{project.paymentStatus}</span></p>
            </div>
          </div>
        </div>
      </div>

      <div className="invoice-body p-2.5 sm:p-6 space-y-2.5 sm:space-y-5 print:p-0 print:pt-4">
        {/* Billing Grid */}
        <div className="invoice-section avoid-break grid grid-cols-2 gap-2.5 sm:gap-6 border-b border-slate-100 pb-2.5 sm:pb-4 print:border-slate-200">
          <div>
            <h4 className="invoice-section-label text-[7px] sm:text-[10px] font-black uppercase tracking-widest text-slate-400 mb-1 sm:mb-2 print:text-slate-500">Penerima Invoice</h4>
            <div className="space-y-0.5 sm:space-y-1">
              <p className="invoice-party-name text-[10px] sm:text-base font-bold text-slate-800 print:text-black">{project.clientName}</p>
              {client && (
                <div className="invoice-party-meta text-[7.5px] sm:text-[11px] text-slate-600 print:text-black space-y-0 sm:space-y-0.5">
                  <p>{client.phone}</p>
                  <p>{client.email}</p>
                </div>
              )}
            </div>
          </div>

          <div>
            <h4 className="invoice-section-label text-[7px] sm:text-[10px] font-black uppercase tracking-widest text-slate-400 mb-1 sm:mb-2 print:text-slate-500">Detail Layanan</h4>
            <div className="space-y-0.5 sm:space-y-1">
              <p className="invoice-party-name truncate text-[10px] sm:text-base font-bold text-slate-800 print:text-black" title={displayProjectName || project.projectName}>{displayProjectName || project.projectName}</p>
              <div className="invoice-party-meta grid grid-cols-2 gap-x-1.5 sm:gap-x-3 gap-y-0.5 sm:gap-y-1 text-[7.5px] sm:text-[11px] text-slate-600 print:text-black">
                <p className="col-span-2 whitespace-nowrap"><span className="text-slate-400 font-medium">Tanggal Acara:</span> {eventDateLabel}</p>
                <p><span className="text-slate-400 font-medium">Lokasi:</span> {project.location}</p>
                <p><span className="text-slate-400 font-medium">Tipe:</span> {project.projectType}</p>
                {project.address && <p className="col-span-2"><span className="text-slate-400 font-medium">Alamat:</span> {project.address}</p>}
              </div>
            </div>
          </div>
        </div>

        <InvoiceItemsTable
          project={project}
          safePackages={safePackages}
          safeAddOns={safeAddOns}
          safeAdditionalPackages={safeAdditionalPackages}
          safeCustomCosts={safeCustomCosts}
          packagePrice={packagePrice}
          displayTeam={displayTeam}
          displayDigitalItems={displayDigitalItems}
          displayPhysicalItems={displayPhysicalItems}
        />

        {/* Summary Section */}
        <div className="invoice-totals avoid-break flex flex-row justify-between items-start gap-2 sm:gap-4 border-t border-slate-100 pt-2.5 sm:pt-4 print:border-slate-200">
          <div className="flex-1 min-w-0">
            <div className="invoice-payment-box bg-slate-50 p-2 sm:p-3.5 rounded border border-slate-100 print:bg-white print:border-slate-200">
              <h5 className="invoice-section-label text-[7px] sm:text-[10px] font-black text-slate-500 uppercase tracking-widest mb-0.5 sm:mb-1.5">Informasi Pembayaran</h5>
              <p className="invoice-bank-text text-[8px] sm:text-[12px] font-bold text-slate-800 mb-0.5 sm:mb-1 print:text-black">{safeProfile.bankAccount}</p>
              <p className="invoice-payment-note text-[7px] sm:text-[10px] text-slate-500 leading-snug sm:leading-relaxed print:text-black">Silakan kirimkan bukti transfer melalui Whatsapp atau Portal Client setelah melakukan pembayaran.</p>
            </div>
            <div className="invoice-terms mt-1.5 sm:mt-2.5 text-[6.5px] sm:text-[9.5px] text-slate-400 italic leading-snug sm:leading-relaxed print:text-slate-500 whitespace-pre-line">
              &quot;{safeProfile.termsAndConditions || 'Terima kasih telah mempercayai layanan kami. Kepuasan Anda adalah prioritas kami.'}&quot;
            </div>
          </div>

          <div className="invoice-total-panel w-[140px] sm:w-[280px] shrink-0 space-y-1 sm:space-y-1.5">
            <div className="invoice-total-row flex justify-between text-[8px] sm:text-[12px] text-slate-600 px-1.5 sm:px-2 print:text-black">
              <span>Subtotal</span>
              <span className="font-medium">{formatCurrency(subtotal)}</span>
            </div>
            {project.discountAmount ? (
              <div className="invoice-total-row flex justify-between text-[8px] sm:text-[12px] text-red-600 px-1.5 sm:px-2 font-medium">
                <span>Diskon</span>
                <span>-{formatCurrency(project.discountAmount)}</span>
              </div>
            ) : null}
            <div className="h-px bg-slate-200 my-0.5 sm:my-1" />
            <div className="invoice-grand-total flex justify-between items-center px-1.5 py-1 sm:px-2.5 sm:py-1.5 bg-slate-100 rounded print:bg-white print:border print:border-slate-200">
              <span className="invoice-total-label text-[7px] sm:text-[11px] font-black text-slate-600 uppercase print:text-black">Grand Total</span>
              <span className="invoice-grand-val text-[9.5px] sm:text-lg font-black text-brand-accent print:text-black tracking-tight">{formatCurrency(project.totalCost)}</span>
            </div>
            <div className="invoice-total-row flex justify-between text-[7.5px] sm:text-[11px] text-green-600 px-1.5 sm:px-2 pt-0.5 font-bold">
              <span>Sudah Dibayar</span>
              <span>{formatCurrency(paidAmount)}</span>
            </div>
            <div className={`invoice-balance-due flex justify-between items-center px-1.5 py-1 sm:px-2.5 sm:py-1.5 border sm:border-2 rounded-md mt-0.5 sm:mt-1 print:bg-white ${isFullyPaid ? 'border-green-200 bg-green-50 print:border-slate-800' : 'border-brand-accent/20 bg-brand-accent/5 print:border-slate-800'}`}>
              <span className={`invoice-total-label text-[7px] sm:text-[11px] font-black uppercase print:text-black ${isFullyPaid ? 'text-green-700' : 'text-brand-accent'}`}>{isFullyPaid ? 'Lunas' : 'Sisa Pembayaran'}</span>
              <span className={`invoice-balance-val text-[9px] sm:text-base font-black tracking-tight print:text-black ${isFullyPaid ? 'text-green-700' : 'text-brand-accent'}`}>{formatCurrency(balanceDue)}</span>
            </div>
          </div>
        </div>

        {/* Footer / Signatures */}
        <div className="invoice-signature-section avoid-break grid grid-cols-3 gap-2 sm:gap-6 pt-2.5 sm:pt-4 border-t border-slate-100 print:border-slate-200">
          <div className="col-span-2 flex items-end justify-center pb-1 sm:pb-2">
            <p className="invoice-footer-note text-[6.5px] sm:text-[9px] text-slate-400 text-center uppercase tracking-widest font-black">Dicetak Otomatis MASSA.PHOTO</p>
          </div>
          <div className="text-center flex flex-col items-center">
            <p className="invoice-section-label text-[7px] sm:text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1 sm:mb-2">Hormat Kami,</p>
            <div className="invoice-signature-box h-10 sm:h-14 w-full flex items-center justify-center">
              {(project.invoiceSignature || safeProfile.signatureBase64) ? (
                <img
                  src={project.invoiceSignature || safeProfile.signatureBase64}
                  alt="Tanda Tangan"
                  className="invoice-signature-img h-9 sm:h-14 w-auto max-w-full object-contain grayscale mx-auto block"
                />
              ) : (
                <div className="h-px w-14 sm:w-24 bg-slate-200 mx-auto mt-3 sm:mt-6 print:bg-slate-300" />
              )}
            </div>
            <p className="invoice-signer-name text-[8px] sm:text-[12px] font-bold text-slate-800 mt-1 sm:mt-1.5 print:text-black underline underline-offset-2 sm:underline-offset-4 decoration-slate-300">{safeProfile.authorizedSigner}</p>
            <p className="invoice-footer-note text-[6.5px] sm:text-[9px] font-black text-slate-400 uppercase mt-0.5 tracking-tighter">{safeProfile.companyName}</p>
          </div>
        </div>
      </div>

      {proofEntries.map((proof, index) => (
        <section key={proof.url} className={`invoice-proof-appendix mx-auto w-full max-w-[800px] border-t border-slate-200 bg-white p-4 sm:p-6 print:border-0 ${index > 0 || project.dpProofUrl ? 'print:break-before-page' : ''}`}>
          <h3 className="mb-3 text-sm font-bold uppercase tracking-wide text-slate-700 print:text-black">{proof.label}</h3>
          <a href={proof.url} target="_blank" rel="noopener noreferrer" className="block">
            <img src={proof.url} alt={proof.label} className="mx-auto max-h-[900px] max-w-full object-contain" crossOrigin="anonymous" />
          </a>
        </section>
      ))}

      <style dangerouslySetInnerHTML={{ __html: getInvoiceDocumentStyles(id) }} />
    </div>
  );
};

export default InvoiceDocument;
