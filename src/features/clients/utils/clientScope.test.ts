import { describe, expect, it } from 'vitest';
import {
    Client,
    ClientStatus,
    ClientType,
    PaymentStatus,
    Project,
    Transaction,
    TransactionType,
} from '../../../types';
import { buildClientLedger } from './clientLedger';
import {
    computePaidByProject,
    dedupeById,
    getAdditionalPackageRowKey,
    getClientScopedProjects,
    getClientScopedTransactions,
    resolveProjectPaidAmount,
} from './clientScope';

function makeClient(overrides: Partial<Client> = {}): Client {
    return {
        id: 'client-1',
        name: 'Rina & Budi',
        email: 'rina@example.com',
        phone: '08123456789',
        since: '2026-01-01',
        status: ClientStatus.ACTIVE,
        clientType: ClientType.DIRECT,
        lastContact: '2026-01-01',
        portalAccessId: 'portal-1',
        ...overrides,
    };
}

function makeProject(overrides: Partial<Project> = {}): Project {
    return {
        id: 'proj-1',
        projectName: 'Wedding Rina & Budi',
        clientName: 'Rina & Budi',
        clientId: 'client-1',
        projectType: 'Wedding',
        packageName: 'Gold',
        packageId: 'pkg-gold',
        addOns: [],
        additionalPackages: [],
        date: '2026-08-15',
        location: 'Serang',
        progress: 20,
        status: 'Dikonfirmasi',
        totalCost: 10_000_000,
        amountPaid: 2_000_000,
        paymentStatus: PaymentStatus.DP_TERBAYAR,
        ...overrides,
    };
}

function makeTransaction(overrides: Partial<Transaction> = {}): Transaction {
    return {
        id: 'tx-1',
        date: '2026-02-01',
        description: 'DP Acara',
        amount: 2_000_000,
        type: TransactionType.INCOME,
        projectId: 'proj-1',
        category: 'DP Acara Pernikahan',
        method: 'Transfer Bank',
        ...overrides,
    };
}

describe('clientScope', () => {
    it('dedupeById removes duplicate IDs keeping the latest entry and skips empty IDs', () => {
        const result = dedupeById([
            { id: 'a', value: 1 },
            { id: '', value: 99 },
            { id: 'b', value: 2 },
            { id: 'a', value: 3 },
        ]);
        expect(result).toEqual([
            { id: 'a', value: 3 },
            { id: 'b', value: 2 },
        ]);
    });

    it('getClientScopedProjects matches strictly by clientId, excludes same-name foreign projects, and deduplicates', () => {
        const targetClient = makeClient({ id: 'client-1', name: 'Rina & Budi' });
        const projects: Project[] = [
            makeProject({ id: 'p-old', clientId: 'client-1', date: '2026-05-01', totalCost: 5_000_000 }),
            makeProject({ id: 'p-new', clientId: 'client-1', date: '2026-09-10', totalCost: 8_000_000 }),
            // Duplicate of p-new with updated totalCost
            makeProject({ id: 'p-new', clientId: 'client-1', date: '2026-09-10', totalCost: 9_000_000 }),
            // Different clientId that happens to share the exact same clientName!
            makeProject({ id: 'p-foreign', clientId: 'client-2', clientName: 'Rina & Budi', date: '2026-10-01' }),
        ];

        const scoped = getClientScopedProjects(targetClient, projects);
        expect(scoped.map(p => p.id)).toEqual(['p-new', 'p-old']);
        expect(scoped[0].totalCost).toBe(9_000_000);
    });

    it('getClientScopedProjects returns empty array when client is null', () => {
        expect(getClientScopedProjects(null, [makeProject()])).toEqual([]);
    });

    it('getClientScopedTransactions merges persisted and cached lists without duplicates and excludes other projects', () => {
        const persisted = [
            makeTransaction({ id: 'tx-1', projectId: 'proj-1', amount: 2_000_000, date: '2026-02-01' }),
            makeTransaction({ id: 'tx-other', projectId: 'proj-foreign', amount: 5_000_000, date: '2026-03-01' }),
        ];
        const cached = [
            makeTransaction({ id: 'tx-1', projectId: 'proj-1', amount: 2_500_000, date: '2026-02-01' }),
            makeTransaction({ id: 'tx-2', projectId: 'proj-1', amount: 3_000_000, date: '2026-04-01' }),
            makeTransaction({ id: 'tx-unlinked', projectId: undefined, amount: 1_000_000, date: '2026-04-02' }),
        ];

        const scoped = getClientScopedTransactions(['proj-1', 'proj-1'], persisted, cached);
        expect(scoped.map(t => t.id)).toEqual(['tx-2', 'tx-1']);
        expect(scoped[1].amount).toBe(2_500_000);
    });

    it('computePaidByProject and resolveProjectPaidAmount stay consistent without double-counting', () => {
        const txs = [
            makeTransaction({ id: 'tx-1', projectId: 'proj-1', amount: 2_000_000, type: TransactionType.INCOME }),
            makeTransaction({ id: 'tx-1', projectId: 'proj-1', amount: 2_000_000, type: TransactionType.INCOME }),
            makeTransaction({ id: 'tx-2', projectId: 'proj-1', amount: 3_000_000, type: TransactionType.INCOME }),
            makeTransaction({ id: 'tx-exp', projectId: 'proj-1', amount: 500_000, type: TransactionType.EXPENSE }),
        ];
        const paidMap = computePaidByProject(txs);
        expect(paidMap.get('proj-1')).toBe(5_000_000);

        // Project with ledger entries uses ledger total
        expect(resolveProjectPaidAmount({ id: 'proj-1', amountPaid: 2_000_000 }, paidMap)).toBe(5_000_000);
        // Project without ledger entries falls back to project.amountPaid
        expect(resolveProjectPaidAmount({ id: 'proj-no-tx', amountPaid: 1_500_000 }, paidMap)).toBe(1_500_000);
    });

    it('getAdditionalPackageRowKey produces distinct keys even for repeated package IDs', () => {
        const pkg = { id: 'pkg-addon-1', name: 'Drone' };
        expect(getAdditionalPackageRowKey(pkg, 0)).not.toBe(getAdditionalPackageRowKey(pkg, 1));
    });

    it('buildClientLedger does not double-count duplicate project entries or same-name foreign projects', () => {
        const client = makeClient({ id: 'client-1', name: 'Rina & Budi' });
        const projects: Project[] = [
            makeProject({ id: 'p-1', clientId: 'client-1', totalCost: 10_000_000 }),
            makeProject({ id: 'p-1', clientId: 'client-1', totalCost: 10_000_000 }),
            makeProject({ id: 'p-foreign', clientId: 'client-other', clientName: 'Rina & Budi', totalCost: 7_000_000 }),
        ];
        const ledger = buildClientLedger(client, projects, [], {
            income: 2_000_000,
            expense: 1_000_000,
            expenses: [{ projectId: 'p-1', label: 'Transport', amount: 1_000_000 }],
        });
        expect(ledger.projectCostDetails).toHaveLength(1);
        expect(ledger.totalVal).toBe(10_000_000);
        expect(ledger.netProfit).toBe(9_000_000);
    });
});
