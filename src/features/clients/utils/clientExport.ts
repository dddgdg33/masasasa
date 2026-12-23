import ExcelJS from 'exceljs';
import { downloadCSV } from '../../../utils/export';
import {
    createExcelDataWorksheet,
    createExcelSummaryWorksheet,
    downloadExcelWorkbook,
    formatExcelValueForCsv,
    getExportDateStamp,
    type ExcelCellValue as CellValue,
    type ExcelColumnDefinition as ColumnDefinition,
    type ExcelExportRow as ExportRow,
    type ExcelSheetDefinition as SheetDefinition,
    type ExcelSummaryRow as SummaryRow,
} from '../../../utils/excelExport';
import {
    formatDateTimeDisplay,
    formatRupiahPlain,
    parseDateValue,
    parseTimeValue,
    toFiniteNumber as toNumber,
} from '../../../utils/formatters';
import { PaymentStatus, TransactionType } from '../../../types';
import type { Transaction } from '../../../types';
import type { ClientWithSummary } from '../hooks/useClients';

interface ExportContext {
    companyName?: string;
}

interface ClientExportPayload {
    generatedAt: Date;
    companyName: string;
    summary: SummaryRow[];
    sheets: SheetDefinition[];
}

const SECTION_FILL: Record<string, string> = {
    'Data Utama': 'FFEFF6FF',
    'Keuangan': 'FFECFDF5',
    'Status Pembayaran': 'FFFFF7ED',
    'Status Proyek': 'FFF5F3FF',
};

const COMPLETED_PROJECT_STATUS = 'Selesai';
const CANCELLED_PROJECT_STATUS = 'Dibatalkan';

const cancelledPaymentKeywords = /(batal|dibatalkan|ditolak|gagal)/i;
const refundKeywords = /(refund|pengembalian|koreksi)/i;

const inferPaymentKind = (transaction: Transaction) => {
    const haystack = `${transaction.category || ''} ${transaction.description || ''}`.toLowerCase();
    if (refundKeywords.test(haystack) || toNumber(transaction.amount) < 0) return 'Refund / Koreksi';
    if (/(^|\W)(dp|uang muka)(\W|$)|booking fee/i.test(haystack)) return 'DP';
    if (/pelunasan|lunas/i.test(haystack)) return 'Pelunasan';
    if (/termin|angsuran/i.test(haystack)) return 'Termin';
    return 'Pembayaran';
};

const inferPaymentRowStatus = (transaction: Transaction) => {
    const haystack = `${transaction.category || ''} ${transaction.description || ''}`.toLowerCase();
    if (cancelledPaymentKeywords.test(haystack)) return 'Batal / Ditolak';
    if (refundKeywords.test(haystack) || toNumber(transaction.amount) < 0) return 'Refund / Koreksi';
    return 'Diterima';
};

/**
 * Kontribusi transaksi terhadap pembayaran bersih.
 * - Hanya transaksi pemasukan yang dihitung.
 * - Transaksi batal / ditolak tidak dihitung (0).
 * - Refund / koreksi bernilai negatif otomatis mengurangi total.
 */
const getPaymentContribution = (transaction: Transaction) => {
    if (transaction.type !== TransactionType.INCOME) return 0;
    const haystack = `${transaction.category || ''} ${transaction.description || ''}`.toLowerCase();
    if (cancelledPaymentKeywords.test(haystack)) return 0;
    return toNumber(transaction.amount);
};

/**
 * Total pembayaran bersih per proyek.
 * Mengikuti konvensi modul keuangan: transaksi adalah sumber kebenaran,
 * `project.amountPaid` hanya dipakai bila belum ada transaksi terkait.
 */
const deriveProjectPaidAmount = (projectAmountPaid: number, projectIncomeTransactions: Transaction[]) => {
    if (projectIncomeTransactions.length === 0) return toNumber(projectAmountPaid);
    return projectIncomeTransactions.reduce((sum, transaction) => sum + getPaymentContribution(transaction), 0);
};

const buildStatusCounts = (items: string[]) =>
    [...items
        .filter(Boolean)
        .reduce((accumulator, item) => {
            accumulator.set(item, (accumulator.get(item) || 0) + 1);
            return accumulator;
        }, new Map<string, number>())
        .entries()];

