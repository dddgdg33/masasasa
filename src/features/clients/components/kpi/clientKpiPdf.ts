import {
    Client,
    Lead,
    Package,
    Profile,
    Project,
    Transaction,
    TransactionType,
} from '../../../../types';
import { resolveLeadStatus } from '../../../../constants';
import { formatCurrency } from '../../../../utils/formatters';
import { buildReportFileName, downloadReportPdf, ReportSection } from '../../../../shared/utils/reportPdf';
import { buildClientLedger, extractCityFromAddress } from '../../utils/clientLedger';
import {
    CityStatItem,
    CityTableTotals,
    ClientTableTotals,
    ClientTransactionTotal,
    LeadConversionStats,
    PackageStatItem,
    PackageTableTotals,
} from './kpiTypes';

export interface ExportClientKpiCsvParams {
    typeReportClientsInTable: Client[];
    filteredProjects: Project[];
}

export function exportClientKpiCsv({ typeReportClientsInTable, filteredProjects }: ExportClientKpiCsvParams) {
    const headers = ['Nama', 'Email', 'Telepon', 'Status', 'Terdaftar', 'Total Nilai'];
    const rows = typeReportClientsInTable.map(client => {
        const totalValue = filteredProjects.filter(p => p.clientId === client.id).reduce((sum, p) => sum + p.totalCost, 0);
        return [
            client.name,
            client.email,
            client.phone,
            client.status,
            new Date(client.since).toLocaleDateString('id-ID'),
            formatCurrency(totalValue),
        ];
    });

    const csvContent = [headers, ...rows].map(row => row.join(',')).join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `laporan-pengantin-${new Date().toISOString().split('T')[0]}.csv`;
    link.click();
}

export interface ExportClientKpiPdfParams {
    clients: Client[];
    filteredClients: Client[];
    filteredProjects: Project[];
    filteredLeads: Lead[];
    transactions: Transaction[];
    packages: Package[];
    profile: Profile | null;
    monthFilter: string;
    reportPeriodLabel: string;
    totalRevenue: number;
    clientTableTotals: ClientTableTotals;
    typeReportClients: Client[];
    typeReportDirectClients: Client[];
    typeReportVendorClients: Client[];
    typeReportProjects: Project[];
    typeReportDirectProjects: Project[];
    typeReportVendorProjects: Project[];
    typeReportDirectRevenue: number;
    typeReportVendorRevenue: number;
    typeReportRevenue: number;
    typeReportAvgDirectRevenue: number;
    typeReportAvgVendorRevenue: number;
    typeReportAvgRevenuePerClient: number;
    typeReportDirectRevenueShare: string;
    typeReportVendorRevenueShare: string;
    typeReportClientsInTable: Client[];
    typeReportClientTableTotals: ClientTableTotals;
    clientTransactionTotals: Map<string, ClientTransactionTotal>;
    cityStats: CityStatItem[];
    cityTableTotals: CityTableTotals;
    packageStats: PackageStatItem[];
    packageTableTotals: PackageTableTotals;
    leadConversionStats: LeadConversionStats;
}

