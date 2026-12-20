import { useCallback, useRef, useEffect } from 'react';
import { Transaction, FinancialPocket, Card } from '../../../types';
import {
  createTransaction as createTransactionRow,
  updateCardBalance,
  updateTransaction as updateTransactionRow,
  deleteTransaction as deleteTransactionApi,
} from '../../../services/transactions';
import { updatePocket as updatePocketRow, deletePocket as deletePocketRow } from '../../../services/pockets';
import { deleteCard as deleteCardRow, safeDeleteCard } from '../../../services/cards';
import { confirmDialog } from '../../../shared/ui/ConfirmDialog';
import { logger } from '../../../utils/logger';
import {
  computeEntityDeltasForUpdate,
  getTransactionReversalDelta,
  getTransactionSignedDelta,
} from '../utils/balanceDelta';

export const useFinance = (
  transactions: Transaction[],
  setTransactions: React.Dispatch<React.SetStateAction<Transaction[]>>,
  pockets: FinancialPocket[],
  setPockets: React.Dispatch<React.SetStateAction<FinancialPocket[]>>,
  cards: Card[],
  setCards: React.Dispatch<React.SetStateAction<Card[]>>,
  showNotification: (message: string) => void,
) => {
  // Always read latest pocket snapshot during async sequences to avoid stale closures.
  const pocketsRef = useRef(pockets);

  useEffect(() => {
    pocketsRef.current = pockets;
  }, [pockets]);

  const applyCardDeltas = useCallback(
    async (deltas: Map<string, number>): Promise<string[]> => {
      const failures: string[] = [];
      for (const [cardId, delta] of deltas.entries()) {
        if (delta === 0) continue;
        try {
          await updateCardBalance(cardId, delta);
          setCards((prev) =>
            prev.map((c) => (c.id === cardId ? { ...c, balance: Number(c.balance || 0) + delta } : c)),
          );
        } catch (err) {
          logger.error('[useFinance] Failed to sync card balance:', { cardId, delta, err });
          failures.push('kartu');
        }
      }
      return failures;
    },
    [setCards],
  );

  const applyPocketDeltas = useCallback(
    async (deltas: Map<string, number>): Promise<string[]> => {
      const failures: string[] = [];
      for (const [pocketId, delta] of deltas.entries()) {
        if (delta === 0) continue;
        const currentPocket = pocketsRef.current.find((p) => p.id === pocketId);
        if (!currentPocket) continue;
        const nextAmount = Number(currentPocket.amount || 0) + delta;
        try {
          await updatePocketRow(pocketId, { amount: nextAmount });
          setPockets((prev) =>
            prev.map((p) => (p.id === pocketId ? { ...p, amount: Number(p.amount || 0) + delta } : p)),
          );
        } catch (err) {
          logger.error('[useFinance] Failed to sync pocket balance:', { pocketId, delta, err });
          failures.push('kantong');
        }
      }
      return failures;
    },
    [setPockets],
  );

  const handleAddTransaction = useCallback(
    async (data: Parameters<typeof createTransactionRow>[0]) => {
      try {
        const created = await createTransactionRow(data);
        setTransactions((prev) => {
          const exists = prev.some((t) => t.id === created.id);
          const list = exists ? prev.map((t) => (t.id === created.id ? created : t)) : [created, ...prev];
          return list.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
        });

        // Card balance is already updated atomically inside createTransactionRow.
        if (created.cardId) {
          const delta = getTransactionSignedDelta(created.type, created.amount);
          setCards((prev) =>
            prev.map((c) => (c.id === created.cardId ? { ...c, balance: Number(c.balance || 0) + delta } : c)),
          );
        }

        if (created.pocketId) {
          const delta = getTransactionSignedDelta(created.type, created.amount);
          const failures = await applyPocketDeltas(new Map([[created.pocketId, delta]]));
          if (failures.length > 0) {
            showNotification('Transaksi tersimpan, tetapi saldo kantong gagal disinkronkan. Muat ulang halaman.');
            return created;
          }
        }

        showNotification('Transaksi berhasil dicatat.');
        return created;
      } catch (err) {
        logger.error('[useFinance] Failed to add transaction:', err);
        showNotification('Gagal mencatat transaksi.');
        throw err;
      }
    },
    [setTransactions, setCards, applyPocketDeltas, showNotification],
  );

  const handleUpdateTransaction = useCallback(
    async (id: string, data: Parameters<typeof updateTransactionRow>[1], before: Transaction) => {
      try {
        const updated = await updateTransactionRow(id, data);
        const { cardDeltas, pocketDeltas } = computeEntityDeltasForUpdate(before, updated);

        const [cardFailures, pocketFailures] = await Promise.all([
          applyCardDeltas(cardDeltas),
          applyPocketDeltas(pocketDeltas),
        ]);

        setTransactions((prev) =>
          prev
            .map((t) => (t.id === id ? updated : t))
            .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()),
        );

        const allFailures = Array.from(new Set([...cardFailures, ...pocketFailures]));
        if (allFailures.length > 0) {
          showNotification(
            `Transaksi diperbarui, tetapi saldo ${allFailures.join(' & ')} gagal disinkronkan. Muat ulang halaman.`,
          );
        } else {
          showNotification('Transaksi berhasil diperbarui.');
        }
        return updated;
      } catch (err) {
        logger.error('[useFinance] Failed to update transaction:', err);
        showNotification('Gagal memperbarui transaksi.');
        throw err;
      }
    },
    [setTransactions, applyCardDeltas, applyPocketDeltas, showNotification],
  );

  const handleDelete = useCallback(
    async (type: 'transaction' | 'pocket' | 'card', id: string) => {
      if (type === 'card') {
        const referenced =
          transactions.some((t) => t.cardId === id) || pocketsRef.current.some((p) => p.sourceCardId === id);
        const msg = referenced
          ? 'Kartu ini terhubung dengan transaksi/kantong. Sistem akan melepas keterhubungan lalu menghapus kartu. Lanjutkan?'
          : 'Yakin ingin menghapus kartu ini?';
        const confirmed = await confirmDialog({
          title: 'Hapus Kartu',
          message: msg,
          confirmLabel: 'Hapus',
        });
        if (!confirmed) return;

        try {
          if (referenced) {
            await safeDeleteCard(id);
          } else {
            await deleteCardRow(id);
          }
          setCards((p) => p.filter((i) => i.id !== id));
          showNotification('Kartu berhasil dihapus.');
        } catch (err) {
          logger.error('[useFinance] Failed to delete card:', err);
          showNotification('Gagal menghapus kartu di database. Coba lagi.');
        }
        return;
      }

      if (type === 'pocket') {
        const confirmed = await confirmDialog({
          title: 'Hapus Kantong',
          message: 'Yakin ingin menghapus kantong ini?',
          confirmLabel: 'Hapus',
        });
        if (!confirmed) return;

        try {
          await deletePocketRow(id);
          setPockets((p) => p.filter((i) => i.id !== id));
          showNotification('Kantong berhasil dihapus.');
        } catch (err) {
          logger.error('[useFinance] Failed to delete pocket:', err);
          showNotification('Gagal menghapus kantong di database. Coba lagi.');
        }
        return;
      }

      if (type === 'transaction') {
        const confirmed = await confirmDialog({
          title: 'Hapus Transaksi',
          message: 'Yakin ingin menghapus transaksi ini?',
          confirmLabel: 'Hapus',
        });
        if (!confirmed) return;

        const tx = transactions.find((t) => t.id === id);
        try {
          // Delete the ledger row first so a failed delete never reverses balances prematurely.
          await deleteTransactionApi(id);
          setTransactions((p) => p.filter((i) => i.id !== id));

          const reversalFailures: string[] = [];
          if (tx) {
            const reversal = getTransactionReversalDelta(tx.type, tx.amount);
            if (tx.cardId) {
              reversalFailures.push(...(await applyCardDeltas(new Map([[tx.cardId, reversal]]))));
            }
            if (tx.pocketId) {
              reversalFailures.push(...(await applyPocketDeltas(new Map([[tx.pocketId, reversal]]))));
            }
          }

          if (reversalFailures.length > 0) {
            const unique = Array.from(new Set(reversalFailures)).join(' & ');
            showNotification(`Transaksi dihapus, tetapi saldo ${unique} gagal dikembalikan. Muat ulang halaman.`);
          } else {
            showNotification('Transaksi berhasil dihapus.');
          }
        } catch (err) {
          logger.error('[useFinance] Failed to delete transaction:', err);
          showNotification('Gagal menghapus transaksi di database. Coba lagi.');
        }
      }
    },
    [transactions, setTransactions, setPockets, setCards, applyCardDeltas, applyPocketDeltas, showNotification],
  );

  return {
    handleAddTransaction,
    handleUpdateTransaction,
    handleDelete,
  };
};
