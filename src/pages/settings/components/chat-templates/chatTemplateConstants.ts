import {
    DEFAULT_BOOKING_FORM_TEMPLATE,
    DEFAULT_EXPENSE_SHARE_TEMPLATE,
    DEFAULT_INVOICE_SHARE_TEMPLATE,
    DEFAULT_PACKAGE_SHARE_TEMPLATE,
    DEFAULT_PORTAL_SHARE_TEMPLATE,
    DEFAULT_RECEIPT_SHARE_TEMPLATE,
} from '../../../../constants';

export const VARIABLE_CHIPS = [
    { label: '{clientName}', desc: 'Nama pengantin' },
    { label: '{projectName}', desc: 'Nama acara' },
    { label: '{packageName}', desc: 'Nama paket' },
    { label: '{amountPaid}', desc: 'Sudah dibayar' },
    { label: '{totalCost}', desc: 'Total biaya' },
    { label: '{sisaTagihan}', desc: 'Sisa pembayaran' },
    { label: '{portalLink}', desc: 'Link portal pengantin' },
    { label: '{companyName}', desc: 'Nama perusahaan' },
];

export const BILLING_VARIABLE_CHIPS = [
    { label: '{clientName}', desc: 'Nama pengantin' },
    { label: '{projectDetails}', desc: 'Rincian acara & sisa pembayaran per acara' },
    { label: '{totalDue}', desc: 'Total sisa pembayaran' },
    { label: '{portalLink}', desc: 'Link portal pengantin' },
    { label: '{bankAccount}', desc: 'No. rekening bank' },
    { label: '{companyName}', desc: 'Nama perusahaan' },
];

export const PREVIEW_VARS: Record<string, string> = {
    clientName: 'Budi & Ani',
    projectName: 'Wedding Budi & Ani',
    packageName: 'Gold Package',
    amountPaid: 'Rp 5.000.000',
    totalCost: 'Rp 10.000.000',
    sisaTagihan: 'Rp 5.000.000',
    portalLink: 'https://example.com/portal/abc123',
    projectDetails: '- Acara Pernikahan: *Wedding Budi & Ani*\n  Sisa Pembayaran: Rp 5.000.000',
    totalDue: 'Rp 5.000.000',
    bankAccount: 'BCA 1234567890 a.n. Wedding Studio',
    companyName: 'Wedding Studio',
    leadName: 'Calon Pengantin',
    packageLink: 'https://example.com/packages/abc123',
    bookingFormLink: 'https://example.com/booking/abc123',
    invoiceLink: 'https://example.com/invoice/abc123',
    receiptLink: 'https://example.com/receipt/abc123',
    txDate: '14 Maret 2026',
    txAmount: 'Rp 2.000.000',
    txMethod: 'Transfer BCA',
    txDesc: 'Pelunasan biaya fotografi',
    targetName: 'Vendor Bunga',
};

