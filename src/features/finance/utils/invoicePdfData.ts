import { Package, PhysicalItem, Project } from '../../../types';
import { formatCurrency, sanitize } from '../../../shared/utils/pdfCore';

interface InvoiceTableRow {
  no: string;
  title: string;
  titleSize: number;
  titleBold: boolean;
  subs: string[];
  physicalLabel?: string;
  physicals: string[];
  price: string;
}

export interface InvoicePdfData {
  subtotal: number;
  packagePrice: number;
  displayTeam: string;
  displayDigitalItems: string[];
  displayPhysicalItems: PhysicalItem[];
  rows: InvoiceTableRow[];
  proofAttachments: { url: string; label: string }[];
}

export function computeInvoicePdfData(project: Project, packages: Package[] = []): InvoicePdfData {
  const proofAttachments = [
    ...(project.dpProofUrl ? [{ url: project.dpProofUrl, label: 'BUKTI TRANSFER DP' }] : []),
    ...(project.paymentProofs || []).map((proof, index) => ({
      url: proof.url,
      label: `BUKTI PEMBAYARAN ${index + 1}${proof.amount ? ` - ${formatCurrency(proof.amount)}` : ''}`,
    })),
  ];

  const safeAddOns = Array.isArray(project.addOns) ? project.addOns : [];
  const safeAdditionalPackages = Array.isArray(project.additionalPackages)
    ? project.additionalPackages
    : [];
  const safeCustomCosts = Array.isArray(project.customCosts) ? project.customCosts : [];

  const subtotal = (Number(project.totalCost) || 0) + (Number(project.discountAmount) || 0);
  const addOnsTotal = safeAddOns.reduce((acc, curr) => acc + (Number(curr?.price) || 0), 0);
  const additionalPackagesTotal = safeAdditionalPackages.reduce(
    (acc, item) => acc + (Number(item?.price) || 0),
    0,
  );
  const customCostsTotal = safeCustomCosts.reduce(
    (acc, curr) => acc + (Number(curr?.amount) || 0),
    0,
  );
  const packagePrice = Math.max(
    0,
    subtotal -
      addOnsTotal -
      additionalPackagesTotal -
      (Number(project.transportCost) || 0) -
      customCostsTotal,
  );

  const mainPackage = packages.find(
    (p) => p.id === project.packageId || p.name === project.packageName,
  );
  let displayTeam = '';
  let displayDigitalItems: string[] = [];
  let displayPhysicalItems: PhysicalItem[] = [];
  if (mainPackage) {
    const selectedOption = mainPackage.durationOptions?.find(
      (opt) => opt.label === project.durationSelection,
    );
    displayTeam =
      selectedOption?.photographers?.trim() ||
      [mainPackage.photographers, mainPackage.videographers].filter(Boolean).join(' & ');

    if (selectedOption?.digitalItems?.length) displayDigitalItems = selectedOption.digitalItems;
    if (selectedOption?.physicalItems?.length) displayPhysicalItems = selectedOption.physicalItems;
    if (displayDigitalItems.length === 0 && mainPackage.digitalItems?.length) {
      displayDigitalItems = mainPackage.digitalItems;
    }
    if (displayPhysicalItems.length === 0 && mainPackage.physicalItems?.length) {
      displayPhysicalItems = mainPackage.physicalItems;
    }
  }

  const rows: InvoiceTableRow[] = [];

  rows.push({
    no: '1',
    title: sanitize(project.packageName || '-'),
    titleSize: 8.5,
    titleBold: true,
    subs: [
      ...(displayTeam ? [displayTeam] : []),
      ...(displayDigitalItems.length > 0
        ? displayDigitalItems
        : ['Package utama layanan profesional']),
    ],
    physicalLabel: displayPhysicalItems.length > 0 ? 'Vendor (Allpackage):' : undefined,
    physicals: displayPhysicalItems.map((item) => item.name),
    price: formatCurrency(packagePrice),
  });

  safeAdditionalPackages.forEach((packageItem, idx) => {
    const additionalPackage = packages.find(
      (item) => item.id === packageItem.id || item.name === packageItem.name,
    );
    const deliverables = [
      ...(additionalPackage?.digitalItems || []),
      ...(additionalPackage?.physicalItems || []).map((item) => item.name),
    ].filter(Boolean);

    rows.push({
      no: String(2 + idx),
      title: sanitize(packageItem.name || additionalPackage?.name || '-'),
      titleSize: 8.5,
      titleBold: true,
      subs: deliverables,
      physicals: [],
      price: formatCurrency(Number(packageItem.price) || 0),
    });
  });

  safeAddOns.forEach((addon, idx) => {
    rows.push({
      no: String(2 + safeAdditionalPackages.length + idx),
      title: sanitize(addon.name || '-'),
      titleSize: 8,
      titleBold: false,
      subs: ['Add-on Item'],
      physicals: [],
      price: formatCurrency(Number(addon.price) || 0),
    });
  });

  if (project.transportCost && Number(project.transportCost) > 0) {
    rows.push({
      no: String(safeAdditionalPackages.length + safeAddOns.length + 2),
      title: 'Biaya Transport',
      titleSize: 8,
      titleBold: false,
      subs: ['Logistik & Operasional'],
      physicals: [],
      price: formatCurrency(Number(project.transportCost)),
    });
  }

  safeCustomCosts.forEach((cost, idx) => {
    const transportOffset = project.transportCost && Number(project.transportCost) > 0 ? 1 : 0;
    const rowNo =
      2 + safeAdditionalPackages.length + safeAddOns.length + transportOffset + idx;
    rows.push({
      no: String(rowNo),
      title: sanitize(cost.description || '-'),
      titleSize: 8,
      titleBold: false,
      subs: [],
      physicals: [],
      price: formatCurrency(Number(cost.amount) || 0),
    });
  });

  return {
    subtotal,
    packagePrice,
    displayTeam,
    displayDigitalItems,
    displayPhysicalItems,
    rows,
    proofAttachments,
  };
}
