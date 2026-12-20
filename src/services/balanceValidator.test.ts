import { describe, expect, it } from 'vitest';
import { CardType, TransactionType } from '../types';
import {
  BalanceValidationError,
  getBalanceAfterTransaction,
  hasCardBalance,
  validateBatchTransactions,
  validateCardBalance,
} from './balanceValidator';

const sampleCard = {
  id: 'card-1',
  cardHolderName: 'Studio',
  bankName: 'BCA',
  cardType: CardType.DEBIT,
  lastFourDigits: '1234',
  balance: 500_000,
  colorGradient: 'from-blue-500 to-sky-400',
};

describe('balanceValidator', () => {
  it('allows expenses within balance and rejects overdrafts', () => {
    expect(() => validateCardBalance(sampleCard, 500_000, TransactionType.EXPENSE)).not.toThrow();
    expect(() => validateCardBalance(sampleCard, 500_001, TransactionType.EXPENSE)).toThrow(BalanceValidationError);
  });

  it('always allows income transactions regardless of amount', () => {
    expect(() => validateCardBalance(sampleCard, 10_000_000, TransactionType.INCOME)).not.toThrow();
    expect(hasCardBalance({ ...sampleCard, balance: 0 }, 10_000_000, TransactionType.INCOME)).toBe(true);
  });

  it('computes balance after transaction', () => {
    expect(getBalanceAfterTransaction(500_000, 100_000, TransactionType.INCOME)).toBe(600_000);
    expect(getBalanceAfterTransaction(500_000, 100_000, TransactionType.EXPENSE)).toBe(400_000);
  });

  it('validates sequential batch transactions against running balance', () => {
    expect(() =>
      validateBatchTransactions(sampleCard, [
        { type: TransactionType.INCOME, amount: 200_000 },
        { type: TransactionType.EXPENSE, amount: 700_000 },
      ]),
    ).not.toThrow();

    expect(() =>
      validateBatchTransactions(sampleCard, [
        { type: TransactionType.EXPENSE, amount: 300_000 },
        { type: TransactionType.EXPENSE, amount: 250_000 },
      ]),
    ).toThrow(BalanceValidationError);
  });
});
