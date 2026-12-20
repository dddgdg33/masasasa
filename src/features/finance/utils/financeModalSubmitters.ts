import {
    Card,
    CardType,
    FinancialPocket,
    PaymentStatus,
    PocketType,
    Project,
    Transaction,
    TransactionType,
} from '../../../types';
import { formatCurrency } from '../../../utils/currency';
import { createPocket as createPocketRow, updatePocket as updatePocketRow } from '../../../services/pockets';
import { createCard as createCardRow, updateCard as updateCardRow } from '../../../services/cards';
import { createTransaction as createTransactionRow } from '../../../services/transactions';
import { appAlert } from '../../../shared/ui/ConfirmDialog';

export interface FinanceSubmitContext {
    mode: 'add' | 'edit';
    data?: any;
    form: any;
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
}

const MONTH_NAME_MAP: Record<string, number> = {
    Januari: 0,
    Februari: 1,
    Maret: 2,
    April: 3,
    Mei: 4,
    Juni: 5,
    Juli: 6,
    Agustus: 7,
    September: 8,
    Oktober: 9,
    November: 10,
    Desember: 11,
};

export function findExpiredBudgetPocket(pockets: FinancialPocket[], now = new Date()): FinancialPocket | null {
    const budgetPocket = pockets.find(p => p.type === PocketType.EXPENSE);
    if (!budgetPocket) return null;

    const nameParts = budgetPocket.name.replace('Anggaran Operasional ', '').split(' ');
    if (nameParts.length < 2) return null;

    const month = MONTH_NAME_MAP[nameParts[0]];
    const year = parseInt(nameParts[1], 10);
    if (Number.isNaN(year) || month === undefined) return null;

    const currentYear = now.getFullYear();
    const currentMonth = now.getMonth();
    if (year < currentYear || (year === currentYear && month < currentMonth)) {
        return budgetPocket;
    }
    return null;
}

export async function submitTransactionForm(ctx: FinanceSubmitContext): Promise<boolean> {
    const {
        mode,
        data,
        form,
        transactions,
        pockets,
        projects,
        setProjects,
        handleAddTransaction,
        handleUpdateTransaction,
    } = ctx;

    const newTx = { ...form, amount: Number(form.amount) };
    newTx.cardId = undefined;
    newTx.pocketId = undefined;
    if (newTx.sourceId?.startsWith('pocket-')) {
        newTx.pocketId = newTx.sourceId.slice('pocket-'.length);
    } else if (newTx.sourceId?.startsWith('card-')) {
        newTx.cardId = newTx.sourceId.slice('card-'.length);
    }

    if (mode === 'add') {
        const source = newTx.sourceId; // e.g., 'card-CARD001' or 'pocket-POC003'
        if (source.startsWith('pocket-')) {
            const pocketId = source.replace('pocket-', '');
            if (newTx.type === TransactionType.EXPENSE) {
                const pocket = pockets.find(p => p.id === pocketId);
                if (pocket && pocket.amount < newTx.amount) {
                    appAlert(`Saldo kantong "${pocket.name}" tidak mencukupi. Saldo: ${formatCurrency(pocket.amount)}`);
                    return false;
                }
            }
        }
        delete newTx.sourceId;

        await handleAddTransaction({
            date: newTx.date,
            description: newTx.description,
            amount: newTx.amount,
            type: newTx.type,
            projectId: newTx.projectId || undefined,
            category: newTx.category,
            method: newTx.method,
            pocketId: newTx.pocketId || undefined,
            cardId: newTx.cardId || undefined,
        } as Omit<Transaction, 'id' | 'vendorSignature'>);
    } else {
        const before = transactions.find(t => t.id === data.id) || (data as Transaction);
        if (before) {
            await handleUpdateTransaction(data.id, {
                date: newTx.date,
                description: newTx.description,
                amount: newTx.amount,
                type: newTx.type,
                projectId: newTx.projectId || null,
                category: newTx.category,
                method: newTx.method,
                pocketId: newTx.pocketId || null,
                cardId: newTx.cardId || null,
            }, before);
        }
    }

    // [SYNC] Update Project amountPaid and paymentStatus if linked
    if (newTx.projectId) {
        const proj = projects.find(p => p.id === newTx.projectId);
        if (proj) {
            try {
                // Sumber kebenaran = seluruh transaksi pemasukan acara ini di database.
                // Cache global hanya menyimpan 100 transaksi terbaru, sehingga
                // pembayaran lama (mis. DP) bisa terlewat dan membuat amount_paid salah.
                const { listTransactionsByProjectIds } = await import('../../../services/transactions');
                const { updateProject: updateProjectInDb } = await import('../../../services/projects');
                const projectTransactions = await listTransactionsByProjectIds([proj.id]);
                const totalPaid = projectTransactions
                    .filter(t => t.type === TransactionType.INCOME)
                    .reduce((acc, t) => acc + Number(t.amount), 0);

                const newPaymentStatus = totalPaid >= proj.totalCost
                    ? PaymentStatus.LUNAS
                    : (totalPaid > 0 ? PaymentStatus.DP_TERBAYAR : PaymentStatus.BELUM_BAYAR);

                await updateProjectInDb(proj.id, { amountPaid: totalPaid, paymentStatus: newPaymentStatus });
                setProjects(prev => prev.map(p => p.id === proj.id ? { ...p, amountPaid: totalPaid, paymentStatus: newPaymentStatus as any } : p));
            } catch (e) {
                console.warn('[Sync] Gagal memperbarui status acara:', e);
            }
        }
    }

    return true;
}