const statusColor = (value: string) => {
    const normalized = value.toLowerCase();
    if (normalized.includes('lunas') || normalized.includes('selesai') || normalized === 'paid' || normalized.includes('diterima')) {
        return { fill: 'FFDCFCE7', font: 'FF166534' };
    }
    if (normalized.includes('batal') || normalized.includes('ditolak') || normalized.includes('refund') || normalized.includes('gagal') || normalized.includes('cancelled')) {
        return { fill: 'FFFEE2E2', font: 'FFB91C1C' };
    }
    if (normalized.includes('belum') || normalized === 'unpaid' || normalized.includes('pending') || normalized.includes('menunggu')) {
        return { fill: 'FFFEF3C7', font: 'FF92400E' };
    }
    if (
        normalized.includes('dp') || normalized.includes('sebagian') || normalized.includes('proses') ||
        normalized.includes('aktif') || normalized.includes('dikonfirmasi') || normalized.includes('persiapan') ||
        normalized.includes('hari h') || normalized.includes('pasca') || normalized.includes('administrasi') ||
        normalized.includes('serah terima') || normalized.includes('terbayar')
    ) {
        return { fill: 'FFDBEAFE', font: 'FF1D4ED8' };
    }
    return null;
};

interface ProjectSheetContext {
    client: ClientWithSummary;
    project: ClientWithSummary['projects'][number] | null;
}

const buildAddOnDescription = (project: ClientWithSummary['projects'][number] | null) => {
    if (!project) return '';
    const entries = [
        ...(project.addOns || []).map((item) => ({ name: item.name, price: toNumber(item.price) })),
        ...((project.additionalPackages || []).map((item) => ({ name: item.name, price: toNumber(item.price) }))),
        ...((project.customCosts || []).map((item) => ({ name: item.description, price: toNumber(item.amount) }))),
    ].filter((entry) => entry.name);

    return entries.map((entry) => `${entry.name} (${formatRupiahPlain(entry.price)})`).join('\n');
};

