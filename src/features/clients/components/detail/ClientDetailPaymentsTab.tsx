import React from 'react';
import { Plus } from 'lucide-react';
import { TrendingDownIcon } from '../../../../constants';
import { ExpenseTemplate } from '../../../../hooks/useExpenseTemplates';
import { ExtraChargeTemplate } from '../../../../hooks/useExtraChargeTemplates';
import { Card, FinancialPocket, Package, Profile, Project, Transaction, TransactionType } from '../../../../types';
import {
    ActiveTransactionFormMode,
    ProjectChargeDraft,
    ProjectExpenseDraft,
    ProjectPaymentDraft,
} from '../../hooks/useClientDetailModal';
import { ClientDetailLedgerTable, ProjectLedgerGroup, ProjectLedgerRow } from './ClientDetailLedgerTable';
import { ClientDetailTransactionForms } from './ClientDetailTransactionForms';
import { resolveProjectPaidAmount } from '../../utils/clientScope';

interface ClientDetailPaymentsTabProps {
    clientProjects: Project[];
    clientTransactions: Transaction[];
    clientPaidByProject: Map<string, number>;
    profile: Profile;
    cards: Card[];
    pockets: FinancialPocket[];
    packagesByRegion: [string, Package[]][];
    templates: ExtraChargeTemplate[];
    templateCategories: [string, ExtraChargeTemplate[]][];
    expenseTemplateCategories: [string, ExpenseTemplate[]][];
    transactionFormOpen: Record<string, ActiveTransactionFormMode>;
    setTransactionFormOpen: React.Dispatch<React.SetStateAction<Record<string, ActiveTransactionFormMode>>>;
    newPayments: Record<string, ProjectPaymentDraft>;
    savingPaymentProjectId: string | null;
    onPaymentChange: (projectId: string, field: 'amount' | 'destinationCardId', value: string) => void;
    onPaymentProofChange: (projectId: string, file: File | null) => void;
    onSubmitPayment: (projectId: string) => void;
    newExpense: Record<string, ProjectExpenseDraft>;
    setNewExpense: React.Dispatch<React.SetStateAction<Record<string, ProjectExpenseDraft>>>;
    savingExpenseProjectId: string | null;
    onExpenseChange: (projectId: string, field: 'date' | 'description' | 'amount' | 'category' | 'sourceId', value: string) => void;
    onApplyExpenseTemplate: (projectId: string, templateId: string) => void;
    onSubmitExpense: (projectId: string) => void;
    selectedAddPkg: Record<string, string>;
    setSelectedAddPkg: React.Dispatch<React.SetStateAction<Record<string, string>>>;
    onAddAdditionalPackage: (projectId: string, packageId: string) => void;
    newCharge: Record<string, ProjectChargeDraft>;
    onChargeChange: (projectId: string, field: 'name' | 'amount', value: string) => void;
    onApplyTemplate: (projectId: string, template: { name: string; defaultAmount: number }) => void;
    onSetZeroAmount: (projectId: string) => void;
    onSubmitCharge: (projectId: string) => void;
    onOpenManageTemplates: () => void;
    onOpenManageExpenseTemplates: () => void;
    onViewReceipt: (transaction: Transaction) => void;
}

