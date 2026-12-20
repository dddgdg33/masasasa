import type ExcelJS from 'exceljs';
import {
    formatDateForCsv,
    formatDateTimeDisplay,
    formatDateTimeForCsv,
    formatLocalDateKey,
    formatTimeForCsv,
    toFiniteNumber,
} from './formatters';
import { downloadBlob } from './file';

export type ExcelCellValue = string | number | boolean | Date | null | undefined;
export type ExcelExportRow = Record<string, ExcelCellValue>;
type ExcelColumnType = 'text' | 'number' | 'currency' | 'date' | 'datetime' | 'time' | 'status';

export interface ExcelColumnDefinition {
    header: string;
    key: string;
    type?: ExcelColumnType;
    wrap?: boolean;
    align?: 'left' | 'center' | 'right';
    minWidth?: number;
    maxWidth?: number;
}

export interface ExcelSheetDefinition {
    name: string;
    columns: ExcelColumnDefinition[];
    rows: ExcelExportRow[];
    /** Information text shown when the sheet has no data rows. */
    emptyMessage?: string;
}

export interface ExcelSummaryRow {
    section: string;
    item: string;
    value: number;
    note: string;
    format: 'currency' | 'number';
}

export interface ExcelStatusColor {
    fill: string;
    font: string;
}

const EXCEL_FORMATS = {
    currency: '"Rp" #,##0;[Red]-"Rp" #,##0',
    number: '#,##0',
    date: 'dd/mm/yyyy',
    dateTime: 'dd/mm/yyyy hh:mm',
    time: 'hh:mm',
} as const;

const EXCEL_PALETTE = {
    headerFill: 'FF1E3A8A',
    headerBorder: 'FFBFDBFE',
    zebraFill: 'FFF8FAFC',
    borderColor: 'FFE2E8F0',
    titleFill: 'FF1E3A8A',
    infoColor: 'FF5A6A85',
} as const;

const pad = (value: number): string => String(value).padStart(2, '0');

export const getExportDateStamp = (date: Date = new Date()): string => formatLocalDateKey(date);

const applyExcelCellBorder = (
    cell: ExcelJS.Cell,
    color: string = EXCEL_PALETTE.borderColor,
): void => {
    cell.border = {
        top: { style: 'thin', color: { argb: color } },
        left: { style: 'thin', color: { argb: color } },
        bottom: { style: 'thin', color: { argb: color } },
        right: { style: 'thin', color: { argb: color } },
    };
};

const styleExcelHeaderRow = (row: ExcelJS.Row, columnCount: number): void => {
    row.height = 28;
    for (let index = 1; index <= columnCount; index += 1) {
        const cell = row.getCell(index);
        cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: EXCEL_PALETTE.headerFill } };
        cell.font = { bold: true, color: { argb: 'FFFFFFFF' }, size: 10 };
        cell.alignment = { vertical: 'middle', horizontal: 'center', wrapText: true };
        applyExcelCellBorder(cell, EXCEL_PALETTE.headerBorder);
    }
};

const getColumnAlignment = (column: ExcelColumnDefinition): 'left' | 'center' | 'right' => {
    if (column.align) return column.align;
    if (column.type === 'currency' || column.type === 'number') return 'right';
    if (column.type === 'date' || column.type === 'datetime' || column.type === 'time') return 'center';
    return 'left';
};

const formatCellForWidth = (
    value: ExcelCellValue,
    columnType?: ExcelColumnType,
    formatCurrencyWidth = false,
): string => {
    if (value == null) return '';
    if (value instanceof Date) {
        if (columnType === 'time') return `${pad(value.getHours())}:${pad(value.getMinutes())}`;
        if (columnType === 'datetime') return formatDateTimeDisplay(value);
        return `${pad(value.getDate())}/${pad(value.getMonth() + 1)}/${value.getFullYear()}`;
    }
    if (typeof value === 'number') {
        if (formatCurrencyWidth && columnType === 'currency') {
            return `Rp ${value.toLocaleString('id-ID')}`;
        }
        return value.toLocaleString('id-ID');
    }
    if (typeof value === 'boolean') return value ? 'Ya' : 'Tidak';
    return String(value);
};

const autoFitColumns = (
    worksheet: ExcelJS.Worksheet,
    columns: ExcelColumnDefinition[],
    formatCurrencyWidth = false,
): void => {
    columns.forEach((columnDefinition, index) => {
        const column = worksheet.getColumn(index + 1);
        const minWidth = columnDefinition.minWidth ?? 14;
        const maxWidth = columnDefinition.maxWidth ?? (columnDefinition.wrap ? 36 : 26);
        let width = Math.max(minWidth, columnDefinition.header.length + 2);

        column.eachCell?.({ includeEmpty: true }, (cell) => {
            const value = formatCellForWidth(
                cell.value as ExcelCellValue,
                columnDefinition.type,
                formatCurrencyWidth,
            );
            const longestLine = value
                .split('\n')
                .reduce((longest, line) => Math.max(longest, line.length), 0);
            width = Math.max(width, longestLine + 2);
        });

        column.width = Math.min(maxWidth, width);
    });
};