export async function submitPocketForm(ctx: FinanceSubmitContext): Promise<boolean> {
    const { mode, data, form, setPockets, showNotification } = ctx;

    if (mode === 'add') {
        try {
            const created = await createPocketRow({
                name: form.name,
                description: form.description || '',
                icon: form.icon,
                type: form.type,
                amount: 0,
                sourceCardId: form.sourceCardId || undefined,
                goalAmount: form.goalAmount || undefined,
                lockEndDate: form.lockEndDate || undefined,
            } as Omit<FinancialPocket, 'id' | 'members'>);
            setPockets(prev => [...prev, created]);
            showNotification('Kantong berhasil dibuat.');
            return true;
        } catch {
            appAlert('Gagal menyimpan kantong ke database. Coba lagi.');
            return false;
        }
    }

    try {
        const updated = await updatePocketRow(data.id, {
            name: form.name,
            description: form.description,
            icon: form.icon,
            type: form.type,
            amount: form.amount,
            sourceCardId: form.sourceCardId,
            goalAmount: form.goalAmount,
            lockEndDate: form.lockEndDate,
        } as Partial<FinancialPocket>);
        setPockets(prev => prev.map(p => p.id === data.id ? updated : p));
        showNotification('Kantong berhasil diperbarui.');
        return true;
    } catch {
        appAlert('Gagal memperbarui kantong di database. Coba lagi.');
        return false;
    }
}

function addOpeningBalanceTx(prev: Transaction[], tx: Transaction, cardId: string): Transaction[] {
    const alreadyExists = prev.some(
        t => t.cardId === cardId && t.category === 'Modal' && t.type === TransactionType.INCOME
    );
    if (alreadyExists) return prev;
    return [...prev, tx].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
}