const buildClientExportPayload = (
    clients: ClientWithSummary[],
    transactions: Transaction[],
    context: ExportContext = {},
): ClientExportPayload => {
    const generatedAt = new Date();
    const companyName = context.companyName || 'MASSA.PHOTO';

    const projectEntries = clients.flatMap((client) => client.projects.map((project) => ({ client, project })));
    const projectIds = new Set(projectEntries.map(({ project }) => project.id));
    const projectById = new Map(projectEntries.map(({ project }) => [project.id, project]));
    const clientById = new Map(clients.map((client) => [client.id, client]));

    const incomeTransactionsByProjectId = new Map<string, Transaction[]>();
    const expenseTransactionsByProjectId = new Map<string, Transaction[]>();

    transactions
        .filter((transaction) => transaction.projectId && projectIds.has(transaction.projectId))
        .forEach((transaction) => {
            const bucket = transaction.type === TransactionType.EXPENSE
                ? expenseTransactionsByProjectId
                : incomeTransactionsByProjectId;
            const list = bucket.get(transaction.projectId!) || [];
            list.push(transaction);
            bucket.set(transaction.projectId!, list);
        });

    [...incomeTransactionsByProjectId.values()].forEach((list) => {
        list.sort((left, right) => (Date.parse(left.date || '') || 0) - (Date.parse(right.date || '') || 0));
    });
    [...expenseTransactionsByProjectId.values()].forEach((list) => {
        list.sort((left, right) => (Date.parse(left.date || '') || 0) - (Date.parse(right.date || '') || 0));
    });

    const projectPaymentMap = new Map<string, number>();
    projectEntries.forEach(({ project }) => {
        const projectIncome = incomeTransactionsByProjectId.get(project.id) || [];
        projectPaymentMap.set(project.id, deriveProjectPaidAmount(project.amountPaid, projectIncome));
    });

    // ── Sheet: Pengantin & Acara Pernikahan (satu baris per proyek) ────────
    const eventRows: ExportRow[] = [];
    const buildEventRow = ({ client, project }: ProjectSheetContext): ExportRow => {
        const totalPayment = project ? (projectPaymentMap.get(project.id) || 0) : 0;
        const totalContract = project ? toNumber(project.totalCost) : 0;

        return {
            clientId: client.id,
            groomName: client.name,
            brideName: '',
            whatsapp: client.whatsapp || client.phone || '',
            email: client.email || '',
            address: client.homeAddress || client.address || '',
            registeredAt: parseDateValue(client.since),
            clientStatus: client.status || '',
            projectName: project?.projectName || '',
            eventDate: parseDateValue(project?.date),
            eventTime: parseTimeValue(project?.startTime),
            location: project?.location || '',
            venueAddress: project?.address || '',
            packageName: project?.packageName || '',
            packageDuration: project?.durationSelection || '',
            packagePrice: project?.unitPrice ?? null,
            addOns: buildAddOnDescription(project),
            discount: project ? toNumber(project.discountAmount) : 0,
            totalContract,
            totalPayment,
            remainingBalance: totalContract - totalPayment,
            paymentStatus: project?.paymentStatus || '',
            projectStatus: project?.status || '',
            notes: project?.notes || '',
        };
    };

    clients.forEach((client) => {
        if (client.projects.length === 0) {
            eventRows.push(buildEventRow({ client, project: null }));
            return;
        }
        [...client.projects]
            .sort((left, right) => (Date.parse(left.date || '') || 0) - (Date.parse(right.date || '') || 0))
            .forEach((project) => eventRows.push(buildEventRow({ client, project })));
    });

    // ── Sheet: Riwayat Pembayaran (satu baris per transaksi) ──────────────
    const paymentRows: ExportRow[] = transactions
        .filter((transaction) => transaction.projectId && projectIds.has(transaction.projectId) && transaction.type === TransactionType.INCOME)
        .sort((left, right) => (Date.parse(left.date || '') || 0) - (Date.parse(right.date || '') || 0))
        .map((transaction) => {
            const project = projectById.get(transaction.projectId!);
            const client = project ? clientById.get(project.clientId) : undefined;
            const paymentKind = inferPaymentKind(transaction);
            const proofUrl = paymentKind === 'DP' ? (project?.dpProofUrl || '') : '';

            return {
                transactionId: transaction.id,
                paymentDate: parseDateValue(transaction.date),
                clientName: client?.name || project?.clientName || '',
                projectName: project?.projectName || '',
                paymentKind,
                paymentMethod: transaction.method || '',
                amount: toNumber(transaction.amount),
                paymentStatus: inferPaymentRowStatus(transaction),
                note: transaction.description || transaction.category || '',
                proofUrl,
                category: transaction.category || '',
            };
        });

    // ── Sheet: Pengeluaran Proyek ─────────────────────────────────────────
    const expenseRows: ExportRow[] = transactions
        .filter((transaction) => transaction.projectId && projectIds.has(transaction.projectId) && transaction.type === TransactionType.EXPENSE)
        .sort((left, right) => (Date.parse(left.date || '') || 0) - (Date.parse(right.date || '') || 0))
        .map((transaction) => {
            const project = projectById.get(transaction.projectId!);
            const client = project ? clientById.get(project.clientId) : undefined;
            const noteParts = [
                transaction.cardId ? `Kartu: ${transaction.cardId}` : '',
                transaction.pocketId ? `Kantong: ${transaction.pocketId}` : '',
            ].filter(Boolean);

            return {
                expenseId: transaction.id,
                clientName: client?.name || project?.clientName || '',
                projectName: project?.projectName || '',
                expenseDate: parseDateValue(transaction.date),
                category: transaction.category || '',
                description: transaction.description || '',
                vendor: '',
                amount: toNumber(transaction.amount),
                paymentMethod: transaction.method || '',
                status: 'Tercatat',
                note: noteParts.join(' | '),
            };
        });

    // ── Ringkasan ─────────────────────────────────────────────────────────
    const totalContractValue = eventRows.reduce((sum, row) => sum + toNumber(row.totalContract), 0);
    const totalPaymentValue = [...projectPaymentMap.values()].reduce((sum, amount) => sum + amount, 0);
    const totalExpenseValue = expenseRows.reduce((sum, row) => sum + toNumber(row.amount), 0);
    const totalRemainingBalance = totalContractValue - totalPaymentValue;

    const completedProjects = projectEntries.filter(({ project }) => project.status === COMPLETED_PROJECT_STATUS).length;
    const cancelledProjects = projectEntries.filter(({ project }) => project.status === CANCELLED_PROJECT_STATUS).length;
    const runningProjects = projectEntries.filter(({ project }) =>
        project.status !== COMPLETED_PROJECT_STATUS && project.status !== CANCELLED_PROJECT_STATUS).length;
    const unpaidProjects = projectEntries.filter(({ project }) => project.paymentStatus !== PaymentStatus.LUNAS).length;

    // Selaras aturan halaman Keuangan: laba/rugi bersih = pemasukan - pengeluaran.
    const netProjectBalance = totalPaymentValue - totalExpenseValue;

    const summary: SummaryRow[] = [
        { section: 'Data Utama', item: 'Total pengantin / klien', value: clients.length, note: 'Jumlah klien pada data yang diexport', format: 'number' },
        { section: 'Data Utama', item: 'Total proyek / acara', value: projectEntries.length, note: 'Jumlah proyek/acara pada data yang diexport', format: 'number' },
        { section: 'Keuangan', item: 'Total nilai kontrak', value: totalContractValue, note: 'Jumlah kolom "Total Nilai Kontrak"', format: 'currency' },
        { section: 'Keuangan', item: 'Total pembayaran masuk', value: totalPaymentValue, note: 'Hanya transaksi pemasukan yang terhubung ke proyek; transaksi batal tidak dihitung, refund bernilai negatif mengurangi', format: 'currency' },
        { section: 'Keuangan', item: 'Total sisa tagihan', value: totalRemainingBalance, note: 'Total nilai kontrak dikurangi total pembayaran masuk', format: 'currency' },
        { section: 'Keuangan', item: 'Total pengeluaran proyek', value: totalExpenseValue, note: 'Transaksi pengeluaran yang terhubung ke proyek', format: 'currency' },
        { section: 'Keuangan', item: 'Saldo bersih (pembayaran masuk - pengeluaran proyek)', value: netProjectBalance, note: 'Dibandingkan dengan "Laba / Rugi Bersih" halaman Keuangan', format: 'currency' },
        { section: 'Status Proyek', item: 'Proyek selesai', value: completedProjects, note: `Status proyek = ${COMPLETED_PROJECT_STATUS}`, format: 'number' },
        { section: 'Status Proyek', item: 'Proyek berjalan', value: runningProjects, note: 'Status proyek selain selesai dan dibatalkan', format: 'number' },
        { section: 'Status Proyek', item: 'Proyek dibatalkan', value: cancelledProjects, note: `Status proyek = ${CANCELLED_PROJECT_STATUS}`, format: 'number' },
        { section: 'Status Pembayaran', item: 'Proyek belum lunas', value: unpaidProjects, note: 'Status pembayaran bukan Lunas', format: 'number' },
    ];

    buildStatusCounts(projectEntries.map(({ project }) => project.paymentStatus || '').filter(Boolean))
        .forEach(([status, count]) => {
            summary.push({
                section: 'Status Pembayaran',
                item: status,
                value: count,
                note: 'Jumlah proyek',
                format: 'number',
            });
        });

    buildStatusCounts(projectEntries.map(({ project }) => project.status || '').filter(Boolean))
        .forEach(([status, count]) => {
            summary.push({
                section: 'Status Proyek',
                item: status,
                value: count,
                note: 'Jumlah proyek',
                format: 'number',
            });
        });

    const sheets: SheetDefinition[] = [
        {
            name: 'Pengantin & Acara Pernikahan',
            columns: [
                { header: 'ID Klien', key: 'clientId', type: 'text', minWidth: 18 },
                { header: 'Nama Pengantin Pria', key: 'groomName', type: 'text', minWidth: 22 },
                { header: 'Nama Pengantin Wanita', key: 'brideName', type: 'text', minWidth: 22 },
                { header: 'Nomor WhatsApp', key: 'whatsapp', type: 'text', minWidth: 16 },
                { header: 'Email', key: 'email', type: 'text', minWidth: 22 },
                { header: 'Alamat Klien', key: 'address', type: 'text', wrap: true, minWidth: 24, maxWidth: 40 },
                { header: 'Tanggal Pendaftaran', key: 'registeredAt', type: 'date', minWidth: 16, align: 'center' },
                { header: 'Status Klien', key: 'clientStatus', type: 'status', minWidth: 16 },
                { header: 'Nama Acara', key: 'projectName', type: 'text', minWidth: 22 },
                { header: 'Tanggal Acara', key: 'eventDate', type: 'date', minWidth: 16, align: 'center' },
                { header: 'Jam Acara', key: 'eventTime', type: 'time', minWidth: 12, align: 'center' },
                { header: 'Lokasi Acara', key: 'location', type: 'text', minWidth: 18 },
                { header: 'Alamat Venue', key: 'venueAddress', type: 'text', wrap: true, minWidth: 24, maxWidth: 40 },
                { header: 'Paket yang Dipilih', key: 'packageName', type: 'text', minWidth: 20 },
                { header: 'Durasi Paket', key: 'packageDuration', type: 'text', minWidth: 14, align: 'center' },
                { header: 'Harga Paket', key: 'packagePrice', type: 'currency', minWidth: 18 },
                { header: 'Add-on dan Harga Tambahan', key: 'addOns', type: 'text', wrap: true, minWidth: 26, maxWidth: 44 },
                { header: 'Diskon', key: 'discount', type: 'currency', minWidth: 16 },
                { header: 'Total Nilai Kontrak', key: 'totalContract', type: 'currency', minWidth: 18 },
                { header: 'Total Pembayaran Masuk', key: 'totalPayment', type: 'currency', minWidth: 18 },
                { header: 'Sisa Tagihan', key: 'remainingBalance', type: 'currency', minWidth: 18 },
                { header: 'Status Pembayaran', key: 'paymentStatus', type: 'status', minWidth: 18 },
                { header: 'Status Proyek', key: 'projectStatus', type: 'status', minWidth: 16 },
                { header: 'Keterangan', key: 'notes', type: 'text', wrap: true, minWidth: 26, maxWidth: 44 },
            ],
            rows: eventRows,
            emptyMessage: 'Belum terdapat data pengantin & acara pernikahan.',
        },
        {
            name: 'Riwayat Pembayaran',
            columns: [
                { header: 'ID Transaksi', key: 'transactionId', type: 'text', minWidth: 18 },
                { header: 'Tanggal Pembayaran', key: 'paymentDate', type: 'date', minWidth: 16, align: 'center' },
                { header: 'Nama Pengantin', key: 'clientName', type: 'text', minWidth: 22 },
                { header: 'Nama Proyek/Acara', key: 'projectName', type: 'text', minWidth: 22 },
                { header: 'Jenis Pembayaran', key: 'paymentKind', type: 'text', minWidth: 16, align: 'center' },
                { header: 'Metode Pembayaran', key: 'paymentMethod', type: 'text', minWidth: 16 },
                { header: 'Nominal Pembayaran', key: 'amount', type: 'currency', minWidth: 18 },
                { header: 'Status Pembayaran', key: 'paymentStatus', type: 'status', minWidth: 18 },
                { header: 'Catatan', key: 'note', type: 'text', wrap: true, minWidth: 24, maxWidth: 42 },
                { header: 'Bukti Pembayaran', key: 'proofUrl', type: 'text', wrap: true, minWidth: 24, maxWidth: 42 },
                { header: 'Kategori', key: 'category', type: 'text', minWidth: 18 },
            ],
            rows: paymentRows,
            emptyMessage: 'Belum terdapat transaksi pembayaran yang terhubung ke proyek.',
        },
        {
            name: 'Pengeluaran Proyek',
            columns: [
                { header: 'ID Pengeluaran', key: 'expenseId', type: 'text', minWidth: 18 },
                { header: 'Nama Pengantin', key: 'clientName', type: 'text', minWidth: 22 },
                { header: 'Nama Proyek/Acara', key: 'projectName', type: 'text', minWidth: 22 },
                { header: 'Tanggal Pengeluaran', key: 'expenseDate', type: 'date', minWidth: 16, align: 'center' },
                { header: 'Kategori Pengeluaran', key: 'category', type: 'text', minWidth: 20 },
                { header: 'Keterangan', key: 'description', type: 'text', wrap: true, minWidth: 24, maxWidth: 42 },
                { header: 'Vendor atau Penerima', key: 'vendor', type: 'text', minWidth: 18 },
                { header: 'Nominal Pengeluaran', key: 'amount', type: 'currency', minWidth: 18 },
                { header: 'Metode Pembayaran', key: 'paymentMethod', type: 'text', minWidth: 16 },
                { header: 'Status Pengeluaran', key: 'status', type: 'status', minWidth: 16 },
                { header: 'Catatan', key: 'note', type: 'text', wrap: true, minWidth: 22, maxWidth: 38 },
            ],
            rows: expenseRows,
            emptyMessage: 'Belum terdapat transaksi pengeluaran proyek.',
        },
    ];

    return {
        generatedAt,
        companyName,
        summary,
        sheets,
    };
};

