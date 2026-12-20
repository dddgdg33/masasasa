import { Client, ClientType, Package, Project } from '../../../types';
import { formatLocalDateKey as toLocalDateString } from '../../../utils/formatters';
import { getClientScopedProjects } from './clientScope';

/**
 * Menghasilkan kunci bulan saat ini dalam format `YYYY-MM` berdasarkan waktu lokal.
 */
export const getCurrentMonthKey = (): string => {
    const now = new Date();
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
};

/**
 * Ubah kunci bulan (`YYYY-MM`) menjadi rentang `[awal, akhir]` dalam format tanggal lokal.
 */
export const monthKeyToRange = (key: string): [string, string] => {
    if (!key) return ['', ''];
    const [year, month] = key.split('-').map(Number);
    if (!year || !month) return ['', ''];
    return [toLocalDateString(new Date(year, month - 1, 1)), toLocalDateString(new Date(year, month, 0))];
};

/**
 * Format kunci bulan (`YYYY-MM`) menjadi label bahasa Indonesia, misalnya `"Desember 2026"`.
 */
export const formatMonthKeyLabel = (key: string): string => {
    const [year, month] = key.split('-').map(Number);
    if (!year || !month) return '';
    return new Date(year, month - 1, 1).toLocaleDateString('id-ID', { month: 'long', year: 'numeric' });
};

const INDONESIA_CITIES = [
    'Serang', 'Pandeglang', 'Cilegon', 'Lebak', 'Rangkasbitung', 'Tangerang', 'Tangerang Selatan', 'Tangsel',
    'Jakarta', 'Jakarta Barat', 'Jakarta Pusat', 'Jakarta Selatan', 'Jakarta Timur', 'Jakarta Utara',
    'Bogor', 'Depok', 'Bekasi', 'Karawang', 'Bandung', 'Bandung Barat', 'Cimahi',
    'Sukabumi', 'Cianjur', 'Purwakarta', 'Subang', 'Indramayu', 'Cirebon', 'Kuningan',
    'Majalengka', 'Sumedang', 'Garut', 'Tasikmalaya', 'Ciamis', 'Pangandaran', 'Banjar',
    'Semarang', 'Surakarta', 'Solo', 'Yogyakarta', 'Jogja', 'Surabaya', 'Malang',
    'Denpasar', 'Medan', 'Palembang', 'Bandar Lampung', 'Lampung',
];

const LOCATION_KEYWORDS = [
    'jalan', 'jl', 'jln', 'no', 'nomor', 'rt', 'rw', 'kecamatan', 'kec',
    'kelurahan', 'kel', 'desa', 'provinsi', 'prov', 'daerah khusus', 'ibukota',
    'khusus', 'dki', 'dk', 'gedung', 'hotel', 'hall',
];

const toTitleCase = (value: string): string =>
    value
        .split(' ')
        .map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
        .join(' ');

/**
 * Mengekstrak nama kota/kabupaten dari teks alamat bebas.
 */
export const extractCityFromAddress = (address: string): string => {
    if (!address || !address.trim()) return 'Lainnya';

    const addr = address.trim();

    for (const city of INDONESIA_CITIES) {
        const regex = new RegExp(`(^|[^a-zA-Z])${city}([^a-zA-Z]|$)`, 'i');
        if (regex.test(addr)) {
            return city;
        }
    }

    const cityPattern = addr.match(/(?:kota|kabupaten|kab\.?)\s+([a-zA-Z\s]+)/i);
    if (cityPattern && cityPattern[1]) {
        return toTitleCase(cityPattern[1].trim());
    }

    const parts = addr.split(',').map(part => part.trim()).filter(Boolean);
    if (parts.length === 0) return 'Lainnya';

    const meaningfulParts = parts.filter(part => {
        const lowerPart = part.toLowerCase();
        if (LOCATION_KEYWORDS.some(keyword => lowerPart.includes(keyword))) return false;
        if (/^\d+$/.test(part)) return false;
        if (part.length < 3) return false;
        if (/^\d+[a-zA-Z]?$/.test(part)) return false;
        return true;
    });

    if (meaningfulParts.length > 0) {
        return toTitleCase(meaningfulParts[meaningfulParts.length - 1]);
    }

    return toTitleCase(parts[parts.length - 1]);
};

interface LedgerLineItem {
    label: string;
    amount: number;
}

interface LedgerProject {
    id: string;
    name: string;
    total: number;
    items: LedgerLineItem[];
}

interface LedgerExpenseGroup {
    id: string;
    name: string;
    total: number;
    items: LedgerLineItem[];
}

export interface ClientTransactionTotals {
    income: number;
    expense: number;
    expenses: { projectId: string; label: string; amount: number }[];
}