export const SHARE_TEMPLATE_CONFIGS = [
    {
        key: 'packageShareTemplate' as const,
        label: 'Bagikan Katalog Package',
        desc: 'Digunakan saat share link katalog package ke Calon Pengantin di halaman Leads.',
        icon: '',
        color: 'purple',
        placeholder: 'Tulis template pesan untuk berbagi katalog package...',
        defaultValue: DEFAULT_PACKAGE_SHARE_TEMPLATE,
        variables: [
            { label: '{leadName}', desc: 'Nama calon pengantin' },
            { label: '{companyName}', desc: 'Nama perusahaan' },
            { label: '{packageLink}', desc: 'Link katalog package' },
        ],
    },
    {
        key: 'bookingFormTemplate' as const,
        label: 'Kirim Form Booking',
        desc: 'Digunakan saat mengirim link form booking ke Calon Pengantin.',
        icon: '',
        color: 'blue',
        placeholder: 'Tulis template pesan untuk mengirim form booking...',
        defaultValue: DEFAULT_BOOKING_FORM_TEMPLATE,
        variables: [
            { label: '{leadName}', desc: 'Nama calon pengantin' },
            { label: '{companyName}', desc: 'Nama perusahaan' },
            { label: '{bookingFormLink}', desc: 'Link form booking' },
        ],
    },
    {
        key: 'invoiceShareTemplate' as const,
        label: 'Kirim Invoice',
        desc: 'Digunakan saat share link Invoice PDF via WhatsApp dari halaman Acara Pernikahan.',
        icon: '',
        color: 'yellow',
        placeholder: 'Tulis template pesan untuk mengirim invoice...',
        defaultValue: DEFAULT_INVOICE_SHARE_TEMPLATE,
        variables: [
            { label: '{clientName}', desc: 'Nama pengantin' },
            { label: '{companyName}', desc: 'Nama perusahaan' },
            { label: '{projectName}', desc: 'Nama acara' },
            { label: '{totalCost}', desc: 'Total biaya' },
            { label: '{amountPaid}', desc: 'Sudah dibayar' },
            { label: '{sisaTagihan}', desc: 'Sisa pembayaran' },
            { label: '{invoiceLink}', desc: 'Link invoice PDF' },
        ],
    },
    {
        key: 'receiptShareTemplate' as const,
        label: 'Kirim Tanda Terima Pelanggan',
        desc: 'Digunakan saat share Tanda Terima Pembayaran PDF ke pelanggan.',
        icon: '',
        color: 'green',
        placeholder: 'Tulis template pesan untuk mengirim tanda terima...',
        defaultValue: DEFAULT_RECEIPT_SHARE_TEMPLATE,
        variables: [
            { label: '{clientName}', desc: 'Nama pengantin' },
            { label: '{companyName}', desc: 'Nama perusahaan' },
            { label: '{projectName}', desc: 'Nama acara' },
            { label: '{txDate}', desc: 'Tanggal transaksi' },
            { label: '{txAmount}', desc: 'Jumlah pembayaran' },
            { label: '{txMethod}', desc: 'Metode pembayaran' },
            { label: '{txDesc}', desc: 'Keterangan transaksi' },
            { label: '{receiptLink}', desc: 'Link tanda terima PDF' },
        ],
    },
    {
        key: 'expenseShareTemplate' as const,
        label: 'Kirim Slip Pengeluaran',
        desc: 'Digunakan saat share Bukti Pengeluaran / Slip Pembayaran ke vendor/supplier.',
        icon: '',
        color: 'red',
        placeholder: 'Tulis template pesan untuk mengirim slip pengeluaran...',
        defaultValue: DEFAULT_EXPENSE_SHARE_TEMPLATE,
        variables: [
            { label: '{targetName}', desc: 'Nama penerima / vendor' },
            { label: '{companyName}', desc: 'Nama perusahaan' },
            { label: '{txDate}', desc: 'Tanggal transaksi' },
            { label: '{txAmount}', desc: 'Jumlah pembayaran' },
            { label: '{txMethod}', desc: 'Metode pembayaran' },
            { label: '{txDesc}', desc: 'Keterangan transaksi' },
            { label: '{receiptLink}', desc: 'Link slip PDF' },
        ],
    },
    {
        key: 'portalShareTemplate' as const,
        label: 'Share Portal Pengantin',
        desc: 'Digunakan saat membagikan link Portal Pengantin.',
        icon: '',
        color: 'cyan',
        placeholder: 'Tulis template pesan untuk share portal pengantin...',
        defaultValue: DEFAULT_PORTAL_SHARE_TEMPLATE,
        variables: [
            { label: '{clientName}', desc: 'Nama pengantin' },
            { label: '{companyName}', desc: 'Nama perusahaan' },
            { label: '{portalLink}', desc: 'Link portal pengantin' },
        ],
    },
] as const;

export type ShareTemplateConfig = typeof SHARE_TEMPLATE_CONFIGS[number];

/**
 * Menyisipkan placeholder variabel pada posisi kursor aktif di dalam textarea.
 */
export const insertTextAtCursor = (
    textareaId: string,
    currentValue: string,
    variable: string,
    onChange: (nextValue: string) => void,
) => {
    const textarea = document.getElementById(textareaId) as HTMLTextAreaElement | null;
    if (!textarea) {
        onChange(currentValue + variable);
        return;
    }

    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const nextValue = currentValue.substring(0, start) + variable + currentValue.substring(end);
    onChange(nextValue);
    setTimeout(() => {
        textarea.focus();
        textarea.setSelectionRange(start + variable.length, start + variable.length);
    }, 0);
};
