import { useState, useEffect, useRef } from 'react';
import {
    Transaction,
    TransactionType,
    Card,
    CardType,
    FinancialPocket,
    PocketType,
    Project,
} from '../../../types';
import { formatCurrency } from '../../../utils/currency';
import { listTransactions } from '../../../services/transactions';
import { emptyTransaction, emptyPocket, emptyCard } from '../utils/financeHelpers';
import {
    findExpiredBudgetPocket,
    submitCardForm,
    submitPocketForm,
    submitTopupCashForm,
    submitTransactionForm,
    submitTransferForm,
} from '../utils/financeModalSubmitters';
import { appAlert, confirmDialog } from '../../../shared/ui/ConfirmDialog';

interface UseFinanceOperationsParams {
    transactions: Transaction[];
    setTransactions: React.Dispatch<React.SetStateAction<Transaction[]>>;
    pockets: FinancialPocket[];
    setPockets: React.Dispatch<React.SetStateAction<FinancialPocket[]>>;
    cards: Card[];
    setCards: React.Dispatch<React.SetStateAction<Card[]>>;
    projects: Project[];
    setProjects: React.Dispatch<React.SetStateAction<Project[]>>;
    handleAddTransaction: (tx: Omit<Transaction, 'id' | 'vendorSignature'>) => Promise<Transaction>;
    handleUpdateTransaction: (
        id: string,
        patch: Partial<Transaction> & { projectId?: string | null; pocketId?: string | null; cardId?: string | null },
        before: Transaction
    ) => Promise<Transaction>;
    showNotification: (msg: string) => void;
    monthlyBudgetPocket: FinancialPocket | undefined;
    setFilters: React.Dispatch<React.SetStateAction<{ searchTerm: string; dateFrom: string; dateTo: string }>>;
    setTransactionProjectMonthFilter: (month: string) => void;
}

export type FinanceModalType = null | 'transaction' | 'pocket' | 'card' | 'transfer' | 'topup-cash';

