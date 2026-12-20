/**
 * Shared formatting utilities for Indonesian locale (id-ID).
 * Consolidates duplicated date, currency, number, and avatar initial helpers.
 */

export {
    formatCurrency,
    
    
    
    
} from './currency';

const padTwoDigits = (value: number): string => String(value).padStart(2, '0');

/**
 * Safely converts an unknown value to a finite number, returning `0` otherwise.
 */
export const toFiniteNumber = (value: unknown): number => {
    const numeric = Number(value);
    return Number.isFinite(numeric) ? numeric : 0;
};

/**
 * Formats an amount as plain Indonesian Rupiah with a regular ASCII space
 * (`Rp 1.500.000`), avoiding non-breaking spaces that can break CSV/PDF rendering.
 */
export const formatRupiahPlain = (amount: number): string =>
    `Rp ${new Intl.NumberFormat('id-ID', { maximumFractionDigits: 0 }).format(
        Math.round(toFiniteNumber(amount)),
    )}`;

/**
 * Parses an ISO date string (`YYYY-MM-DD` or full timestamp) into a local `Date`.
 * Returns `null` when empty or invalid.
 */
export const parseDateValue = (value?: string | null): Date | null => {
    if (!value) return null;
    const trimmed = value.trim();
    if (!trimmed) return null;
    if (/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) {
        const [year, month, day] = trimmed.split('-').map(Number);
        return new Date(year, month - 1, day);
    }
    const parsed = new Date(trimmed);
    return Number.isNaN(parsed.getTime()) ? null : parsed;
};

/**
 * Parses a `HH:mm` time string into a `Date` anchored on 1970-01-01.
 */
export const parseTimeValue = (value?: string | null): Date | null => {
    if (!value) return null;
    const match = value.trim().match(/^(\d{1,2}):(\d{2})/);
    if (!match) return null;
    const hours = Number(match[1]);
    const minutes = Number(match[2]);
    if (!Number.isFinite(hours) || !Number.isFinite(minutes)) return null;
    return new Date(1970, 0, 1, hours, minutes, 0, 0);
};

/**
 * Formats a date using `id-ID` locale options, returning `fallback` when missing or invalid.
 */
export const formatDateId = (
    dateString?: string | null,
    options: Intl.DateTimeFormatOptions = { year: 'numeric', month: 'long', day: 'numeric' },
    fallback = '',
): string => {
    if (!dateString) return fallback;
    try {
        const date = new Date(dateString);
        if (Number.isNaN(date.getTime())) return dateString;
        return date.toLocaleDateString('id-ID', options);
    } catch {
        return dateString;
    }
};

/**
 * Formats a date including the Indonesian weekday name (e.g., `Senin, 12 Januari 2026`).
 */
const formatDateFullId = (dateString?: string | null, fallback = 'N/A'): string =>
    formatDateId(
        dateString,
        { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' },
        fallback,
    );

/**
 * Formats a date string as `dd/mm/yyyy` for CSV exports.
 */
export const formatDateForCsv = (value?: string | null): string => {
    const date = parseDateValue(value);
    if (!date) return '';
    return `${padTwoDigits(date.getDate())}/${padTwoDigits(date.getMonth() + 1)}/${date.getFullYear()}`;
};

/**
 * Formats a date-time string as `dd/mm/yyyy HH:mm` for CSV exports.
 */
export const formatDateTimeForCsv = (value?: string | null): string => {
    const date = parseDateValue(value);
    if (!date) return '';
    return `${formatDateForCsv(value)} ${padTwoDigits(date.getHours())}:${padTwoDigits(date.getMinutes())}`;
};

/**
 * Formats a time string as `HH:mm` for CSV exports.
 */
export const formatTimeForCsv = (value?: string | null): string => {
    const time = parseTimeValue(value);
    if (!time) return '';
    return `${padTwoDigits(time.getHours())}:${padTwoDigits(time.getMinutes())}`;
};

/**
 * Formats a `Date` object as `dd/mm/yyyy HH:mm` for report subtitles/headers.
 */
export const formatDateTimeDisplay = (date: Date): string =>
    `${padTwoDigits(date.getDate())}/${padTwoDigits(date.getMonth() + 1)}/${date.getFullYear()} ${padTwoDigits(date.getHours())}:${padTwoDigits(date.getMinutes())}`;

/**
 * Formats a `Date` object as `YYYY-MM-DD` for export filenames and local date keys.
 */
export const formatLocalDateKey = (date: Date = new Date()): string =>
    `${date.getFullYear()}-${padTwoDigits(date.getMonth() + 1)}-${padTwoDigits(date.getDate())}`;

/**
 * Extracts uppercase initials from a full name (e.g., `"Arya Wijaya"` → `"AW"`).
 */
export const getInitials = (name?: string | null, fallback = '??', maxLength = 2): string => {
    const trimmed = (name ?? '').trim();
    if (!trimmed) return fallback;
    const initials = trimmed
        .split(/\s+/)
        .slice(0, maxLength)
        .map((part) => part[0])
        .join('')
        .toUpperCase();
    return initials || fallback;
};