export const ClientDetailPaymentsTab: React.FC<ClientDetailPaymentsTabProps> = ({
    clientProjects,
    clientTransactions,
    clientPaidByProject,
    profile,
    cards,
    pockets,
    packagesByRegion,
    templates,
    templateCategories,
    expenseTemplateCategories,
    transactionFormOpen,
    setTransactionFormOpen,
    newPayments,
    savingPaymentProjectId,
    onPaymentChange,
    onPaymentProofChange,
    onSubmitPayment,
    newExpense,
    setNewExpense,
    savingExpenseProjectId,
    onExpenseChange,
    onApplyExpenseTemplate,
    onSubmitExpense,
    selectedAddPkg,
    setSelectedAddPkg,
    onAddAdditionalPackage,
    newCharge,
    onChargeChange,
    onApplyTemplate,
    onSetZeroAmount,
    onSubmitCharge,
    onOpenManageTemplates,
    onOpenManageExpenseTemplates,
    onViewReceipt,
}) => {
    const projectSummaries = React.useMemo(() => {
        const transactionsByProject = new Map<string, Transaction[]>();
        for (const transaction of clientTransactions) {
            if (!transaction.projectId) continue;
            const bucket = transactionsByProject.get(transaction.projectId);
            if (bucket) {
                bucket.push(transaction);
            } else {
                transactionsByProject.set(transaction.projectId, [transaction]);
            }
        }

        return clientProjects.map(project => {
            const transactionsForProject = transactionsByProject.get(project.id) ?? [];
            const clientPaymentTransactions = transactionsForProject.filter(t => t.type === TransactionType.INCOME);
            const eventExpenseTransactions = transactionsForProject.filter(t => t.type === TransactionType.EXPENSE);
            const totalClientIncome = clientPaymentTransactions.reduce((sum, transaction) => sum + transaction.amount, 0);
            const totalEventExpenses = eventExpenseTransactions.reduce((sum, transaction) => sum + transaction.amount, 0);
            const netProfit = (Number(project.totalCost) || 0) - totalEventExpenses;

            const projectLedgerRows: ProjectLedgerRow[] = [
                ...clientPaymentTransactions.map(transaction => ({
                    id: `income-${transaction.id}`,
                    date: transaction.date,
                    direction: 'Masuk' as const,
                    title: transaction.description || 'Pembayaran klien',
                    category: transaction.category || 'Pembayaran Klien',
                    amount: transaction.amount,
                    receiptTransaction: transaction,
                    settled: true,
                })),
                ...eventExpenseTransactions.map(transaction => ({
                    id: `expense-${transaction.id}`,
                    date: transaction.date,
                    direction: 'Keluar' as const,
                    title: transaction.description || 'Biaya acara',
                    category: transaction.category || 'Biaya Acara',
                    amount: transaction.amount,
                    receiptTransaction: transaction,
                    settled: true,
                })),
            ];

            const sortLedgerRows = (rows: ProjectLedgerRow[]) =>
                [...rows].sort((left, right) => {
                    const categoryCompare = (left.category || '').localeCompare(right.category || '');
                    if (categoryCompare !== 0) return categoryCompare;
                    return new Date(left.date).getTime() - new Date(right.date).getTime();
                });

            const ledgerGroups: ProjectLedgerGroup[] = [];
            [
                ...sortLedgerRows(projectLedgerRows.filter(row => row.direction === 'Masuk')),
                ...sortLedgerRows(projectLedgerRows.filter(row => row.direction === 'Keluar')),
            ].forEach(row => {
                const key = `${row.direction}::${row.category}`;
                const lastGroup = ledgerGroups[ledgerGroups.length - 1];
                if (lastGroup && lastGroup.key === key) {
                    lastGroup.rows.push(row);
                } else {
                    ledgerGroups.push({ key, direction: row.direction, category: row.category, rows: [row] });
                }
            });

            const resolvedPaid = resolveProjectPaidAmount(project, clientPaidByProject);
            const remainingBalance = project.totalCost - resolvedPaid;
            const eventDateLabel = project.date
                ? new Date(project.date).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })
                : '';
            const projectNameWithoutPrefix = (project.projectName || '').replace(/^Acara Pernikahan\s+/i, '').trim();
            const displayProjectName = eventDateLabel && projectNameWithoutPrefix.endsWith(eventDateLabel)
                ? projectNameWithoutPrefix.slice(0, -eventDateLabel.length).replace(/[\s,–—-]+$/, '').trim()
                : projectNameWithoutPrefix;

            return {
                project,
                projectLedgerRows,
                ledgerGroups,
                totalClientIncome,
                totalEventExpenses,
                netProfit,
                remainingBalance,
                eventDateLabel,
                displayProjectName,
            };
        });
    }, [clientProjects, clientTransactions, clientPaidByProject]);

    return (
    <div className="space-y-5 animate-fade-in">
        {clientProjects.length === 0 && (
            <div className="flex flex-col items-center justify-center py-12 text-center">
                <p className="text-sm font-semibold text-brand-text-light">Belum ada acara pernikahan</p>
                <p className="text-xs text-brand-text-secondary mt-1">Tambahkan acara pernikahan untuk pengantin ini.</p>
            </div>
        )}

        {projectSummaries.map((summary, projectIndex) => {
            const {
                project: p,
                projectLedgerRows,
                ledgerGroups,
                totalClientIncome,
                totalEventExpenses,
                netProfit,
                remainingBalance,
                eventDateLabel,
                displayProjectName,
            } = summary;

            return (
                <div key={p.id} className="relative">
                    {projectIndex < clientProjects.length - 1 && (
                        <div className="absolute left-5 top-full w-px h-8 bg-gradient-to-b from-brand-border to-transparent" />
                    )}

                    <div className="mb-3 flex min-w-0 flex-col gap-2 sm:flex-row sm:items-start sm:justify-between sm:gap-3">
                        <div className="flex min-w-0 items-start gap-3">
                            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-indigo-500 flex items-center justify-center flex-shrink-0 shadow-sm shadow-blue-200 mt-0.5">
                                <span className="text-white font-black text-xs">#{projectIndex + 1}</span>
                            </div>
                            <div className="min-w-0">
                                <h4 className="max-w-full truncate text-sm font-bold text-brand-text-light leading-tight" title={displayProjectName || p.projectName}>
                                    {displayProjectName || p.projectName}
                                </h4>
                                <p className="text-[10px] text-brand-text-secondary mt-0.5">
                                    PRJ-{p.id.slice(-6).toUpperCase()} &nbsp;•&nbsp;
                                    {eventDateLabel || 'Belum ditentukan'}
                                </p>
                            </div>
                        </div>
                        <div className="flex w-full min-w-0 flex-col gap-2 sm:w-auto sm:flex-shrink-0 sm:items-end">
                            <div className="flex w-full min-w-0 flex-wrap gap-1 sm:w-auto sm:flex-nowrap sm:justify-end">
                                {remainingBalance > 0 ? (
                                    <button
                                        type="button"
                                        onClick={() => setTransactionFormOpen(prev => ({
                                            ...prev,
                                            [p.id]: prev[p.id] === 'payment' ? null : 'payment',
                                        }))}
                                        className="inline-flex min-h-9 min-w-0 flex-1 items-center justify-center gap-1 rounded-lg bg-emerald-700 px-1 py-1 text-center text-[9px] font-bold leading-tight text-white transition-colors hover:bg-emerald-800 sm:flex-none sm:px-2.5 sm:text-[11px]"
                                        aria-expanded={transactionFormOpen[p.id] === 'payment'}
                                        aria-label="Catat pembayaran klien"
                                        title="Catat pembayaran klien"
                                    >
                                        <Plus className="h-3 w-3 shrink-0 sm:h-3.5 sm:w-3.5" />
                                        <span className="sm:hidden">{transactionFormOpen[p.id] === 'payment' ? 'Tutup' : 'Bayar'}</span>
                                        <span className="hidden sm:inline">{transactionFormOpen[p.id] === 'payment' ? 'Tutup' : 'Pembayaran'}</span>
                                    </button>
                                ) : (
                                    <span className="inline-flex min-h-9 min-w-0 w-full basis-full items-center justify-center rounded-lg bg-emerald-50 px-2 py-1.5 text-center text-[10px] font-bold leading-tight text-emerald-700 sm:w-auto sm:basis-auto sm:px-2.5">
                                        Pembayaran lunas
                                    </span>
                                )}
                                <button
                                    type="button"
                                    onClick={() => setTransactionFormOpen(prev => ({
                                        ...prev,
                                        [p.id]: prev[p.id] === 'charges' ? null : 'charges',
                                    }))}
                                    className="inline-flex min-h-9 min-w-0 flex-1 whitespace-nowrap items-center justify-center gap-1 rounded-lg border border-blue-700 bg-blue-600 px-1 py-1 text-center text-[9px] font-bold leading-tight text-white transition-colors hover:bg-blue-700 sm:flex-none sm:px-2.5 sm:text-[11px]"
                                    aria-expanded={transactionFormOpen[p.id] === 'charges'}
                                    aria-label="Tambah biaya atau paket ke tagihan"
                                    title="Tambah biaya atau paket ke tagihan klien"
                                >
                                    <Plus className="h-3 w-3 shrink-0 sm:h-3.5 sm:w-3.5" />
                                    <span className="sm:hidden">{transactionFormOpen[p.id] === 'charges' ? 'Tutup' : 'Tagihan'}</span>
                                    <span className="hidden sm:inline">{transactionFormOpen[p.id] === 'charges' ? 'Tutup' : 'Tambah tagihan'}</span>
                                </button>
                                <button
                                    type="button"
                                    onClick={() => {
                                        const shouldOpen = transactionFormOpen[p.id] !== 'expense';
                                        setTransactionFormOpen(prev => ({ ...prev, [p.id]: shouldOpen ? 'expense' : null }));
                                        if (shouldOpen) {
                                            setNewExpense(prev => prev[p.id] ? prev : ({
                                                ...prev,
                                                [p.id]: {
                                                    date: new Date().toISOString().slice(0, 10),
                                                    description: '',
                                                    amount: '',
                                                    category: profile.expenseCategories[0] || 'Biaya Acara',
                                                    sourceId: '',
                                                },
                                            }));
                                        }
                                    }}
                                    className="inline-flex min-h-9 min-w-0 flex-1 whitespace-nowrap items-center justify-center gap-1 rounded-lg border border-red-700 bg-red-600 px-1 py-1 text-center text-[9px] font-bold leading-tight text-white transition-colors hover:bg-red-700 sm:flex-none sm:px-2.5 sm:text-[11px]"
                                    aria-expanded={transactionFormOpen[p.id] === 'expense'}
                                    aria-label="Catat pengeluaran acara"
                                    title="Catat pengeluaran acara"
                                >
                                    <TrendingDownIcon className="h-3 w-3 shrink-0 sm:h-3.5 sm:w-3.5" />
                                    <span className="sm:hidden">{transactionFormOpen[p.id] === 'expense' ? 'Tutup' : 'Biaya'}</span>
                                    <span className="hidden sm:inline">{transactionFormOpen[p.id] === 'expense' ? 'Tutup' : 'Pengeluaran'}</span>
                                </button>
                            </div>
                        </div>
                    </div>

                    <ClientDetailTransactionForms
                        projectId={p.id}
                        mode={transactionFormOpen[p.id] ?? null}
                        remainingBalance={remainingBalance}
                        profile={profile}
                        cards={cards}
                        pockets={pockets}
                        packagesByRegion={packagesByRegion}
                        templates={templates}
                        templateCategories={templateCategories}
                        expenseTemplateCategories={expenseTemplateCategories}
                        newPayment={newPayments[p.id]}
                        savingPayment={savingPaymentProjectId === p.id}
                        onPaymentChange={onPaymentChange}
                        onPaymentProofChange={onPaymentProofChange}
                        onSubmitPayment={onSubmitPayment}
                        newExpense={newExpense[p.id]}
                        savingExpense={savingExpenseProjectId === p.id}
                        onExpenseChange={onExpenseChange}
                        onApplyExpenseTemplate={onApplyExpenseTemplate}
                        onSubmitExpense={onSubmitExpense}
                        onCloseForm={() => setTransactionFormOpen(prev => ({ ...prev, [p.id]: null }))}
                        selectedAddPkgId={selectedAddPkg[p.id] || ''}
                        onSelectAddPkg={val => setSelectedAddPkg(prev => ({ ...prev, [p.id]: val }))}
                        onAddAdditionalPackage={onAddAdditionalPackage}
                        newCharge={newCharge[p.id]}
                        onChargeChange={onChargeChange}
                        onApplyTemplate={onApplyTemplate}
                        onSetZeroAmount={onSetZeroAmount}
                        onSubmitCharge={onSubmitCharge}
                        onOpenManageTemplates={onOpenManageTemplates}
                        onOpenManageExpenseTemplates={onOpenManageExpenseTemplates}
                    />

                    <div className="mt-4 space-y-3">
                        <div className="mb-3">
                            <h4 className="text-sm font-bold text-[#2A3547]">Riwayat Pembayaran</h4>
                            <p className="text-[11px] text-[#5A6A85] mt-0.5">Rincian tagihan dan riwayat pembayaran untuk acara ini.</p>
                        </div>
                    </div>

                    <ClientDetailLedgerTable
                        projectLedgerRows={projectLedgerRows}
                        ledgerGroups={ledgerGroups}
                        totalClientIncome={totalClientIncome}
                        totalEventExpenses={totalEventExpenses}
                        netProfit={netProfit}
                        onViewReceipt={onViewReceipt}
                    />
                </div>
            );
        })}
    </div>
    );
};