export async function submitCardForm(ctx: FinanceSubmitContext): Promise<boolean> {
    const { mode, data, form, setCards, setTransactions, showNotification } = ctx;
    const initialBalance = Number(form.initialBalance || 0);

    if (mode === 'add') {
        try {
            const created = await createCardRow({
                card_holder_name: form.cardHolderName,
                bank_name: form.bankName,
                card_type: form.cardType,
                last_four_digits: form.lastFourDigits,
                expiry_date: form.expiryDate || null,
                balance: 0,
                color_gradient: form.colorGradient || null,
            });
            const uiCard: Card = {
                id: created.id,
                cardHolderName: created.card_holder_name,
                bankName: created.bank_name,
                cardType: created.card_type as CardType,
                lastFourDigits: created.last_four_digits,
                expiryDate: created.expiry_date || '',
                colorGradient: created.color_gradient || '',
                balance: Number(created.balance || 0),
            };
            setCards(prev => [...prev, uiCard]);

            if (initialBalance > 0) {
                const description = `Saldo Awal - ${uiCard.bankName} ${uiCard.cardType !== CardType.TUNAI ? uiCard.lastFourDigits : ''}`.trim();
                try {
                    const tx = await createTransactionRow({
                        date: new Date().toISOString().split('T')[0],
                        description,
                        amount: initialBalance,
                        type: TransactionType.INCOME,
                        projectId: undefined,
                        category: 'Modal',
                        method: 'Sistem',
                        cardId: uiCard.id,
                    } as Omit<Transaction, 'id' | 'vendorSignature'>);
                    // Idempotent state update — tidak akan dobel walau terpanggil 2x
                    setTransactions(prev => addOpeningBalanceTx(prev, tx, uiCard.id));
                    setCards(prev => prev.map(c =>
                        c.id === uiCard.id && c.balance === 0 ? { ...c, balance: initialBalance } : c
                    ));
                } catch (err) {
                    console.warn('[Supabase] Gagal membuat transaksi saldo awal kartu, fallback lokal.', err);
                    const initialTx: Transaction = {
                        id: `TRN-INIT-${uiCard.id}`,
                        date: new Date().toISOString().split('T')[0],
                        description,
                        amount: initialBalance,
                        type: TransactionType.INCOME,
                        category: 'Modal',
                        method: 'Sistem',
                        cardId: uiCard.id,
                    };
                    setTransactions(prev => addOpeningBalanceTx(prev, initialTx, uiCard.id));
                    setCards(prev => prev.map(c =>
                        c.id === uiCard.id && c.balance === 0 ? { ...c, balance: initialBalance } : c
                    ));
                }
            }
            showNotification('Kartu baru berhasil ditambahkan.');
            return true;
        } catch {
            appAlert('Gagal menambahkan kartu ke database. Coba lagi.');
            return false;
        }
    }

    if (mode === 'edit' && data?.id) {
        try {
            const updated = await updateCardRow(data.id, {
                card_holder_name: form.cardHolderName,
                bank_name: form.bankName,
                card_type: form.cardType,
                last_four_digits: form.lastFourDigits,
                expiry_date: form.expiryDate || null,
                color_gradient: form.colorGradient || null,
            });

            let finalBalance = Number(updated.balance || 0);
            if (form.adjustmentAmount && Number(form.adjustmentAmount) !== 0) {
                const amount = Number(form.adjustmentAmount);
                const reason = form.adjustmentReason || 'Penyesuaian Saldo';
                try {
                    const adjTx = await createTransactionRow({
                        date: new Date().toISOString().split('T')[0],
                        description: `${reason} - ${updated.bank_name}`,
                        amount: Math.abs(amount),
                        type: amount > 0 ? TransactionType.INCOME : TransactionType.EXPENSE,
                        category: 'Penyesuaian',
                        method: 'Sistem',
                        cardId: updated.id,
                    } as Omit<Transaction, 'id' | 'vendorSignature'>);
                    setTransactions(prev => [adjTx, ...prev].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()));
                    finalBalance += amount;
                } catch (e) {
                    console.warn('[Finance] Gagal menyimpan penyesuaian saldo.', e);
                }
            }

            const uiCard: Card = {
                id: updated.id,
                cardHolderName: updated.card_holder_name,
                bankName: updated.bank_name,
                cardType: updated.card_type as CardType,
                lastFourDigits: updated.last_four_digits,
                expiryDate: updated.expiry_date || '',
                colorGradient: updated.color_gradient || '',
                balance: finalBalance,
            };
            setCards(prev => prev.map(c => c.id === uiCard.id ? { ...c, ...uiCard } : c));
            showNotification('Kartu berhasil diperbarui.');
        } catch {
            appAlert('Gagal memperbarui kartu di database. Coba lagi.');
        }
    }

    return true;
}

