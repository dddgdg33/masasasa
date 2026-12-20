import { Transaction, TransactionType } from '../../../types';

/**
 * Signed balance impact of a transaction:
 * INCOME increases balance (+amount), EXPENSE decreases balance (-amount).
 */
export function getTransactionSignedDelta(
  type: TransactionType,
  amount: number,
): number {
  const safeAmount = Number.isFinite(Number(amount)) ? Number(amount) : 0;
  return type === TransactionType.INCOME ? safeAmount : -safeAmount;
}

/**
 * Reversal delta applied when deleting a transaction.
 */
export function getTransactionReversalDelta(
  type: TransactionType,
  amount: number,
): number {
  return -getTransactionSignedDelta(type, amount);
}

/**
 * Aggregates net balance deltas per entity ID (cardId or pocketId) when a
 * transaction is updated. Correctly collapses same-entity updates into a
 * single net delta so stale closures or double-writes cannot corrupt balances.
 */
export function computeEntityDeltasForUpdate(
  before: Pick<Transaction, 'type' | 'amount' | 'cardId' | 'pocketId'>,
  after: Pick<Transaction, 'type' | 'amount' | 'cardId' | 'pocketId'>,
): {
  cardDeltas: Map<string, number>;
  pocketDeltas: Map<string, number>;
} {
  const cardDeltas = new Map<string, number>();
  const pocketDeltas = new Map<string, number>();

  const prevSigned = getTransactionSignedDelta(before.type, before.amount);
  const nextSigned = getTransactionSignedDelta(after.type, after.amount);

  if (before.cardId) {
    cardDeltas.set(before.cardId, (cardDeltas.get(before.cardId) ?? 0) - prevSigned);
  }
  if (after.cardId) {
    cardDeltas.set(after.cardId, (cardDeltas.get(after.cardId) ?? 0) + nextSigned);
  }

  if (before.pocketId) {
    pocketDeltas.set(before.pocketId, (pocketDeltas.get(before.pocketId) ?? 0) - prevSigned);
  }
  if (after.pocketId) {
    pocketDeltas.set(after.pocketId, (pocketDeltas.get(after.pocketId) ?? 0) + nextSigned);
  }

  // Drop no-op zero deltas to avoid unnecessary DB writes.
  for (const [id, delta] of cardDeltas.entries()) {
    if (delta === 0) cardDeltas.delete(id);
  }
  for (const [id, delta] of pocketDeltas.entries()) {
    if (delta === 0) pocketDeltas.delete(id);
  }

  return { cardDeltas, pocketDeltas };
}
