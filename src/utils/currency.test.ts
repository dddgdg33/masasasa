import { describe, expect, it } from 'vitest';
import { formatCurrencyCSV, formatIdFromRaw, formatIdNumber, parseIdNumber } from './currency';

describe('currency utils', () => {
  it('formats CSV currency with regular ASCII space', () => {
    expect(formatCurrencyCSV(1_500_000)).toBe('Rp 1.500.000');
  });

  it('formats Indonesian integers safely', () => {
    expect(formatIdNumber(2_750_000)).toBe('2.750.000');
    expect(formatIdNumber(Number.NaN)).toBe('');
  });

  it('parses formatted Indonesian numbers and strips leading zeros', () => {
    expect(parseIdNumber('Rp 001.250.000')).toBe('1250000');
    expect(parseIdNumber('-50.000', { allowNegative: true })).toBe('-50000');
    expect(parseIdNumber('-50.000', { allowNegative: false })).toBe('50000');
    expect(parseIdNumber('')).toBe('');
  });

  it('re-formats raw numeric strings with optional negative sign', () => {
    expect(formatIdFromRaw('1250000')).toBe('1.250.000');
    expect(formatIdFromRaw('-1250000', { allowNegative: true })).toBe('-1.250.000');
    expect(formatIdFromRaw('-', { allowNegative: true })).toBe('-');
  });
});
