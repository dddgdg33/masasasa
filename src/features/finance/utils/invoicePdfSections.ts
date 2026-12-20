import { jsPDF } from 'jspdf';
import { Client, PaymentStatus, Profile, Project } from '../../../types';
import {
  COLORS,
  CONTENT_BOTTOM,
  CONTENT_LEFT,
  CONTENT_RIGHT,
  CONTENT_W,
  MARGIN_TOP,
  PT_TO_MM,
  RGB,
  createPdfTools,
  formatDate,
  lineHeight,
  sanitize,
} from '../../../shared/utils/pdfCore';

type PdfImageAsset = { dataUrl: string; width: number; height: number } | null;

export function drawInvoiceHeader(
  doc: jsPDF,
  tools: ReturnType<typeof createPdfTools>,
  profile: Profile,
  project: Project,
  issuedDate: string,
  accent: RGB,
  logo: PdfImageAsset,
): number {
  const { fill, stroke, ink, setFont, writeLines } = tools;
  const headerTop = MARGIN_TOP;
  let leftY = headerTop;
  const logoMaxW = 46;
  const logoMaxH = 15;

  if (logo) {
    const ratio = logo.width / logo.height;
    let h = logoMaxH;
    let w = h * ratio;
    if (w > logoMaxW) {
      w = logoMaxW;
      h = w / ratio;
    }
    try {
      doc.addImage(logo.dataUrl, 'PNG', CONTENT_LEFT, leftY, w, h, undefined, 'FAST');
    } catch {
      // Abaikan bila gambar gagal dirender, lanjutkan dengan data lain.
    }
    leftY += h + 2.2;
  } else {
    const box = 7.5;
    fill(accent);
    doc.roundedRect(CONTENT_LEFT, leftY, box, box, 1.2, 1.2, 'F');
    setFont(11, 'bold');
    ink(COLORS.white);
    doc.text(
      sanitize((profile.companyName || 'V').charAt(0).toUpperCase()),
      CONTENT_LEFT + box / 2,
      leftY + box / 2 + (11 * PT_TO_MM) / 2,
      { align: 'center' },
    );
    setFont(12, 'bold');
    ink(COLORS.text);
    doc.text(
      sanitize(profile.companyName || 'Vendor'),
      CONTENT_LEFT + box + 2.5,
      leftY + box / 2 + (12 * PT_TO_MM) / 2,
    );
    leftY += box + 2.2;
  }

  const companyMeta: string[] = [];
  if (profile.address) companyMeta.push(sanitize(profile.address));
  const contactLine = [profile.phone, profile.email].filter(Boolean).join(' • ');
  if (contactLine) companyMeta.push(sanitize(contactLine));

  setFont(8.5, 'bold');
  ink(COLORS.textSoft);
  doc.text(sanitize(profile.companyName || 'Vendor'), CONTENT_LEFT, leftY + 8.5 * PT_TO_MM);
  leftY += lineHeight(8.5, 1.3);
  leftY = writeLines(companyMeta, CONTENT_LEFT, leftY, 7, 'normal', COLORS.muted, 'left', 1.35);

  let rightY = headerTop;
  setFont(20, 'bold');
  ink(accent);
  doc.text('INVOICE', CONTENT_RIGHT, rightY + 20 * PT_TO_MM, { align: 'right' });
  rightY += lineHeight(20, 1.05) + 1.2;

  const badgeText = `ID: #INV-${sanitize(project.id || '').slice(-8).toUpperCase()}`;
  setFont(7.5, 'bold');
  const badgePadX = 3;
  const badgeW = doc.getTextWidth(badgeText) + badgePadX * 2;
  const badgeH = 5.2;
  fill(COLORS.badge);
  doc.roundedRect(CONTENT_RIGHT - badgeW, rightY, badgeW, badgeH, 0.8, 0.8, 'F');
  ink(COLORS.textSoft);
  doc.text(badgeText, CONTENT_RIGHT - badgePadX, rightY + badgeH / 2, {
    align: 'right',
    baseline: 'middle',
  });
  rightY += badgeH + 1.6;

  const metaLine = (label: string, value: string, valueColor: RGB) => {
    setFont(7.5, 'normal');
    const labelStr = sanitize(label);
    const valueStr = sanitize(value);
    ink(COLORS.label);
    const labelW = doc.getTextWidth(labelStr);
    setFont(7.5, 'bold');
    const valueW = doc.getTextWidth(valueStr);
    const startX = CONTENT_RIGHT - (labelW + valueW + 1);
    setFont(7.5, 'normal');
    ink(COLORS.label);
    doc.text(labelStr, startX, rightY + 7.5 * PT_TO_MM);
    setFont(7.5, 'bold');
    ink(valueColor);
    doc.text(valueStr, CONTENT_RIGHT - valueW, rightY + 7.5 * PT_TO_MM);
    rightY += lineHeight(7.5, 1.35);
  };

  metaLine('Diterbitkan: ', formatDate(issuedDate), COLORS.text);
  metaLine(
    'Status: ',
    String(project.paymentStatus || '').toUpperCase(),
    project.paymentStatus === PaymentStatus.LUNAS ? COLORS.green : COLORS.orange,
  );

  const y = Math.max(leftY, rightY) + 2;
  stroke(accent);
  doc.setLineWidth(0.8);
  doc.line(CONTENT_LEFT, y, CONTENT_RIGHT, y);
  return y + 4.5;
}