const applyWorksheetStyles = (worksheet: ExcelJS.Worksheet, columns: ExcelColumnDefinition[]): void => {
    worksheet.views = [{ state: 'frozen', ySplit: 1, topLeftCell: 'A2', showGridLines: false }];
    worksheet.autoFilter = {
        from: { row: 1, column: 1 },
        to: { row: 1, column: columns.length },
    };

    styleExcelHeaderRow(worksheet.getRow(1), columns.length);

    worksheet.eachRow((row, rowNumber) => {
        if (rowNumber === 1) return;
        row.eachCell({ includeEmpty: true }, (cell, columnNumber) => {
            const columnDefinition = columns[columnNumber - 1];
            if (!columnDefinition) return;
            cell.alignment = {
                vertical: 'top',
                horizontal: getColumnAlignment(columnDefinition),
                wrapText: Boolean(columnDefinition.wrap),
            };
            applyExcelCellBorder(cell);
            if (rowNumber % 2 === 0) {
                cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: EXCEL_PALETTE.zebraFill } };
            }
        });
    });
};

const applyColumnFormats = (worksheet: ExcelJS.Worksheet, columns: ExcelColumnDefinition[]): void => {
    columns.forEach((columnDefinition, index) => {
        const column = worksheet.getColumn(index + 1);
        switch (columnDefinition.type) {
            case 'currency':
                column.numFmt = EXCEL_FORMATS.currency;
                break;
            case 'number':
                column.numFmt = EXCEL_FORMATS.number;
                break;
            case 'date':
                column.numFmt = EXCEL_FORMATS.date;
                break;
            case 'datetime':
                column.numFmt = EXCEL_FORMATS.dateTime;
                break;
            case 'time':
                column.numFmt = EXCEL_FORMATS.time;
                break;
            default:
                break;
        }
    });
};

const applyStatusCellStyling = (
    worksheet: ExcelJS.Worksheet,
    columns: ExcelColumnDefinition[],
    resolveStatusColor: (value: string) => ExcelStatusColor | null,
): void => {
    columns
        .map((column, index) => ({ column, index: index + 1 }))
        .filter(({ column }) => column.type === 'status')
        .forEach(({ index }) => {
            worksheet.getColumn(index).eachCell?.({ includeEmpty: false }, (cell, rowNumber) => {
                if (rowNumber === 1 || typeof cell.value !== 'string' || !cell.value) return;
                const color = resolveStatusColor(cell.value);
                if (!color) return;
                cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: color.fill } };
                cell.font = { bold: true, color: { argb: color.font } };
                cell.alignment = { vertical: 'middle', horizontal: 'center', wrapText: true };
            });
        });
};

/**
 * Adds a formatted data worksheet with frozen header row, autofilter, zebra striping,
 * number/date formats, conditional status styling, and auto-fitted column widths.
 */
export const createExcelDataWorksheet = (
    workbook: ExcelJS.Workbook,
    sheet: ExcelSheetDefinition,
    options: {
        resolveStatusColor: (value: string) => ExcelStatusColor | null;
        formatCurrencyWidth?: boolean;
    },
): ExcelJS.Worksheet => {
    const worksheet = workbook.addWorksheet(sheet.name);
    worksheet.columns = sheet.columns.map((column) => ({
        header: column.header,
        key: column.key,
        width: column.minWidth ?? 14,
    }));

    sheet.rows.forEach((row) => worksheet.addRow(row));

    if (sheet.rows.length === 0 && sheet.emptyMessage) {
        const lastColumn = Math.max(1, sheet.columns.length);
        worksheet.mergeCells(2, 1, 2, lastColumn);
        const infoCell = worksheet.getCell(2, 1);
        infoCell.value = sheet.emptyMessage;
        infoCell.font = { italic: true, color: { argb: EXCEL_PALETTE.infoColor } };
        infoCell.alignment = { vertical: 'middle', horizontal: 'left', wrapText: true };
        worksheet.getRow(2).height = 24;
        applyExcelCellBorder(infoCell);
    }

    applyWorksheetStyles(worksheet, sheet.columns);
    applyColumnFormats(worksheet, sheet.columns);
    applyStatusCellStyling(worksheet, sheet.columns, options.resolveStatusColor);
    autoFitColumns(worksheet, sheet.columns, options.formatCurrencyWidth);

    return worksheet;
};

/**
 * Adds a styled executive summary worksheet (`Ringkasan`) grouped by section.
 */