const buildWorkbookFromPayload = (payload: ClientExportPayload) => {
    const workbook = new ExcelJS.Workbook();
    workbook.creator = payload.companyName;
    workbook.created = payload.generatedAt;
    workbook.modified = payload.generatedAt;
    Object.assign(workbook, {
        subject: 'Export data pengantin, acara, dan keuangan',
        title: `Export ${payload.companyName}`,
    });

    createExcelSummaryWorksheet(workbook, {
        title: `LAPORAN RINGKASAN — ${payload.companyName}`,
        subtitle: `Laporan data pengantin, acara, dan keuangan • Dibuat: ${formatDateTimeDisplay(payload.generatedAt)}`,
        summary: payload.summary,
        sectionFills: SECTION_FILL,
    });
    payload.sheets.forEach((sheet) => {
        createExcelDataWorksheet(workbook, sheet, { resolveStatusColor: statusColor });
    });

    return workbook;
};

const buildClientExportWorkbook = (
    clients: ClientWithSummary[],
    transactions: Transaction[],
    context: ExportContext = {},
): ExcelJS.Workbook => {
    const payload = buildClientExportPayload(clients, transactions, context);
    return buildWorkbookFromPayload(payload);
};

interface ClientExportCsvPayload {
    filename: string;
    category: string;
    headers: string[];
    rows: (string | number)[][];
}