export function drawInvoiceBillingGrid(
  doc: jsPDF,
  tools: ReturnType<typeof createPdfTools>,
  startY: number,
  project: Project,
  client?: Client | null,
): number {
  const { stroke, ink, setFont, writeLines, wrap } = tools;
  const colGap = 6;
  const colW = (CONTENT_W - colGap) / 2;
  const leftColX = CONTENT_LEFT;
  const rightColX = CONTENT_LEFT + colW + colGap;

  let billingY = startY;
  setFont(7, 'bold');
  ink(COLORS.muted);
  doc.text('PENERIMA INVOICE', leftColX, billingY + 7 * PT_TO_MM);
  doc.text('DETAIL LAYANAN', rightColX, billingY + 7 * PT_TO_MM);
  billingY += lineHeight(7, 1.2) + 1.4;

  let leftMetaY = billingY;
  setFont(10, 'bold');
  ink(COLORS.text);
  doc.text(sanitize(project.clientName || '-'), leftColX, leftMetaY + 10 * PT_TO_MM);
  leftMetaY += lineHeight(10, 1.25) + 0.6;
  if (client) {
    leftMetaY = writeLines(
      [client.phone, client.email].filter(Boolean).map(sanitize),
      leftColX,
      leftMetaY,
      7.5,
      'normal',
      COLORS.textSoft,
      'left',
      1.3,
    );
  }

  let rightMetaY = billingY;
  const eventDateLabel = formatDate(project.date);
  const projectNameWithoutPrefix = (project.projectName || '').replace(/^Acara Pernikahan\s+/i, '').trim();
  const displayProjectName = eventDateLabel !== 'Tanpa Tanggal' && projectNameWithoutPrefix.endsWith(eventDateLabel)
    ? projectNameWithoutPrefix.slice(0, -eventDateLabel.length).replace(/[\s,–—-]+$/, '').trim()
    : projectNameWithoutPrefix;
  setFont(10, 'bold');
  ink(COLORS.text);
  doc.text(sanitize(displayProjectName || project.projectName || '-'), rightColX, rightMetaY + 10 * PT_TO_MM);
  rightMetaY += lineHeight(10, 1.25) + 0.6;

  const kvInline = (label: string, value: string, x: number, yTop: number, maxW: number): number => {
    setFont(7.5, 'normal');
    const labelStr = sanitize(label);
    ink(COLORS.muted);
    doc.text(labelStr, x, yTop + 7.5 * PT_TO_MM);
    const labelW = doc.getTextWidth(labelStr);
    ink(COLORS.textSoft);
    const lines = wrap(value || '-', Math.max(8, maxW - labelW));
    let cursor = yTop;
    lines.forEach((line) => {
      doc.text(line, x + labelW, cursor + 7.5 * PT_TO_MM);
      cursor += lineHeight(7.5, 1.3);
    });
    return cursor;
  };

  rightMetaY = kvInline('Tanggal Acara: ', eventDateLabel, rightColX, rightMetaY, colW);
  const subColW = colW / 2;
  rightMetaY = Math.max(
    kvInline('Lokasi: ', project.location || '-', rightColX, rightMetaY, subColW - 2),
    kvInline('Tipe: ', project.projectType || '-', rightColX + subColW, rightMetaY, subColW - 2),
  );
  if (project.address) {
    rightMetaY = kvInline('Alamat: ', project.address, rightColX, rightMetaY, colW);
  }

  const y = Math.max(leftMetaY, rightMetaY) + 2;
  stroke(COLORS.borderSoft);
  doc.setLineWidth(0.2);
  doc.line(CONTENT_LEFT, y, CONTENT_RIGHT, y);
  return y + 4;
}