export const createExcelSummaryWorksheet = (
    workbook: ExcelJS.Workbook,
    options: {
        title: string;
        subtitle: string;
        summary: ExcelSummaryRow[];
        sectionFills: Record<string, string>;
        columnWidths?: [number, number, number, number];
        colorizeValues?: boolean;
    },
): ExcelJS.Worksheet => {
    const worksheet = workbook.addWorksheet('Ringkasan');
    const widths = options.columnWidths ?? [22, 40, 20, 52];
    widths.forEach((width, index) => {
        worksheet.getColumn(index + 1).width = width;
    });

    worksheet.mergeCells('A1:D1');
    const titleCell = worksheet.getCell('A1');
    titleCell.value = options.title;
    titleCell.font = { bold: true, size: 14, color: { argb: 'FFFFFFFF' } };
    titleCell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: EXCEL_PALETTE.titleFill } };
    titleCell.alignment = { vertical: 'middle', horizontal: 'left', indent: 1 };
    worksheet.getRow(1).height = 32;

    worksheet.mergeCells('A2:D2');
    const subtitleCell = worksheet.getCell('A2');
    subtitleCell.value = options.subtitle;
    subtitleCell.font = { italic: true, size: 10, color: { argb: EXCEL_PALETTE.infoColor } };
    subtitleCell.alignment = { vertical: 'middle', horizontal: 'left', indent: 1 };
    worksheet.getRow(2).height = 20;

    const headerRowNumber = 4;
    const headerLabels = ['Bagian', 'Item', 'Nilai', 'Catatan'];
    const headerRow = worksheet.getRow(headerRowNumber);
    headerLabels.forEach((label, index) => {
        headerRow.getCell(index + 1).value = label;
    });
    styleExcelHeaderRow(headerRow, headerLabels.length);

    let previousSection = '';
    options.summary.forEach((row, index) => {
        const targetRow = worksheet.getRow(headerRowNumber + 1 + index);
        const isNewSection = row.section !== previousSection;
        previousSection = row.section;

        targetRow.getCell(1).value = isNewSection ? row.section : '';
        targetRow.getCell(2).value = row.item;
        targetRow.getCell(3).value = row.value;
        targetRow.getCell(4).value = row.note;

        const sectionFill = options.sectionFills[row.section] || EXCEL_PALETTE.zebraFill;
        targetRow.eachCell({ includeEmpty: true }, (cell, columnNumber) => {
            if (columnNumber > headerLabels.length) return;
            cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: sectionFill } };
            applyExcelCellBorder(cell);
            cell.alignment = {
                vertical: 'top',
                horizontal: columnNumber === 3 ? 'right' : 'left',
                wrapText: columnNumber === 2 || columnNumber === 4,
            };
            if (columnNumber === 3) {
                cell.numFmt = row.format === 'currency' ? EXCEL_FORMATS.currency : EXCEL_FORMATS.number;
                cell.font = options.colorizeValues
                    ? { bold: true, color: { argb: row.value < 0 ? 'FFB91C1C' : 'FF166534' } }
                    : { bold: true };
            }
            if (columnNumber === 1 && isNewSection) {
                cell.font = { bold: true, color: { argb: EXCEL_PALETTE.headerFill } };
            }
        });
    });

    worksheet.views = [{ state: 'frozen', ySplit: headerRowNumber, showGridLines: false }];
    worksheet.autoFilter = {
        from: { row: headerRowNumber, column: 1 },
        to: { row: headerRowNumber, column: headerLabels.length },
    };
    return worksheet;
};

/**
 * Formats a cell value consistently for semicolon-delimited Indonesian CSV exports.
 */
export const formatExcelValueForCsv = (
    value: ExcelCellValue,
    column: ExcelColumnDefinition,
): string | number => {
    if (value == null) return '';
    switch (column.type) {
        case 'date':
            return value instanceof Date
                ? `${pad(value.getDate())}/${pad(value.getMonth() + 1)}/${value.getFullYear()}`
                : formatDateForCsv(String(value));
        case 'datetime':
            return value instanceof Date
                ? formatDateTimeDisplay(value)
                : formatDateTimeForCsv(String(value));
        case 'time':
            return value instanceof Date
                ? `${pad(value.getHours())}:${pad(value.getMinutes())}`
                : formatTimeForCsv(String(value));
        case 'currency':
        case 'number':
            return typeof value === 'number' ? value : toFiniteNumber(value);
        default:
            return typeof value === 'string' ? value : String(value);
    }
};

/**
 * Triggers a browser download of an ExcelJS workbook as an `.xlsx` file.
 */
export const downloadExcelWorkbook = async (
    workbook: ExcelJS.Workbook,
    filename: string,
): Promise<void> => {
    const buffer = await workbook.xlsx.writeBuffer();
    const blob = new Blob([buffer as BlobPart], {
        type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    });
    downloadBlob(blob, filename);
};