export async function exportClientKpiPdf(params: ExportClientKpiPdfParams): Promise<void> {
    const {
        clients,
        filteredClients,
        filteredProjects,
        filteredLeads,
        transactions,
        packages,
        profile,
        monthFilter,
        reportPeriodLabel,
        totalRevenue,
        clientTableTotals,
        typeReportClients,
        typeReportDirectClients,
        typeReportVendorClients,
        typeReportProjects,
        typeReportDirectProjects,
        typeReportVendorProjects,
        typeReportDirectRevenue,
        typeReportVendorRevenue,
        typeReportRevenue,
        typeReportAvgDirectRevenue,
        typeReportAvgVendorRevenue,
        typeReportAvgRevenuePerClient,
        typeReportDirectRevenueShare,
        typeReportVendorRevenueShare,
        typeReportClientsInTable,
        typeReportClientTableTotals,
        clientTransactionTotals,
        cityStats,
        cityTableTotals,
        packageStats,
        packageTableTotals,
        leadConversionStats,
    } = params;

    const clientNameById = new Map(clients.map(client => [client.id, client.name]));
    const projectMetaById = new Map<string, { clientName: string; projectName: string }>();
    filteredProjects.forEach(project => {
        projectMetaById.set(project.id, {
            clientName: clientNameById.get(project.clientId) || '-',
            projectName: project.projectName || project.packageName || 'Acara',
        });
    });

    const transactionRows = transactions
        .filter(transaction => !!transaction.projectId && projectMetaById.has(transaction.projectId))
        .map(transaction => {
            const meta = projectMetaById.get(transaction.projectId as string)!;
            const isIncome = transaction.type === TransactionType.INCOME;
            return {
                date: transaction.date,
                clientName: meta.clientName,
                projectName: meta.projectName,
                direction: isIncome ? 'Masuk' : 'Keluar',
                category: transaction.category || (isIncome ? 'Pembayaran Klien' : 'Biaya Acara'),
                description: transaction.description || '-',
                amount: isIncome ? transaction.amount : -transaction.amount,
            };
        })
        .sort((left, right) => new Date(left.date).getTime() - new Date(right.date).getTime());

    const transactionNetTotal = transactionRows.reduce((sum, row) => sum + row.amount, 0);

    const sections: ReportSection[] = [
        {
            title: '1. Ringkasan Tipe Klien (Langsung vs Vendor)',
            columns: [
                { header: 'Tipe Klien', width: 1.6 },
                { header: 'Pengantin', width: 1, align: 'right' },
                { header: 'Total Acara', width: 1, align: 'right' },
                { header: 'Omzet', width: 1.7, isCurrency: true, tone: 'positive' },
                { header: 'Rata-rata / Acara', width: 1.5, isCurrency: true },
                { header: 'Share Omzet', width: 1, align: 'right' },
            ],
            rows: [
                ['Langsung (Direct)', typeReportDirectClients.length, typeReportDirectProjects.length, typeReportDirectRevenue, typeReportAvgDirectRevenue, `${typeReportDirectRevenueShare}%`],
                ['Vendor / WO', typeReportVendorClients.length, typeReportVendorProjects.length, typeReportVendorRevenue, typeReportAvgVendorRevenue, `${typeReportVendorRevenueShare}%`],
                ['TOTAL', typeReportClients.length, typeReportProjects.length, typeReportRevenue, typeReportAvgRevenuePerClient, '100%'],
            ],
        },
        {
            title: '2. Rincian Pengantin (Detail Paket, Biaya Produksi & Laba Bersih)',
            columns: [
                { header: 'Pengantin', width: 1.4 },
                { header: 'Kontak', width: 1 },
                { header: 'Tipe', width: 0.6 },
                { header: 'Kota / Daerah', width: 0.9 },
                { header: 'Rincian Paket Acara', width: 2.6 },
                { header: 'Nilai Total', width: 1.1, isCurrency: true, tone: 'positive' },
                { header: 'Rincian Biaya Produksi', width: 2.6 },
                { header: 'Laba Bersih', width: 1.1, isCurrency: true, tone: 'auto' },
                { header: 'Status Bayar', width: 0.8 },
                { header: 'Tanggal Acara', width: 0.9 },
            ],
            rows: typeReportClientsInTable
                .map(client => {
                    const ledger = buildClientLedger(
                        client,
                        filteredProjects,
                        packages,
                        clientTransactionTotals.get(client.id) || { income: 0, expense: 0, expenses: [] },
                    );
                    const packageDetail = ledger.projectCostDetails.length
                        ? ledger.projectCostDetails
                              .map(project => {
                                  const lines = [project.name];
                                  project.items.forEach(item => lines.push(`   - ${item.label}: ${formatCurrency(item.amount)}`));
                                  if (ledger.projectCostDetails.length > 1) lines.push(`   Subtotal: ${formatCurrency(project.total)}`);
                                  return lines.join('\n');
                              })
                              .join('\n')
                        : '-';
                    const expenseDetail = ledger.expenseByProject.length
                        ? ledger.expenseByProject
                              .map(project => {
                                  const lines: string[] = [];
                                  if (ledger.expenseByProject.length > 1) lines.push(project.name);
                                  project.items.forEach(item => lines.push(`   - ${item.label}: ${formatCurrency(item.amount)}`));
                                  lines.push(`   Total: ${formatCurrency(project.total)}`);
                                  return lines.join('\n');
                              })
                              .join('\n')
                        : '-';
                    return [
                        client.name,
                        client.phone || client.email || '-',
                        ledger.isDirect ? 'Langsung' : 'Vendor',
                        extractCityFromAddress(client.address || client.homeAddress || ''),
                        packageDetail,
                        ledger.totalVal,
                        expenseDetail,
                        ledger.netProfit,
                        ledger.payStatus,
                        ledger.eventDates.length ? ledger.eventDates.map(date => new Date(date).toLocaleDateString('id-ID')).join('\n') : '-',
                    ];
                })
                .concat([
                    [
                        `TOTAL (${typeReportClientsInTable.length} pengantin)`,
                        '',
                        '',
                        '',
                        '',
                        typeReportClientTableTotals.projectValue,
                        typeReportClientTableTotals.expense,
                        typeReportClientTableTotals.netProfit,
                        '',
                        '',
                    ],
                ]),
            emptyText: 'Tidak ada data pengantin pada periode ini.',
        },
        {
            title: '3. Peringkat Daerah & Kota Pengantin',
            columns: [
                { header: 'No', width: 0.4, align: 'right' },
                { header: 'Daerah / Kota', width: 1.6 },
                { header: 'Pengantin', width: 1, align: 'right' },
                { header: 'Calon (Leads)', width: 1, align: 'right' },
                { header: 'Total Acara', width: 1, align: 'right' },
                { header: 'Total Nilai Acara', width: 1.7, isCurrency: true },
                { header: 'Share %', width: 0.9, align: 'right' },
            ],
            rows: cityStats
                .map((city, index) => [
                    index + 1,
                    city.name,
                    city.clientCount,
                    city.leadCount,
                    city.projectCount,
                    city.totalRevenue,
                    `${city.percentage.toFixed(1)}%`,
                ])
                .concat([
                    [
                        '',
                        'TOTAL',
                        cityTableTotals.clients,
                        cityTableTotals.leads,
                        cityTableTotals.projects,
                        cityTableTotals.revenue,
                        cityTableTotals.clients > 0 ? '100.0%' : '-',
                    ],
                ]),
            emptyText: 'Belum ada data daerah/kota pengantin.',
        },
        {
            title: '4. Komparasi Paket & Pricelist',
            columns: [
                { header: 'No', width: 0.4, align: 'right' },
                { header: 'Nama Paket', width: 1.8 },
                { header: 'Kategori', width: 1 },
                { header: 'Region', width: 1 },
                { header: 'Pricelist Standar', width: 1.4, isCurrency: true },
                { header: 'Pesanan', width: 0.8, align: 'right' },
                { header: 'Total Omzet', width: 1.6, isCurrency: true, tone: 'positive' },
                { header: 'Kontribusi Omzet', width: 1.1, align: 'right' },
                { header: 'Rata-rata Realisasi', width: 1.5, isCurrency: true },
            ],
            rows: packageStats
                .map((pkg, index) => [
                    index + 1,
                    pkg.name,
                    pkg.category,
                    pkg.region,
                    pkg.pricelistPrice,
                    `${pkg.orderCount}x`,
                    pkg.totalOmzet,
                    `${pkg.revenueContribution.toFixed(1)}%`,
                    pkg.avgRealizedPrice,
                ])
                .concat([
                    [
                        '',
                        'TOTAL',
                        '',
                        '',
                        packageTableTotals.pricelist,
                        `${packageTableTotals.orders}x`,
                        packageTableTotals.revenue,
                        totalRevenue > 0 ? `${((packageTableTotals.revenue / totalRevenue) * 100).toFixed(1)}%` : '-',
                        packageTableTotals.orders > 0 ? packageTableTotals.revenue / packageTableTotals.orders : 0,
                    ],
                ]),
            emptyText: 'Belum ada data paket dan pricelist.',
        },
        {
            title: '5. Efektivitas Channel Promosi',
            columns: [
                { header: 'Channel', width: 2 },
                { header: 'Total Calon', width: 1, align: 'right' },
                { header: 'Closing', width: 1, align: 'right' },
                { header: 'Tingkat Konversi', width: 1.2, align: 'right' },
            ],
            rows: leadConversionStats.channels.map(channel => [channel.channel, channel.total, channel.converted, `${channel.rate}%`]),
            emptyText: 'Belum ada channel promosi yang tercatat.',
        },
        {
            title: '7. Daftar Calon Pengantin (Leads)',
            columns: [
                { header: 'Nama Calon', width: 1.6 },
                { header: 'Status', width: 1 },
                { header: 'Channel', width: 1 },
                { header: 'Lokasi / Kota', width: 1.5 },
                { header: 'WhatsApp', width: 1.1 },
                { header: 'Rencana Acara', width: 1.1 },
                { header: 'Tanggal Masuk', width: 1.1 },
            ],
            rows: filteredLeads
                .map(lead => [
                    lead.name,
                    resolveLeadStatus(lead),
                    lead.contactChannel || '-',
                    lead.location || lead.address || '-',
                    lead.whatsapp || '-',
                    lead.eventDate ? new Date(lead.eventDate).toLocaleDateString('id-ID') : '-',
                    lead.date ? new Date(lead.date).toLocaleDateString('id-ID') : '-',
                ])
                .concat([['TOTAL', `${filteredLeads.length} calon`, '', '', '', '', '']]),
            emptyText: 'Tidak ada data calon pengantin untuk periode ini.',
        },
        {
            title: '8. Daftar Transaksi Kas Pengantin (Detail)',
            columns: [
                { header: 'Tanggal', width: 1 },
                { header: 'Pengantin', width: 1.5 },
                { header: 'Acara', width: 1.6 },
                { header: 'Tipe', width: 0.7 },
                { header: 'Kategori', width: 1.3 },
                { header: 'Keterangan', width: 2.2 },
                { header: 'Jumlah', width: 1.3, isCurrency: true, tone: 'auto' },
            ],
            rows: transactionRows
                .map(row => [
                    row.date ? new Date(row.date).toLocaleDateString('id-ID') : '-',
                    row.clientName,
                    row.projectName,
                    row.direction,
                    row.category,
                    row.description,
                    row.amount,
                ])
                .concat([['TOTAL', `${transactionRows.length} transaksi`, '', '', 'Arus Kas Bersih', '', transactionNetTotal]]),
            emptyText: 'Belum ada transaksi kas pengantin pada periode ini.',
        },
    ];

    await downloadReportPdf({
        title: 'Laporan KPI Pengantin',
        subtitle: profile?.companyName || undefined,
        periodLabel: reportPeriodLabel,
        profile,
        filename: buildReportFileName('Laporan-KPI-Pengantin', monthFilter || 'semua-periode'),
        summaryCards: [
            { label: 'Total Pengantin', value: String(filteredClients.length) },
            { label: 'Total Proyek', value: String(filteredProjects.length) },
            { label: 'Total Omzet', value: formatCurrency(totalRevenue) },
            { label: 'Total Biaya Produksi', value: formatCurrency(clientTableTotals.expense), tone: 'negative' },
            {
                label: 'Laba Bersih',
                value: formatCurrency(clientTableTotals.netProfit),
                tone: clientTableTotals.netProfit >= 0 ? 'positive' : 'negative',
            },
            { label: 'Total Leads', value: String(filteredLeads.length) },
        ],
        sections,
        footerNote: `Dibuat otomatis oleh sistem pada ${new Date().toLocaleString('id-ID')}.`,
    });
}
