import { Client, Project, Transaction, TransactionType } from '../../../types';

/**
 * Deduplikasi array berdasarkan `id`.
 * Jika ada entri duplikat, entri terakhir dengan data paling baru dipertahankan.
 */
export function dedupeById<T extends { id: string }>(items: readonly T[]): T[] {
    const map = new Map<string, T>();
    for (const item of items) {
        if (!item || !item.id) continue;
        map.set(item.id, item);
    }
    return Array.from(map.values());
}

/**
 * Urutkan proyek berdasarkan tanggal acara terbaru lalu `id` untuk urutan stabil.
 */
function compareProjectsByDateDesc(a: Project, b: Project): number {
    const timeA = a.date ? new Date(a.date).getTime() : Number.NEGATIVE_INFINITY;
    const timeB = b.date ? new Date(b.date).getTime() : Number.NEGATIVE_INFINITY;
    const safeA = Number.isNaN(timeA) ? Number.NEGATIVE_INFINITY : timeA;
    const safeB = Number.isNaN(timeB) ? Number.NEGATIVE_INFINITY : timeB;
    if (safeB !== safeA) return safeB - safeA;
    return a.id.localeCompare(b.id);
}

/**
 * Urutkan transaksi berdasarkan tanggal terbaru lalu `id` untuk urutan stabil.
 */
function compareTransactionsByDateDesc(a: Transaction, b: Transaction): number {
    const timeA = a.date ? new Date(a.date).getTime() : Number.NEGATIVE_INFINITY;
    const timeB = b.date ? new Date(b.date).getTime() : Number.NEGATIVE_INFINITY;
    const safeA = Number.isNaN(timeA) ? Number.NEGATIVE_INFINITY : timeA;
    const safeB = Number.isNaN(timeB) ? Number.NEGATIVE_INFINITY : timeB;
    if (safeB !== safeA) return safeB - safeA;
    return a.id.localeCompare(b.id);
}

/**
 * Ambil proyek yang STRICTLY milik satu pengantin berdasarkan `clientId`
 * (bukan pencocokan nama longgar yang rawan menarik data klien lain).
 * Hasil dideduplikasi berdasarkan `project.id` dan diurutkan terbaru lebih dulu.
 */
export function getClientScopedProjects(
    client: Pick<Client, 'id'> | null,
    projects: readonly Project[],
): Project[] {
    if (!client?.id) return [];
    const targetClientId = client.id;
    const uniqueProjects = dedupeById(
        projects.filter(project => project.clientId === targetClientId),
    );
    return uniqueProjects.sort(compareProjectsByDateDesc);
}

/**
 * Ambil transaksi yang STRICTLY tertaut ke daftar `projectIds` milik satu pengantin.
 * Menggabungkan data cache dan data database tanpa duplikasi ID transaksi.
 */
export function getClientScopedTransactions(
    clientProjectIds: readonly string[],
    persistedTransactions: readonly Transaction[],
    cachedTransactions: readonly Transaction[],
): Transaction[] {
    const projectIdSet = new Set(clientProjectIds.filter(Boolean));
    if (projectIdSet.size === 0) return [];

    const byId = new Map<string, Transaction>();
    for (const tx of persistedTransactions) {
        if (tx?.id && tx.projectId && projectIdSet.has(tx.projectId)) {
            byId.set(tx.id, tx);
        }
    }
    for (const tx of cachedTransactions) {
        if (tx?.id && tx.projectId && projectIdSet.has(tx.projectId)) {
            byId.set(tx.id, tx);
        }
    }

    return Array.from(byId.values()).sort(compareTransactionsByDateDesc);
}

/**
 * Hitung total pembayaran masuk per `projectId` dari daftar transaksi yang sudah dideduplikasi.
 */
export function computePaidByProject(
    transactions: readonly Transaction[],
): Map<string, number> {
    const totals = new Map<string, number>();
    for (const tx of dedupeById(transactions)) {
        if (tx.type === TransactionType.INCOME && tx.projectId) {
            const amount = Number(tx.amount) || 0;
            totals.set(tx.projectId, (totals.get(tx.projectId) || 0) + amount);
        }
    }
    return totals;
}

/**
 * Dapatkan total pembayaran yang konsisten untuk sebuah proyek.
 * Jika ada transaksi pemasukan di ledger, gunakan jumlah ledger agar konsisten antar tab.
 * Jika belum ada entri transaksi rinci (mis. data saldo awal lama), fallback ke `project.amountPaid`.
 */
export function resolveProjectPaidAmount(
    project: Pick<Project, 'id' | 'amountPaid'>,
    paidByProject: ReadonlyMap<string, number>,
): number {
    if (paidByProject.has(project.id)) {
        return paidByProject.get(project.id) ?? 0;
    }
    return Number(project.amountPaid) || 0;
}

/**
 * Hasilkan key React yang unik untuk baris `additionalPackages`,
 * aman bahkan ketika paket yang sama ditambahkan lebih dari sekali.
 */
export function getAdditionalPackageRowKey(
    pkg: { id?: string; name?: string },
    index: number,
): string {
    const base = pkg.id?.trim() || pkg.name?.trim() || 'addpkg';
    return `${base}-${index}`;
}