const buildClientExportCsvPayloads = (
    clients: ClientWithSummary[],
    transactions: Transaction[],
    context: ExportContext = {},
): ClientExportCsvPayload[] => {
    const payload = buildClientExportPayload(clients, transactions, context);
    const dateStamp = getExportDateStamp(payload.generatedAt);

    return payload.sheets.map((sheet) => ({
        filename: `${sheet.name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${dateStamp}.csv`,
        category: sheet.name,
        headers: sheet.columns.map((column) => column.header),
        rows: sheet.rows.map((row) => sheet.columns.map((column) => formatExcelValueForCsv(row[column.key], column))),
    }));
};

export const exportClientsToExcel = async (
    clients: ClientWithSummary[],
    transactions: Transaction[],
    context: ExportContext = {},
) => {
    const workbook = buildClientExportWorkbook(clients, transactions, context);
    await downloadExcelWorkbook(workbook, `data-pengantin-lengkap-${getExportDateStamp()}.xlsx`);
};

const exportClientsToCategoryCSVs = (
    clients: ClientWithSummary[],
    transactions: Transaction[],
    context: ExportContext = {},
) => {
    const csvPayloads = buildClientExportCsvPayloads(clients, transactions, context);
    csvPayloads.forEach((csvPayload) => {
        downloadCSV(csvPayload.headers, csvPayload.rows, csvPayload.filename);
    });
};

const CLIENT_EXPORT_CSV_CATEGORIES = [
    'Pengantin & Acara Pernikahan',
    'Riwayat Pembayaran',
    'Pengeluaran Proyek',
] as const;
