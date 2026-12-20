import { describe, expect, it } from 'vitest';
import { TransactionType } from '../../../types';
import {
  computeEntityDeltasForUpdate,
  getTransactionReversalDelta,
  getTransactionSignedDelta,
} from './balanceDelta';

describe('balanceDelta', () => {
  it('computes signed deltas for income and expense', () => {
    expect(getTransactionSignedDelta(TransactionType.INCOME, 500_000)).toBe(500_000);
    expect(getTransactionSignedDelta(TransactionType.EXPENSE, 250_000)).toBe(-250_000);
    expect(getTransactionSignedDelta(TransactionType.INCOME, Number.NaN)).toBe(0);
  });

  it('computes reversal deltas for deletion', () => {
    expect(getTransactionReversalDelta(TransactionType.INCOME, 500_000)).toBe(-500_000);
    expect(getTransactionReversalDelta(TransactionType.EXPENSE, 250_000)).toBe(250_000);
  });

  it('collapses same-pocket and same-card updates into a single net delta', () => {
    const { cardDeltas, pocketDeltas } = computeEntityDeltasForUpdate(
      { type: TransactionType.EXPENSE, amount: 100_000, cardId: 'c1', pocketId: 'p1' },
      { type: TransactionType.EXPENSE, amount: 160_000, cardId: 'c1', pocketId: 'p1' },
    );

    expect(cardDeltas.size).toBe(1);
    expect(cardDeltas.get('c1')).toBe(-60_000);
    expect(pocketDeltas.size).toBe(1);
    expect(pocketDeltas.get('p1')).toBe(-60_000);
  });

  it('handles switching cards and pockets correctly', () => {
    const { cardDeltas, pocketDeltas } = computeEntityDeltasForUpdate(
      { type: TransactionType.INCOME, amount: 200_000, cardId: 'c1', pocketId: 'p1' },
      { type: TransactionType.INCOME, amount: 300_000, cardId: 'c2', pocketId: 'p2' },
    );

    expect(cardDeltas.get('c1')).toBe(-200_000);
    expect(cardDeltas.get('c2')).toBe(300_000);
    expect(pocketDeltas.get('p1')).toBe(-200_000);
    expect(pocketDeltas.get('p2')).toBe(300_000);
  });

  it('handles flipping transaction type on the same account', () => {
    const { cardDeltas, pocketDeltas } = computeEntityDeltasForUpdate(
      { type: TransactionType.INCOME, amount: 100_000, cardId: 'c1', pocketId: 'p1' },
      { type: TransactionType.EXPENSE, amount: 100_000, cardId: 'c1', pocketId: 'p1' },
    );

    expect(cardDeltas.get('c1')).toBe(-200_000);
    expect(pocketDeltas.get('p1')).toBe(-200_000);
  });

  it('omits zero net deltas when nothing affecting balances changed', () => {
    const { cardDeltas, pocketDeltas } = computeEntityDeltasForUpdate(
      { type: TransactionType.EXPENSE, amount: 150_000, cardId: 'c1', pocketId: 'p1' },
      { type: TransactionType.EXPENSE, amount: 150_000, cardId: 'c1', pocketId: 'p1' },
    );

    expect(cardDeltas.size).toBe(0);
    expect(pocketDeltas.size).toBe(0);
  });
});
