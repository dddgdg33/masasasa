import { Transaction, TransactionType } from '../../../types';
import { isProductionCostCategory } from '../constants/productionCost';

/**
 * Internal transfers between cards/pockets are kept for audit, but are neither
 * operating income nor expense and should not distort cashflow metrics.
 */
export function isInternalTransfer(transaction: Transaction): boolean {
  return (
    transaction.category?.trim().toLowerCase() === 'transfer internal' ||
    transaction.description?.trim().toLowerCase().startsWith('transfer:')
  );
}

/** Deduplicate transactions by ID while preserving first-seen order. */
export function dedupeTransactionsById(rawTransactions: Transaction[]): Transaction[] {
  const seen = new Set<string>();
  const result: Transaction[] = [];
  for (const transaction of rawTransactions) {
    if (transaction && transaction.id && !seen.has(transaction.id)) {
      seen.add(transaction.id);
      result.push(transaction);
    }
  }
  return result;
}

export interface TransactionTotals {
  income: number;
  expense: number;
  net: number;
}

/** Single-pass income, expense, and net totals for a list of transactions. */
export function summarizeTransactions(transactions: Transaction[]): TransactionTotals {
  let income = 0;
  let expense = 0;
  for (const transaction of transactions) {
    if (transaction.type === TransactionType.INCOME) {
      income += transaction.amount;
    } else if (transaction.type === TransactionType.EXPENSE) {
      expense += transaction.amount;
    }
  }
  return { income, expense, net: income - expense };
}

export interface ClientProductionSummary {
  income: number;
  productionCost: number;
  profit: number;
}

/** Single-pass income vs. production-cost summary used by client report views. */
export function summarizeClientProduction(transactions: Transaction[]): ClientProductionSummary {
  let income = 0;
  let productionCost = 0;
  for (const transaction of transactions) {
    if (transaction.type === TransactionType.INCOME) {
      income += transaction.amount;
    } else if (
      transaction.type === TransactionType.EXPENSE &&
      isProductionCostCategory(transaction.category)
    ) {
      productionCost += transaction.amount;
    }
  }
  return { income, productionCost, profit: income - productionCost };
}