export function drawInvoiceSignatureAndProofs(
  doc: jsPDF,
  tools: ReturnType<typeof createPdfTools>,
  startY: number,
  profile: Profile,
  accent: RGB,
  signature: PdfImageAsset,
  paymentProofs: PdfImageAsset[],
  proofAttachments: { url: string; label: string }[],
): void {
  const { stroke, ink, setFont } = tools;
  let y = startY;
  const signatureBlockH = 30;
  if (y + signatureBlockH > CONTENT_BOTTOM) {
    doc.addPage();
    y = MARGIN_TOP;
  }

  stroke(COLORS.borderSoft);
  doc.setLineWidth(0.2);
  doc.line(CONTENT_LEFT, y, CONTENT_RIGHT, y);
  y += 4;

  const sigGap = 6;
  const sigColW = (CONTENT_W - sigGap * 2) / 3;
  const sigColX = CONTENT_LEFT + 2 * (sigColW + sigGap);
  const sigCenterX = sigColX + sigColW / 2;

  setFont(6.5, 'bold');
  ink(COLORS.muted);
  doc.text(
    'DICETAK OTOMATIS VENA PICTURES',
    CONTENT_LEFT + (sigColW * 2 + sigGap) / 2,
    y + 6.5 * PT_TO_MM,
    { align: 'center' },
  );

  setFont(7, 'bold');
  ink(COLORS.muted);
  doc.text('HORMAT KAMI,', sigCenterX, y + 7 * PT_TO_MM, { align: 'center' });

  let sigY = y + 7 * PT_TO_MM + 3;
  const sigAreaH = 14;
  if (signature) {
    const ratio = signature.width / signature.height;
    let h = sigAreaH;
    let w = h * ratio;
    if (w > sigColW) {
      w = sigColW;
      h = w / ratio;
    }
    try {
      doc.addImage(
        signature.dataUrl,
        'PNG',
        sigCenterX - w / 2,
        sigY + (sigAreaH - h) / 2,
        w,
        h,
        undefined,
        'FAST',
      );
    } catch {
      // Abaikan bila tanda tangan gagal dirender.
    }
  } else {
    stroke(COLORS.border);
    doc.setLineWidth(0.2);
    doc.line(sigCenterX - 12, sigY + sigAreaH - 1, sigCenterX + 12, sigY + sigAreaH - 1);
  }
  sigY += sigAreaH + 1.6;

  const signerName = sanitize(profile.authorizedSigner || '');
  setFont(8.5, 'bold');
  ink(COLORS.text);
  doc.text(signerName, sigCenterX, sigY + 8.5 * PT_TO_MM, { align: 'center' });
  if (signerName) {
    const nameW = doc.getTextWidth(signerName);
    stroke(COLORS.border);
    doc.setLineWidth(0.15);
    doc.line(
      sigCenterX - nameW / 2,
      sigY + 8.5 * PT_TO_MM + 0.9,
      sigCenterX + nameW / 2,
      sigY + 8.5 * PT_TO_MM + 0.9,
    );
  }
  sigY += lineHeight(8.5, 1.3);
  setFont(6.5, 'bold');
  ink(COLORS.muted);
  doc.text(sanitize(profile.companyName || ''), sigCenterX, sigY + 6.5 * PT_TO_MM, {
    align: 'center',
  });

  paymentProofs.forEach((paymentProof, index) => {
    if (!paymentProof) return;
    doc.addPage();
    setFont(14, 'bold');
    ink(accent);
    doc.text(sanitize(proofAttachments[index].label), CONTENT_LEFT, MARGIN_TOP + 6);

    const proofMaxW = CONTENT_W;
    const proofMaxH = CONTENT_BOTTOM - MARGIN_TOP - 18;
    const ratio = paymentProof.width / paymentProof.height;
    let proofW = proofMaxW;
    let proofH = proofW / ratio;
    if (proofH > proofMaxH) {
      proofH = proofMaxH;
      proofW = proofH * ratio;
    }
    try {
      doc.addImage(
        paymentProof.dataUrl,
        'PNG',
        CONTENT_LEFT + (CONTENT_W - proofW) / 2,
        MARGIN_TOP + 14,
        proofW,
        proofH,
        undefined,
        'FAST',
      );
    } catch {
      // Abaikan lampiran bila gambar bukti tidak dapat dirender.
    }
  });
}