export interface ClientLedgerSummary {
    isDirect: boolean;
    totalVal: number;
    eventDates: string[];
    projectCostDetails: LedgerProject[];
    expenseByProject: LedgerExpenseGroup[];
    expenseTotal: number;
    netProfit: number;
    payStatus: string;
}

/**
 * Membentuk detail paket, biaya produksi, dan laba bersih satu pengantin.
 * Dipakai bersama oleh tabel `Rincian Pengantin` dan laporan PDF agar kolom
 * yang tampil di layar sama persis dengan yang diunduh.
 */
export const buildClientLedger = (
    client: Client,
    projects: Project[],
    packages: Package[],
    transactionTotals: ClientTransactionTotals,
): ClientLedgerSummary => {
    const isDirect = !client.clientType || (client.clientType as string) === ClientType.DIRECT;
    const clientProjects = getClientScopedProjects(client, projects);
    const totalVal = clientProjects.reduce((sum, project) => sum + project.totalCost, 0);
    const packageIds = new Set(packages.map(packageItem => packageItem.id));

    const projectCostDetails: LedgerProject[] = clientProjects.map(project => {
        const selectedAddOns = (project.addOns || []).filter(item => item && (item.name || item.id));
        const additionalPackages = project.additionalPackages?.length
            ? project.additionalPackages
            : selectedAddOns.filter(item => item.id && packageIds.has(item.id) && item.id !== project.packageId);
        const additionalPackageIds = new Set(additionalPackages.map(item => item.id));
        const regularAddOns = selectedAddOns.filter(item =>
            (!item.id || !packageIds.has(item.id)) && !additionalPackageIds.has(item.id),
        );
        const customCosts = project.customCosts || [];
        const customCostTotal = customCosts.reduce((sum, item) => sum + (Number(item.amount) || 0), 0);
        const additionalPackageTotal = additionalPackages.reduce((sum, item) => sum + (Number(item.price) || 0), 0);
        const addOnTotal = regularAddOns.reduce((sum, item) => sum + (Number(item.price) || 0), 0);
        const transportCost = Number(project.transportCost) || 0;
        const printingCost = Number(project.printingCost) || 0;
        const primaryPackageTotal = project.totalCost - customCostTotal - additionalPackageTotal - addOnTotal - transportCost - printingCost;
        const items: LedgerLineItem[] = [
            { label: `Paket utama · ${project.packageName || 'Paket'}`, amount: primaryPackageTotal },
            ...additionalPackages.map(item => ({
                label: `Paket tambahan · ${item.name || packages.find(packageItem => packageItem.id === item.id)?.name || 'Paket'}`,
                amount: Number(item.price) || 0,
            })),
            ...regularAddOns.map(item => ({ label: `Add-on · ${item.name || 'Tambahan'}`, amount: Number(item.price) || 0 })),
            ...(printingCost > 0 ? [{ label: 'Produksi fisik', amount: printingCost }] : []),
            ...(transportCost > 0 ? [{ label: 'Transport', amount: transportCost }] : []),
            ...customCosts.map(item => ({ label: item.description || 'Biaya tambahan', amount: Number(item.amount) || 0 })),
        ];
        return {
            id: project.id,
            name: project.projectName || project.packageName || 'Acara',
            total: project.totalCost,
            items,
        };
    });

    const projectNameById = new Map(projectCostDetails.map(item => [item.id, item.name]));
    // Buang akhiran nama acara pada keterangan biaya agar sel tidak melebar/terpotong
    const cleanExpenseLabel = (label: string, projectId: string) => {
        const projectName = projectNameById.get(projectId);
        if (!projectName) return label;
        const suffix = `(${projectName})`;
        const trimmed = label.trim();
        if (!trimmed.endsWith(suffix)) return label;
        return trimmed.slice(0, -suffix.length).replace(/[\s\-–—]+$/, '').trim() || label;
    };

    const grouped = new Map<string, LedgerExpenseGroup>();
    transactionTotals.expenses.forEach(item => {
        const entry = grouped.get(item.projectId) || {
            id: item.projectId,
            name: projectNameById.get(item.projectId) || 'Acara',
            total: 0,
            items: [],
        };
        entry.items.push({ label: cleanExpenseLabel(item.label, item.projectId), amount: item.amount });
        entry.total += item.amount;
        grouped.set(item.projectId, entry);
    });

    const eventDates = clientProjects
        .map(project => project.date)
        .filter((date): date is string => Boolean(date))
        .sort((left, right) => left.localeCompare(right));

    return {
        isDirect,
        totalVal,
        eventDates,
        projectCostDetails,
        expenseByProject: Array.from(grouped.values()),
        expenseTotal: transactionTotals.expense,
        netProfit: totalVal - transactionTotals.expense,
        payStatus: clientProjects[0]?.paymentStatus || '-',
    };
};
