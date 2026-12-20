import React, { useMemo, useState } from 'react';
import { Project, Transaction, TransactionType } from '../../../types';
import { formatCurrency } from '../../../utils/currency';

type ChartViewMode = 'monthly' | 'yearly' | 'projection';

interface IncomeChartWidgetProps {
    transactions: Transaction[];
    projects?: Project[];
}

const VIEW_MODES: { id: ChartViewMode; label: string }[] = [
    { id: 'monthly', label: 'Bulanan' },
    { id: 'yearly', label: 'Tahunan' },
    { id: 'projection', label: 'Proyeksi Kas' },
];

export const IncomeChartWidget: React.FC<IncomeChartWidgetProps> = ({ transactions, projects = [] }) => {
    const [chartView, setChartView] = useState<ChartViewMode>('monthly');

    const chartData = useMemo(() => {
        const currentYear = new Date().getFullYear();
        if (chartView === 'yearly') {
            const totals: Record<string, { income: number; expense: number }> = {};
            transactions.forEach(t => {
                const year = new Date(t.date).getFullYear().toString();
                if (!totals[year]) totals[year] = { income: 0, expense: 0 };
                if (t.type === TransactionType.INCOME) totals[year].income += t.amount;
                else totals[year].expense += t.amount;
            });
            return Object.entries(totals)
                .sort(([yearA], [yearB]) => parseInt(yearA, 10) - parseInt(yearB, 10))
                .map(([year, values]) => ({ name: year, isProjected: false, projectedReceivables: 0, ...values }));
        }

        if (chartView === 'projection') {
            const monthlyTotals: Record<string, { income: number; expense: number }> = {};
            transactions.forEach(t => {
                const d = new Date(t.date);
                const key = `${d.getFullYear()}-${d.getMonth()}`;
                if (!monthlyTotals[key]) monthlyTotals[key] = { income: 0, expense: 0 };
                if (t.type === TransactionType.INCOME) monthlyTotals[key].income += t.amount;
                else if (t.type === TransactionType.EXPENSE) monthlyTotals[key].expense += t.amount;
            });
            const histValues = Object.values(monthlyTotals);
            const avgIncome = histValues.length > 0
                ? Math.round(histValues.reduce((s, v) => s + v.income, 0) / histValues.length)
                : 0;
            const avgExpense = histValues.length > 0
                ? Math.round(histValues.reduce((s, v) => s + v.expense, 0) / histValues.length)
                : 0;

            const now = new Date();
            const projList = [];
            for (let i = 0; i < 6; i++) {
                const target = new Date(now.getFullYear(), now.getMonth() + i, 1);
                const targetYear = target.getFullYear();
                const targetMonth = target.getMonth();
                const monthName = target.toLocaleString('id-ID', { month: 'short', year: '2-digit' });

                const monthProjects = projects.filter(p => {
                    const pDate = new Date(p.date || p.deadlineDate || '');
                    return !isNaN(pDate.getTime()) &&
                        pDate.getFullYear() === targetYear &&
                        pDate.getMonth() === targetMonth;
                });
                const receivables = monthProjects.reduce((sum, p) => {
                    const cost = Number(p.totalCost) || 0;
                    const paid = Number(p.amountPaid) || 0;
                    return sum + Math.max(0, cost - paid);
                }, 0);

                projList.push({
                    name: `${monthName}${i === 0 ? ' (Kini)' : ''}`,
                    income: avgIncome + receivables,
                    expense: avgExpense,
                    isProjected: true,
                    projectedReceivables: receivables,
                });
            }
            return projList;
        }

        const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
        const data = months.map(month => ({ name: month, income: 0, expense: 0, isProjected: false, projectedReceivables: 0 }));
        transactions.forEach(t => {
            const d = new Date(t.date);
            if (d.getFullYear() === currentYear) {
                const m = d.getMonth();
                if (t.type === TransactionType.INCOME) data[m].income += t.amount;
                else data[m].expense += t.amount;
            }
        });
        return data;
    }, [transactions, projects, chartView]);

    const maxVal = Math.max(...chartData.map(d => Math.max(d.income, d.expense)), 1);

    return (
        <div className="bg-white p-5 md:p-6 rounded-2xl border border-[#EAEFF4] shadow-[0_9px_17.5px_rgba(0,0,0,0.05)] h-full">
            <div className="flex flex-wrap justify-between items-center gap-3 mb-6">
                <div>
                    <h3 className="font-bold text-lg text-[#2A3547] flex items-center gap-2">
                        Analisis Keuangan
                        {chartView === 'projection' && (
                            <span className="text-[11px] font-bold px-2 py-0.5 rounded-full grad-brand text-white">
                                Proyeksi 6 Bln
                            </span>
                        )}
                    </h3>
                    <div className="flex flex-wrap items-center gap-4 mt-1">
                        <div className="flex items-center gap-1.5">
                            <div className="w-2.5 h-2.5 rounded-full bg-green-600"></div>
                            <span className="text-[11px] text-[#5A6A85] uppercase font-bold tracking-tight">
                                {chartView === 'projection' ? 'Est. Masuk (+Piutang)' : 'Pemasukan'}
                            </span>
                        </div>
                        <div className="flex items-center gap-1.5">
                            <div className="w-2.5 h-2.5 rounded-full bg-red-600"></div>
                            <span className="text-[11px] text-[#5A6A85] uppercase font-bold tracking-tight">
                                {chartView === 'projection' ? 'Est. Pengeluaran' : 'Pengeluaran'}
                            </span>
                        </div>
                    </div>
                </div>
                <div className="p-1 bg-[#F4F6F9] rounded-xl flex items-center h-fit border border-[#EAEFF4]">
                    {VIEW_MODES.map(view => (
                        <button
                            key={view.id}
                            onClick={() => setChartView(view.id)}
                            className={`px-4 py-3 sm:px-3 sm:py-1.5 text-sm sm:text-xs font-bold rounded-lg transition-all ${chartView === view.id ? 'bg-brand-accent text-white shadow-xs' : 'text-[#5A6A85] hover:text-[#2A3547]'}`}
                        >
                            {view.label}
                        </button>
                    ))}
                </div>
            </div>
            <div className="h-56 flex justify-between items-end gap-3 mt-4">
                {chartData.map(item => (
                    <div key={item.name} className="flex-1 flex flex-col items-center justify-end h-full group relative">
                        <div className="absolute -top-16 left-1/2 -translate-x-1/2 hidden group-hover:flex flex-col items-center z-20">
                            <div className="bg-white border border-[#EAEFF4] shadow-xl p-2.5 rounded-xl text-[10px] whitespace-nowrap">
                                <p className="text-[#2A3547] font-bold border-b border-[#EAEFF4] pb-1">
                                    {item.name} {item.isProjected ? '(Proyeksi)' : ''}
                                </p>
                                <p className="text-[#166534] font-bold mt-1">In: {formatCurrency(item.income)}</p>
                                {Boolean(item.projectedReceivables) && (
                                    <p className="text-brand-accent font-semibold pl-2">↳ Piutang: {formatCurrency(item.projectedReceivables || 0)}</p>
                                )}
                                <p className="text-[#DC2626] font-bold">Out: {formatCurrency(item.expense)}</p>
                                <p className={`font-bold mt-0.5 pt-0.5 border-t border-[#EAEFF4] ${(item.income - item.expense) >= 0 ? 'text-[#166534]' : 'text-[#DC2626]'}`}>
                                    Net: {(item.income - item.expense) >= 0 ? '+' : ''}{formatCurrency(item.income - item.expense)}
                                </p>
                            </div>
                            <div className="w-2 h-2 bg-white border-r border-b border-[#EAEFF4] rotate-45 -mt-1"></div>
                        </div>
                        <div className="w-full flex items-end gap-1 h-full">
                            <div
                                className={`flex-1 rounded-t-md transition-all duration-300 ${
                                    item.isProjected
                                        ? 'bg-white border-t-2 border-x-2 border-dashed border-green-600 group-hover:bg-green-600'
                                        : 'bg-green-600 group-hover:bg-green-700'
                                }`}
                                style={{ height: `${(item.income / maxVal) * 100}%` }}
                            ></div>
                            <div
                                className={`flex-1 rounded-t-md transition-all duration-300 ${
                                    item.isProjected
                                        ? 'bg-white border-t-2 border-x-2 border-dashed border-red-600 group-hover:bg-red-600'
                                        : 'bg-red-600 group-hover:bg-red-700'
                                }`}
                                style={{ height: `${(item.expense / maxVal) * 100}%` }}
                            ></div>
                        </div>
                        <span className={`text-[10px] font-bold mt-3 uppercase tracking-tighter truncate max-w-full ${item.isProjected ? 'text-brand-accent' : 'text-[#5A6A85]'}`}>
                            {item.name}
                        </span>
                    </div>
                ))}
            </div>
        </div>
    );
};