export async function submitTransferForm(ctx: FinanceSubmitContext): Promise<boolean> {
    const { form, cards, setCards, pockets, setPockets, showNotification } = ctx;
    const amount = Number(form.amount);
    const description = form.description || 'Transfer Internal';
    const fromSource = form.fromSource; // 'card-ID' or 'pocket-ID'
    const toDestination = form.toDestination; // 'card-ID' or 'pocket-ID'

    if (fromSource === toDestination) {
        appAlert('Sumber dan tujuan tidak boleh sama.');
        return false;
    }

    let sourceBalance = 0;
    if (fromSource.startsWith('card-')) {
        sourceBalance = cards.find(c => c.id === fromSource.replace('card-', ''))?.balance || 0;
    } else if (fromSource.startsWith('pocket-')) {
        sourceBalance = pockets.find(p => p.id === fromSource.replace('pocket-', ''))?.amount || 0;
    }

    if (sourceBalance < amount) {
        appAlert(`Saldo sumber tidak mencukupi. Saldo: ${formatCurrency(sourceBalance)}`);
        return false;
    }

    try {
        // 1. Create transaction record for audit
        await createTransactionRow({
            date: new Date().toISOString().split('T')[0],
            description: `Transfer: ${description}`,
            amount,
            type: TransactionType.EXPENSE,
            category: 'Transfer Internal',
            method: 'Sistem',
            cardId: fromSource.startsWith('card-') ? fromSource.replace('card-', '') : undefined,
            pocketId: fromSource.startsWith('pocket-') ? fromSource.replace('pocket-', '') : undefined,
            projectId: undefined,
        } as Omit<Transaction, 'id' | 'vendorSignature'>);

        // 2. Update Source Balance
        if (fromSource.startsWith('card-')) {
            const cardId = fromSource.replace('card-', '');
            setCards(prev => prev.map(c => c.id === cardId ? { ...c, balance: c.balance - amount } : c));
            await updateCardRow(cardId, { balance: (cards.find(c => c.id === cardId)?.balance || 0) - amount } as any);
        } else if (fromSource.startsWith('pocket-')) {
            const pocketId = fromSource.replace('pocket-', '');
            setPockets(prev => prev.map(p => p.id === pocketId ? { ...p, amount: p.amount - amount } : p));
            await updatePocketRow(pocketId, { amount: (pockets.find(p => p.id === pocketId)?.amount || 0) - amount });
        }

        // 3. Update Destination Balance
        if (toDestination.startsWith('card-')) {
            const cardId = toDestination.replace('card-', '');
            setCards(prev => prev.map(c => c.id === cardId ? { ...c, balance: c.balance + amount } : c));
            await updateCardRow(cardId, { balance: (cards.find(c => c.id === cardId)?.balance || 0) + amount } as any);
        } else if (toDestination.startsWith('pocket-')) {
            const pocketId = toDestination.replace('pocket-', '');
            setPockets(prev => prev.map(p => p.id === pocketId ? { ...p, amount: p.amount + amount } : p));
            await updatePocketRow(pocketId, { amount: (pockets.find(p => p.id === pocketId)?.amount || 0) + amount });
        }

        showNotification('Transfer berhasil.');
        return true;
    } catch (e) {
        console.error('[Finance] Transfer failed', e);
        appAlert('Gagal memproses transfer. Coba lagi.');
        return false;
    }
}

export async function submitTopupCashForm(ctx: FinanceSubmitContext): Promise<boolean> {
    const { form, cards, setCards, setTransactions, showNotification } = ctx;
    const amount = Number(form.amount);
    const fromCardId = form.fromCardId;
    const cashCard = cards.find(c => c.cardType === CardType.TUNAI);

    if (!cashCard) return true;

    try {
        const topupTx = await createTransactionRow({
            date: new Date().toISOString().split('T')[0],
            description: 'Top-up Tunai',
            amount,
            type: TransactionType.EXPENSE,
            category: 'Transfer Internal',
            method: 'Sistem',
            cardId: fromCardId,
            projectId: undefined,
            pocketId: undefined,
        } as Omit<Transaction, 'id' | 'vendorSignature'>);
        const cashIncomeTx = await createTransactionRow({
            date: new Date().toISOString().split('T')[0],
            description: 'Penerimaan Tunai',
            amount,
            type: TransactionType.INCOME,
            category: 'Transfer Internal',
            method: 'Sistem',
            cardId: cashCard.id,
            projectId: undefined,
            pocketId: undefined,
        } as Omit<Transaction, 'id' | 'vendorSignature'>);
        setTransactions(prev => [...prev, topupTx, cashIncomeTx].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()));
        setCards(prev => prev.map(c => c.id === fromCardId ? { ...c, balance: c.balance - amount } : c));
        setCards(prev => prev.map(c => c.id === cashCard.id ? { ...c, balance: c.balance + amount } : c));
        showNotification('Top-up tunai berhasil.');
        return true;
    } catch {
        appAlert('Gagal menyimpan transaksi top-up tunai ke database. Coba lagi.');
        return false;
    }
}
