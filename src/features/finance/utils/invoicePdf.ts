import { jsPDF } from 'jspdf';
import { Client, Package, Profile, Project, Transaction, TransactionType } from '../../../types';
import {
  COLORS,
  CONTENT_BOTTOM,
  CONTENT_LEFT,
  CONTENT_RIGHT,
  CONTENT_W,
  DEFAULT_ACCENT,
  MARGIN_TOP,
  PT_TO_MM,
  RGB,
  createPdfDoc,
  createPdfTools,
  embedPdfFonts,
  formatCurrency,
  hexToRgb,
  lineHeight,
  loadImageAsset,
  mixWithWhite,
  sanitize,
} from '../../../shared/utils/pdfCore';
import { computeInvoicePdfData } from './invoicePdfData';
import {
  drawInvoiceBillingGrid,
  drawInvoiceHeader,
  drawInvoiceSignatureAndProofs,
} from './invoicePdfSections';

/**
 * Renderer PDF khusus invoice berbasis primitive vector jsPDF (tajam, A4).
 * Layout mengikuti struktur InvoiceDocument (preview aplikasi).
 */

export interface InvoicePdfInput {
  project: Project;
  profile: Profile;
  packages?: Package[];
  client?: Client | null;
  issuedDate?: string;
}

export const getLatestInvoicePaymentDate = (projectId: string, transactions: Transaction[] = []): string =>
  transactions
    .filter(transaction => transaction.projectId === projectId && transaction.type === TransactionType.INCOME)
    .sort((left, right) => right.date.localeCompare(left.date))[0]?.date
  || new Date().toISOString().slice(0, 10);

