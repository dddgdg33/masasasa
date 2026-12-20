import React, { Fragment } from 'react';
import { Transaction } from '../../../../types';
import { formatCurrency } from '../../utils/clientHelpers';

export interface ProjectLedgerRow {
    id: string;
    date: string;
    direction: 'Masuk' | 'Keluar';
    title: string;
    category: string;
    amount: number;
    receiptTransaction: Transaction;
    settled: boolean;
}

export interface ProjectLedgerGroup {
    key: string;
    direction: 'Masuk' | 'Keluar';
    category: string;
    rows: ProjectLedgerRow[];
}

interface ClientDetailLedgerTableProps {
    projectLedgerRows: ProjectLedgerRow[];
    ledgerGroups: ProjectLedgerGroup[];
    totalClientIncome: number;
    totalEventExpenses: number;
    netProfit: number;
    onViewReceipt: (transaction: Transaction) => void;
}

export const ClientDetailLedgerTable: React.FC<ClientDetailLedgerTableProps> = ({
    projectLedgerRows,
    ledgerGroups,
    totalClientIncome,
    totalEventExpenses,
    netProfit,
    onViewReceipt,
}) => (
    <div className="mt-3 overflow-hidden rounded-xl border border-brand-border bg-brand-surface">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-brand-border bg-brand-bg/60 px-3 py-2.5">
            <div>
                <h5 className="text-xs font-bold text-brand-text-primary sm:text-sm">Rincian Pemasukan &amp; Pengeluaran</h5>
                <p className="text-[10px] text-brand-text-secondary">{projectLedgerRows.length} transaksi · Klien &amp; Biaya</p>
            </div>
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[10px]">
                <span className="text-brand-text-secondary">
                    Masuk <span className="font-bold text-emerald-700">{formatCurrency(totalClientIncome)}</span>
                </span>
                <span className="text-brand-text-secondary">
                    Keluar <span className="font-bold text-red-600">{formatCurrency(totalEventExpenses)}</span>
                </span>
            </div>
        </div>
        {projectLedgerRows.length === 0 ? (
            <p className="px-3 py-5 text-center text-xs text-brand-text-secondary">Belum ada transaksi untuk proyek ini.</p>
        ) : (
            <>
                <div className="hidden overflow-x-auto sm:block">
                    <table className="w-full min-w-[680px] text-left text-xs">
                        <thead>
                            <tr className="border-b border-brand-border bg-brand-bg/40 text-[10px] font-bold uppercase tracking-wide text-brand-text-secondary">
                                <th className="px-3 py-2">Tanggal</th>
                                <th className="px-3 py-2">Tipe</th>
                                <th className="px-3 py-2">Keterangan</th>
                                <th className="px-3 py-2">Kategori</th>
                                <th className="px-3 py-2 text-right">Jumlah</th>
                                <th className="px-3 py-2 text-right">Bukti / Aksi</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-brand-border">
                            {ledgerGroups.map(group => (
                                <Fragment key={group.key}>
                                    <tr className="bg-slate-100">
                                        <td colSpan={5} className="px-3 py-1.5 text-[10px] font-bold uppercase tracking-wide text-slate-700">
                                            {group.direction === 'Masuk' ? 'Pembayaran Masuk' : 'Pengeluaran'} · {group.category}
                                        </td>
                                        <td className="px-3 py-1.5" />
                                    </tr>
                                    {group.rows.map(row => {
                                        const receiptTransaction = row.receiptTransaction;
                                        return (
                                            <tr key={row.id} className="align-middle hover:bg-brand-bg/30">
                                                <td className="whitespace-nowrap px-3 py-2 text-brand-text-secondary">
                                                    {new Date(row.date).toLocaleDateString('id-ID')}
                                                </td>
                                                <td className="px-3 py-2">
                                                    <span className={`inline-flex rounded-full px-2 py-0.5 text-[9px] font-bold ${row.direction === 'Masuk' ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-600'}`}>
                                                        {row.direction}
                                                    </span>
                                                </td>
                                                <td className="px-3 py-2 font-semibold text-brand-text-primary">{row.title}</td>
                                                <td className="px-3 py-2 text-brand-text-secondary">{row.category}</td>
                                                <td className={`whitespace-nowrap px-3 py-2 text-right font-bold ${row.direction === 'Masuk' ? 'text-emerald-700' : 'text-red-600'}`}>
                                                    {row.direction === 'Masuk' ? '+' : '−'}&nbsp;{formatCurrency(row.amount)}
                                                </td>
                                                <td className="px-3 py-2">
                                                    <div className="flex items-center justify-end gap-1.5">
                                                        {receiptTransaction && (
                                                            <button
                                                                type="button"
                                                                onClick={() => onViewReceipt(receiptTransaction)}
                                                                className="inline-flex items-center rounded-md border border-brand-border px-2 py-1 text-[10px] font-semibold text-brand-text-secondary hover:border-brand-accent/40 hover:bg-brand-accent/10 hover:text-brand-accent"
                                                                title="Lihat bukti transaksi"
                                                                aria-label={`Lihat bukti ${row.title}`}
                                                            >
                                                                Lihat
                                                            </button>
                                                        )}
                                                    </div>
                                                </td>
                                            </tr>
                                        );
                                    })}
                                </Fragment>
                            ))}
                        </tbody>
                        <tfoot>
                            <tr className="border-t border-brand-border bg-brand-bg/60">
                                <td colSpan={4} className="px-3 py-1.5 text-right text-[10px] font-bold text-brand-text-secondary">
                                    Total pemasukan (pembayaran klien)
                                </td>
                                <td className="whitespace-nowrap px-3 py-1.5 text-right text-[11px] font-bold text-emerald-700">
                                    {formatCurrency(totalClientIncome)}
                                </td>
                                <td />
                            </tr>
                            <tr className="border-t border-brand-border bg-brand-bg/60">
                                <td colSpan={4} className="px-3 py-1.5 text-right text-[10px] font-bold text-brand-text-secondary">
                                    Total pengeluaran (biaya acara)
                                </td>
                                <td className="whitespace-nowrap px-3 py-1.5 text-right text-[11px] font-bold text-red-600">
                                    {formatCurrency(totalEventExpenses)}
                                </td>
                                <td />
                            </tr>
                            <tr className="border-t-2 border-brand-border bg-brand-bg">
                                <td colSpan={4} className="px-3 py-2.5 text-right text-[11px] font-bold uppercase tracking-wide text-brand-text-primary">
                                    Laba bersih
                                </td>
                                <td className={`whitespace-nowrap px-3 py-2.5 text-right text-sm font-black ${netProfit >= 0 ? 'text-emerald-700' : 'text-red-600'}`}>
                                    {formatCurrency(netProfit)}
                                </td>
                                <td />
                            </tr>
                        </tfoot>
                    </table>
                </div>

                <div className="space-y-2 px-2 py-2 sm:hidden">
                    {ledgerGroups.map(group => (
                        <section key={`mobile-${group.key}`} className="space-y-1.5">
                            <h6 className="rounded-lg bg-slate-100 px-2 py-1 text-[9px] font-bold uppercase tracking-wide text-slate-700 break-words">
                                {group.direction === 'Masuk' ? 'Pembayaran Masuk' : 'Pengeluaran'} · {group.category}
                            </h6>
                            {group.rows.map(row => (
                                <article key={`mobile-${row.id}`} className="min-w-0 rounded-lg border border-brand-border bg-white p-2.5">
                                    <div className="flex min-w-0 items-start justify-between gap-1.5">
                                        <div className="min-w-0 flex-1">
                                            <div className="flex flex-wrap items-center gap-1.5">
                                                <span className="text-[10px] text-brand-text-secondary">
                                                    {new Date(row.date).toLocaleDateString('id-ID')}
                                                </span>
                                                <span className={`inline-flex rounded-full px-2 py-0.5 text-[9px] font-bold ${row.direction === 'Masuk' ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-600'}`}>
                                                    {row.direction}
                                                </span>
                                            </div>
                                            <p className="mt-0.5 break-words text-[11px] font-semibold leading-tight text-brand-text-primary">{row.title}</p>
                                            <p className="mt-0.5 break-words text-[9px] leading-tight text-brand-text-secondary">{row.category}</p>
                                        </div>
                                        <span className={`max-w-[45%] shrink-0 break-words text-right text-[11px] font-bold ${row.direction === 'Masuk' ? 'text-emerald-700' : 'text-red-600'}`}>
                                            {row.direction === 'Masuk' ? '+' : '−'} {formatCurrency(row.amount)}
                                        </span>
                                    </div>
                                </article>
                            ))}
                        </section>
                    ))}
                    <div className="space-y-1 rounded-lg border border-brand-border bg-brand-bg/60 p-2.5 text-[9px]">
                        <div className="flex justify-between gap-3">
                            <span className="text-brand-text-secondary">Total pemasukan (pembayaran klien)</span>
                            <span className="shrink-0 font-bold text-emerald-700">{formatCurrency(totalClientIncome)}</span>
                        </div>
                        <div className="flex justify-between gap-3">
                            <span className="text-brand-text-secondary">Total pengeluaran (biaya acara)</span>
                            <span className="shrink-0 font-bold text-red-600">{formatCurrency(totalEventExpenses)}</span>
                        </div>
                        <div className="flex justify-between gap-3 border-t border-brand-border pt-1.5 font-bold">
                            <span className="text-brand-text-primary">Laba bersih</span>
                            <span className={`shrink-0 ${netProfit >= 0 ? 'text-emerald-700' : 'text-red-600'}`}>{formatCurrency(netProfit)}</span>
                        </div>
                    </div>
                </div>
            </>
        )}
    </div>
);
