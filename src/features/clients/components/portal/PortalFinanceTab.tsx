import React from 'react';
import { Project, Transaction, TransactionType } from '../../../../types';
import { formatDisplayCurrency, formatPortalDate, PortalViewingDocument } from './portalUtils';

export const PortalFinanceTab: React.FC<{
  projects: Project[];
  transactions: Transaction[];
  onViewDocument: (doc: PortalViewingDocument) => void;
}> = ({ projects = [], transactions = [], onViewDocument }) => (
  <div className="space-y-5">
    {(projects || []).map((project, i) => {
      const txs = (transactions || []).filter(t => t.projectId === project.id && t.type === TransactionType.INCOME);
      const paidPct = project.totalCost > 0 ? Math.min(100, Math.round((project.amountPaid / project.totalCost) * 100)) : 0;

      return (
        <div key={project.id} className="portal-card rounded-3xl p-5 sm:p-6 portal-animate" style={{ animationDelay: `${i * 80}ms` }}>
          <div className="flex items-center justify-between mb-5">
            <div>
              <p className="text-sm font-black text-slate-800">{project.projectName}</p>
              <p className="text-xs text-slate-500">{formatPortalDate(project.date)}</p>
            </div>
            <button
              onClick={() => onViewDocument({ type: 'invoice', project, data: project })}
              className="inline-flex items-center gap-1.5 px-4 py-2 bg-zinc-900 text-white rounded-xl text-xs font-black shadow-sm hover:scale-105 active:scale-95 transition-all"
            >
              Invoice
            </button>
          </div>

          {/* Payment summary */}
          <div className="mb-4">
            <div className="flex justify-between text-[10px] font-bold text-zinc-500 mb-1.5">
              <span>Progres Pembayaran</span>
              <span className="text-zinc-700">{paidPct}%</span>
            </div>
            <div className="h-2 w-full bg-zinc-100 rounded-full overflow-hidden border border-zinc-200">
              <div className="h-full progress-bar rounded-full transition-all duration-700" style={{ width: `${paidPct}%` }} />
            </div>
            <div className="flex gap-3 mt-3">
              <div className="flex-1 bg-zinc-50 border border-zinc-200 rounded-xl p-2.5 text-center">
                <p className="text-[9px] font-black uppercase tracking-widest text-zinc-500">Terbayar</p>
                <p className="text-sm font-black text-zinc-900 mt-0.5">{formatDisplayCurrency(project.amountPaid)}</p>
              </div>
              <div className="flex-1 bg-zinc-50 border border-zinc-200 rounded-xl p-2.5 text-center">
                <p className="text-[9px] font-black uppercase tracking-widest text-zinc-500">Sisa</p>
                <p className="text-sm font-black text-zinc-900 mt-0.5">{formatDisplayCurrency(project.totalCost - project.amountPaid)}</p>
              </div>
            </div>
          </div>

          {/* Transactions */}
          <div>
            <p className="text-[9px] font-black uppercase tracking-widest text-zinc-400 mb-3">Riwayat Pembayaran</p>
            <div className="space-y-2">
              {txs.length > 0 ? txs.map(tx => (
                <div key={tx.id} className="flex items-center gap-3 p-3 bg-white rounded-2xl border border-zinc-100 hover:shadow-sm transition-all group">
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-bold text-zinc-700 truncate">{tx.description}</p>
                    <p className="text-[10px] text-zinc-400 mt-0.5">{formatPortalDate(tx.date)}</p>
                  </div>
                  <div className="flex items-center gap-2 flex-shrink-0">
                    <p className="text-sm font-black text-zinc-900">{formatDisplayCurrency(tx.amount)}</p>
                    <button onClick={() => onViewDocument({ type: 'receipt', project, data: tx })} className="px-2.5 py-1 rounded-lg text-[10px] font-bold text-zinc-600 bg-zinc-100 hover:bg-zinc-200 transition-all">
                      Kwitansi
                    </button>
                  </div>
                </div>
              )) : (
                <div className="py-8 text-center bg-zinc-50 rounded-2xl border border-dashed border-zinc-200">
                  <p className="text-sm font-bold text-zinc-400">Belum ada pembayaran tercatat</p>
                </div>
              )}
            </div>
          </div>
        </div>
      );
    })}
  </div>
);