const buildInvoiceFileName = (project: Project): string => {
  const name = (project.projectName || project.clientName || 'Invoice').replace(
    /[\\/:*?"<>|\s]+/g,
    '_',
  );
  return `Invoice-${name || project.id.slice(-8)}.pdf`;
};

const buildInvoicePdf = async (input: InvoicePdfInput): Promise<jsPDF> => {
  const { project, packages = [], client } = input;
  const issuedDate = input.issuedDate || getLatestInvoicePaymentDate(project.id);
  const profile = input.profile || ({} as Profile);

  const accent = hexToRgb(profile.brandColor) || DEFAULT_ACCENT;
  const accentSoft = mixWithWhite(accent, 0.92);
  const accentLine = mixWithWhite(accent, 0.55);

  const doc = createPdfDoc('portrait');
  await embedPdfFonts(doc);

  const { subtotal, rows, proofAttachments } = computeInvoicePdfData(project, packages);

  const [logo, signature, ...paymentProofs] = await Promise.all([
    loadImageAsset(profile.logoBase64),
    loadImageAsset(project.invoiceSignature || profile.signatureBase64, { grayscale: true }),
    ...proofAttachments.map(proof => loadImageAsset(proof.url)),
  ]);

  const tools = createPdfTools(doc);
  const { fill, stroke, ink, setFont, writeLines, wrap } = tools;

  let y = drawInvoiceHeader(doc, tools, profile, project, issuedDate, accent, logo);
  y = drawInvoiceBillingGrid(doc, tools, y, project, client);

  // ── TABEL ITEM ─────────────────────────────────────────────────────────
  const noW = CONTENT_W * 0.08;
  const descW = CONTENT_W * 0.68;
  const totalW = CONTENT_W - noW - descW;
  const cNoX = CONTENT_LEFT;
  const cDescX = cNoX + noW;
  const cTotalX = cDescX + descW;
  const cellPadX = 2;
  const cellPadY = 1.8;
  const descInnerW = descW - cellPadX * 2;

  const drawTableHeader = () => {
    const headerH = 6.6;
    fill(COLORS.headBg);
    doc.rect(CONTENT_LEFT, y, CONTENT_W, headerH, 'F');
    stroke(COLORS.black);
    doc.setLineWidth(0.25);
    doc.rect(CONTENT_LEFT, y, CONTENT_W, headerH, 'S');
    doc.line(cDescX, y, cDescX, y + headerH);
    doc.line(cTotalX, y, cTotalX, y + headerH);
    setFont(7, 'bold');
    ink(COLORS.black);
    const baseline = y + headerH / 2 + (7 * PT_TO_MM) / 2;
    doc.text('NO', cNoX + noW / 2, baseline, { align: 'center' });
    doc.text('DESKRIPSI PRODUK / LAYANAN', cDescX + cellPadX, baseline);
    doc.text('TOTAL HARGA', cTotalX + totalW - cellPadX, baseline, { align: 'right' });
    y += headerH;
  };

  drawTableHeader();

  rows.forEach((row) => {
    setFont(row.titleSize, row.titleBold ? 'bold' : 'normal');
    const titleLines = wrap(row.title, descInnerW);
    setFont(7, 'normal');
    const subLines = row.subs.flatMap((sub) => wrap(`•  ${sub}`, descInnerW));
    setFont(6.5, 'bold');
    const physicalLabelLines = row.physicalLabel ? wrap(row.physicalLabel, descInnerW) : [];
    setFont(7, 'normal');
    const physicalLines = row.physicals.flatMap((item) => wrap(`•  ${item}`, descInnerW));

    let contentH = titleLines.length * lineHeight(row.titleSize, 1.15);
    contentH += subLines.length * lineHeight(7, 1.25);
    if (row.physicals.length > 0) {
      contentH += 1.4 + physicalLabelLines.length * lineHeight(6.5, 1.2);
      contentH += physicalLines.length * lineHeight(7, 1.25);
    }
    const rowH = cellPadY * 2 + contentH;

    if (y + rowH > CONTENT_BOTTOM) {
      doc.addPage();
      y = MARGIN_TOP;
      drawTableHeader();
    }

    fill(COLORS.white);
    doc.rect(CONTENT_LEFT, y, CONTENT_W, rowH, 'F');
    stroke(COLORS.black);
    doc.setLineWidth(0.2);
    doc.rect(CONTENT_LEFT, y, CONTENT_W, rowH, 'S');
    doc.line(cDescX, y, cDescX, y + rowH);
    doc.line(cTotalX, y, cTotalX, y + rowH);

    setFont(8, 'normal');
    ink(COLORS.text);
    doc.text(row.no, cNoX + noW / 2, y + cellPadY + 8 * PT_TO_MM, { align: 'center' });

    setFont(8, row.titleBold ? 'bold' : 'normal');
    ink(COLORS.text);
    doc.text(row.price, cTotalX + totalW - cellPadX, y + cellPadY + 8 * PT_TO_MM, {
      align: 'right',
    });

    let descY = y + cellPadY;
    descY = writeLines(titleLines, cDescX + cellPadX, descY, row.titleSize, row.titleBold ? 'bold' : 'normal', COLORS.text, 'left', 1.15);
    if (subLines.length) {
      descY = writeLines(subLines, cDescX + cellPadX, descY, 7, 'normal', COLORS.muted, 'left', 1.25);
    }
    if (row.physicals.length > 0) {
      stroke(COLORS.borderSoft);
      doc.setLineWidth(0.15);
      doc.line(cDescX + cellPadX, descY + 0.6, cDescX + descW - cellPadX, descY + 0.6);
      descY += 1.4;
      descY = writeLines(physicalLabelLines, cDescX + cellPadX, descY, 6.5, 'bold', COLORS.label, 'left', 1.2);
      descY = writeLines(physicalLines, cDescX + cellPadX, descY, 7, 'normal', COLORS.muted, 'left', 1.25);
    }

    y += rowH;
  });

  // ── RINGKASAN & TOTAL ──────────────────────────────────────────────────
  const totalsW = 80;
  const totalsX = CONTENT_RIGHT - totalsW;
  const infoW = CONTENT_W - totalsW - 6;

  const termsText =
    profile.termsAndConditions ||
    'Terima kasih telah mempercayai layanan kami. Kepuasan Anda adalah prioritas kami.';
  const paymentNote =
    'Silakan kirimkan bukti transfer melalui Whatsapp atau Portal Client setelah melakukan pembayaran.';

  setFont(7, 'normal');
  const paymentNoteLines = wrap(paymentNote, infoW - 6);
  setFont(6.5, 'italic');
  const termsLines = wrap(`"${termsText}"`, infoW);

  const infoBoxH = 11 + paymentNoteLines.length * lineHeight(7, 1.3) + 3;
  const summaryBlockH = Math.max(
    infoBoxH + 2.5 + termsLines.length * lineHeight(6.5, 1.3),
    9 + 5.2 + 1.5 + 9 + 5.2 + 9,
  );

  if (y + summaryBlockH + 4 > CONTENT_BOTTOM) {
    doc.addPage();
    y = MARGIN_TOP;
  }

  const summaryY = y + 5;
  stroke(COLORS.borderSoft);
  doc.setLineWidth(0.2);
  doc.line(CONTENT_LEFT, summaryY - 2.5, CONTENT_RIGHT, summaryY - 2.5);

  fill(COLORS.panel);
  stroke(COLORS.borderSoft);
  doc.setLineWidth(0.2);
  doc.roundedRect(CONTENT_LEFT, summaryY, infoW, infoBoxH, 1, 1, 'FD');
  setFont(7, 'bold');
  ink(COLORS.label);
  doc.text('INFORMASI PEMBAYARAN', CONTENT_LEFT + 3, summaryY + 3 + 7 * PT_TO_MM);
  setFont(9, 'bold');
  ink(COLORS.text);
  doc.text(sanitize(profile.bankAccount || '-'), CONTENT_LEFT + 3, summaryY + 8.5 + 9 * PT_TO_MM);
  setFont(7, 'normal');
  ink(COLORS.label);
  let noteY = summaryY + 12.5;
  paymentNoteLines.forEach((line) => {
    doc.text(line, CONTENT_LEFT + 3, noteY + 7 * PT_TO_MM);
    noteY += lineHeight(7, 1.3);
  });

  let termsY = summaryY + infoBoxH + 2.5;
  termsY = writeLines(termsLines, CONTENT_LEFT, termsY, 6.5, 'italic', COLORS.muted, 'left', 1.3);

  let totalY = summaryY;
  const totalRowH = 5.2;
  const drawTotalRow = (
    label: string,
    value: string,
    color: RGB,
    style: 'normal' | 'bold' = 'normal',
  ) => {
    setFont(9, style);
    ink(color);
    doc.text(sanitize(label), totalsX + 2, totalY + 9 * PT_TO_MM);
    doc.text(sanitize(value), totalsX + totalsW - 2, totalY + 9 * PT_TO_MM, { align: 'right' });
    totalY += totalRowH;
  };

  drawTotalRow('Subtotal', formatCurrency(subtotal), COLORS.textSoft);
  if (project.discountAmount) {
    drawTotalRow('Diskon', formatCurrency(Math.abs(Number(project.discountAmount) || 0)), COLORS.red, 'bold');
  }

  stroke(COLORS.borderSoft);
  doc.setLineWidth(0.2);
  doc.line(totalsX, totalY + 0.6, totalsX + totalsW, totalY + 0.6);
  totalY += 2.4;

  const grandBoxH = 9.5;
  fill(COLORS.headBg);
  doc.roundedRect(totalsX, totalY, totalsW, grandBoxH, 1, 1, 'F');
  setFont(8, 'bold');
  ink(COLORS.label);
  doc.text('GRAND TOTAL', totalsX + 2.5, totalY + grandBoxH / 2 + (8 * PT_TO_MM) / 2);
  setFont(12, 'bold');
  ink(accent);
  doc.text(
    formatCurrency(project.totalCost),
    totalsX + totalsW - 2.5,
    totalY + grandBoxH / 2 + (12 * PT_TO_MM) / 2,
    { align: 'right' },
  );
  totalY += grandBoxH + 1.6;

  drawTotalRow('Sudah Dibayar', formatCurrency(project.amountPaid || 0), COLORS.green, 'bold');

  const paidAmount = Number(project.amountPaid) || 0;
  const balanceDue = Math.max(0, (Number(project.totalCost) || 0) - paidAmount);
  const isFullyPaid = balanceDue <= 0;

  const balanceBoxH = 9.5;
  fill(isFullyPaid ? mixWithWhite(COLORS.green, 0.9) : accentSoft);
  stroke(isFullyPaid ? mixWithWhite(COLORS.green, 0.55) : accentLine);
  doc.setLineWidth(0.3);
  doc.roundedRect(totalsX, totalY, totalsW, balanceBoxH, 1, 1, 'FD');
  setFont(8, 'bold');
  ink(isFullyPaid ? COLORS.green : accent);
  doc.text(isFullyPaid ? 'LUNAS' : 'SISA PEMBAYARAN', totalsX + 2.5, totalY + balanceBoxH / 2 + (8 * PT_TO_MM) / 2);
  setFont(11, 'bold');
  doc.text(
    formatCurrency(balanceDue),
    totalsX + totalsW - 2.5,
    totalY + balanceBoxH / 2 + (11 * PT_TO_MM) / 2,
    { align: 'right' },
  );
  totalY += balanceBoxH;

  drawInvoiceSignatureAndProofs(
    doc,
    tools,
    Math.max(totalY, termsY) + 4,
    profile,
    accent,
    signature,
    paymentProofs,
    proofAttachments,
  );

  return doc;
};

/**
 * Menghasilkan dan mengunduh PDF invoice berbasis teks/vector (tajam, A4).
 */
export const downloadInvoicePdf = async (input: InvoicePdfInput): Promise<void> => {
  const doc = await buildInvoicePdf(input);
  doc.save(buildInvoiceFileName(input.project));
};