export function useFinanceOperations({
    transactions,
    setTransactions,
    pockets,
    setPockets,
    cards,
    setCards,
    projects,
    setProjects,
    handleAddTransaction,
    handleUpdateTransaction,
    showNotification,
    monthlyBudgetPocket,
    setFilters,
    setTransactionProjectMonthFilter,
}: UseFinanceOperationsParams) {
    const [modalState, setModalState] = useState<{
        type: FinanceModalType;
        mode: 'add' | 'edit';
        data?: any;
    }>({ type: null, mode: 'add' });
    // useRef agar guard bersifat synchronous — tidak bergantung pada React re-render cycle.
    const isSubmittingRef = useRef(false);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [form, setForm] = useState<any>({});

    const [offset, setOffset] = useState(100);
    const [hasMore, setHasMore] = useState(true);
    const [isLoadingMore, setIsLoadingMore] = useState(false);

    const loadMoreTransactions = async () => {
        if (isLoadingMore || !hasMore) return;
        setIsLoadingMore(true);
        try {
            const nextTxs = await listTransactions({ limit: 100, offset });
            if (nextTxs.length < 100) {
                setHasMore(false);
            }
            if (nextTxs.length > 0) {
                setTransactions(prev => {
                    const existingIds = new Set(prev.map(t => t.id));
                    const uniqueNew = nextTxs.filter(t => !existingIds.has(t.id));
                    return [...prev, ...uniqueNew].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
                });
                setOffset(prev => prev + 100);
            } else {
                setHasMore(false);
            }
        } catch (e) {
            console.error('[Finance] Failed to load more transactions:', e);
        } finally {
            setIsLoadingMore(false);
        }
    };

    const handleCloseBudget = (budgetPocket: FinancialPocket, isAutomatic: boolean = false) => {
        if (!budgetPocket) return;

        const now = new Date();
        const closedPocketName = budgetPocket.name;
        const currentMonthName = `Anggaran Operasional ${now.toLocaleString('id-ID', { month: 'long', year: 'numeric' })}`;

        if (budgetPocket.amount > 0) {
            const newSavedPocket: FinancialPocket = {
                id: `POC-SISA-${now.getTime()}`,
                name: `Sisa ${closedPocketName}`,
                description: 'Hasil penutupan anggaran bulanan.',
                icon: 'piggy-bank',
                type: PocketType.SAVING,
                amount: budgetPocket.amount,
                sourceCardId: budgetPocket.sourceCardId,
            };

            const closingTx: Transaction = {
                id: `TRN-CLOSE-${now.getTime()}`,
                date: now.toISOString().split('T')[0],
                description: `Penutupan anggaran: ${closedPocketName}`,
                amount: budgetPocket.amount,
                type: TransactionType.EXPENSE,
                category: 'Penutupan Anggaran',
                method: 'Sistem',
                pocketId: budgetPocket.id,
            };

            setPockets(prev => [...prev, newSavedPocket].map(p =>
                p.id === budgetPocket.id ? { ...p, amount: 0, name: currentMonthName } : p
            ));
            setTransactions(prev => [closingTx, ...prev].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()));

            showNotification(`Anggaran "${closedPocketName}" ditutup. Sisa ${formatCurrency(budgetPocket.amount)} disimpan.`);
        } else {
            setPockets(prev => prev.map(p =>
                p.id === budgetPocket.id ? { ...p, name: currentMonthName } : p
            ));
            if (isAutomatic) {
                showNotification(`Anggaran bulanan telah diperbarui untuk ${now.toLocaleString('id-ID', { month: 'long', year: 'numeric' })}.`);
            }
        }
    };

    useEffect(() => {
        const expiredPocket = findExpiredBudgetPocket(pockets);
        if (expiredPocket) {
            handleCloseBudget(expiredPocket, true);
        }
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const handleOpenModal = (type: FinanceModalType, mode: 'add' | 'edit', data?: any) => {
        if (!type) return;
        setModalState({ type, mode, data });
        if (mode === 'add') {
            const defaultCard = cards.find(c => c.cardType !== CardType.TUNAI);
            if (type === 'transaction') {
                setForm({
                    ...emptyTransaction,
                    cardId: defaultCard?.id || '',
                    sourceId: defaultCard?.id ? `card-${defaultCard.id}` : '',
                    projectId: '',
                });
            }
            if (type === 'pocket') setForm(emptyPocket);
            if (type === 'card') setForm({ ...emptyCard, initialBalance: '' });
            if (type === 'transfer') {
                setForm({
                    amount: '',
                    fromCardId: defaultCard?.id || cards[0]?.id || '',
                    toPocketId: data?.id,
                    type: data?.transferType || 'deposit',
                });
            }
            if (type === 'topup-cash') {
                setForm({ amount: '', fromCardId: defaultCard?.id || '' });
            }
            return;
        }

        if (type === 'transaction') {
            const selectedProject = projects.find(project => project.id === data.projectId);
            const projectMonth = selectedProject?.date?.slice(0, 7);
            if (projectMonth) setTransactionProjectMonthFilter(projectMonth);

            setForm({
                ...data,
                date: typeof data.date === 'string' ? data.date.slice(0, 10) : '',
                projectId: data.projectId || '',
                sourceId: data.pocketId
                    ? `pocket-${data.pocketId}`
                    : data.cardId
                        ? `card-${data.cardId}`
                        : '',
                adjustmentAmount: '',
                adjustmentReason: '',
            });
        } else {
            setForm({ ...data, adjustmentAmount: '', adjustmentReason: '' });
        }
    };

    const handleCloseModal = () => {
        setModalState({ type: null, mode: 'add' });
        setForm({});
    };

    const handleSubmitInner = async (e: React.FormEvent) => {
        e.preventDefault();
        const { type, mode, data } = modalState;
        const ctx = {
            mode,
            data,
            form,
            transactions,
            setTransactions,
            pockets,
            setPockets,
            cards,
            setCards,
            projects,
            setProjects,
            handleAddTransaction,
            handleUpdateTransaction,
            showNotification,
        };

        let shouldClose = true;
        if (type === 'transaction') shouldClose = await submitTransactionForm(ctx);
        else if (type === 'pocket') shouldClose = await submitPocketForm(ctx);
        else if (type === 'card') shouldClose = await submitCardForm(ctx);
        else if (type === 'transfer') shouldClose = await submitTransferForm(ctx);
        else if (type === 'topup-cash') shouldClose = await submitTopupCashForm(ctx);

        if (shouldClose) handleCloseModal();
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (isSubmittingRef.current) return;
        isSubmittingRef.current = true;
        setIsSubmitting(true);
        try {
            await handleSubmitInner(e);
        } finally {
            isSubmittingRef.current = false;
            setIsSubmitting(false);
        }
    };

    const handleFormChange = (e: React.ChangeEvent<any>) => setForm((prev: any) => ({ ...prev, [e.target.name]: e.target.value }));

    const handleFilterChange = (e: React.ChangeEvent<any>) => setFilters(prev => ({ ...prev, [e.target.name]: e.target.value }));

    const handleTutupAnggaran = async () => {
        if (!monthlyBudgetPocket) return;
        if (monthlyBudgetPocket.amount <= 0) {
            appAlert('Tidak ada sisa anggaran untuk disimpan.');
            return;
        }
        if (await confirmDialog(`Anda akan menyimpan sisa anggaran sebesar ${formatCurrency(monthlyBudgetPocket.amount)} ke kantong baru. Lanjutkan?`)) {
            handleCloseBudget(monthlyBudgetPocket, false);
        }
    };

    return {
        modalState,
        setModalState,
        isSubmitting,
        form,
        setForm,
        offset,
        hasMore,
        isLoadingMore,
        loadMoreTransactions,
        handleOpenModal,
        handleCloseModal,
        handleSubmit,
        handleFormChange,
        handleFilterChange,
        handleTutupAnggaran,
        handleCloseBudget,
    };
}
