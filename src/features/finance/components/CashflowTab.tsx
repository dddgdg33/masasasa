import React from 'react';
import { ModernStatCard } from '../../../components/modernize/ModernStatCard';
import InteractiveCashflowChart, { ChartDataPoint, DecisionInsight } from '../../../shared/ui/InteractiveCashflowChart';
import { AnalyticsChartCard } from '../../../shared/ui/AnalyticsChartCard';
import { formatCurrency } from '../../../utils/currency';
import { DollarSignIcon, TrendingUpIcon, TrendingDownIcon } from '../../../constants';
import { Calendar, Shield } from 'lucide-react';
import CategoryBarChart from './CategoryBarChart';

interface CashflowMetrics {
    runway: string;
    avgIncome: number;
    avgExpense: number;
    burnRate: number;
}

interface CashflowTabProps {
    cashflowMetrics: CashflowMetrics;
    filteredSummary: { net: number };
    cashflowChartData: ChartDataPoint[];
    expenseDonutData: any[];
    incomeDonutData?: any[];
    decisionInsights?: DecisionInsight;
    projectionMonths?: number;
    onProjectionMonthsChange?: (months: number) => void;
}

const CashflowTab: React.FC<CashflowTabProps> = ({
    cashflowMetrics,
    filteredSummary,
    cashflowChartData,
    expenseDonutData,
    incomeDonutData = [],
    decisionInsights,
    projectionMonths = 6,
    onProjectionMonthsChange
}) => {
    return (
        <div className="space-y-6">
            {/* Top Stat Cards */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-2 sm:gap-4 md:gap-5">
                <ModernStatCard
                    icon={<Shield className="w-5 h-5" />}
                    title="Perkiraan Daya Tahan Kas"
                    value={cashflowMetrics.runway}
                    subtitle={`Defisit bersih per bulan · 6 bulan terakhir: ${formatCurrency(cashflowMetrics.burnRate)}`}
                    iconColorVariant="warning"
                    compactOnMobile
                />
                <ModernStatCard
                    icon={<DollarSignIcon className="w-5 h-5" />}
                    title="Selisih Pemasukan & Pengeluaran"
                    value={formatCurrency(filteredSummary.net)}
                    valueClassName={filteredSummary.net >= 0 ? '!text-[#166534]' : '!text-[#DC2626]'}
                    subtitle="Berdasarkan transaksi dan filter yang dipilih"
                    iconColorVariant="primary"
                    compactOnMobile
                />
                <ModernStatCard
                    icon={<TrendingUpIcon className="w-5 h-5" />}
                    title="Rata-rata Pemasukan"
                    value={formatCurrency(cashflowMetrics.avgIncome)}
                    valueClassName="!text-[#166534]"
                    subtitle="Rata-rata historis per bulan"
                    iconColorVariant="success"
                    compactOnMobile
                />
                <ModernStatCard
                    icon={<TrendingDownIcon className="w-5 h-5" />}
                    title="Rata-rata Pengeluaran"
                    value={formatCurrency(cashflowMetrics.avgExpense)}
                    valueClassName="!text-[#DC2626]"
                    subtitle="Rata-rata operasional bulanan"
                    iconColorVariant="error"
                    compactOnMobile
                />
            </div>

            {/* Main Interactive Cashflow & Projection Chart */}
            <div className="bg-white p-3 sm:p-5 md:p-6 rounded-2xl shadow-[0_9px_17.5px_rgba(0,0,0,0.05)] border border-[#EAEFF4]">
                <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
                    <div>
                        <h4 className="text-sm sm:text-base md:text-lg font-bold text-[#2A3547] flex items-center gap-2">
                            Grafik Arus Kas dan Perkiraan Saldo
                        </h4>
                        <p className="text-xs text-[#5A6A85] mt-0.5">
                            Bagian garis putus-putus menunjukkan perkiraan, termasuk sisa pembayaran acara yang akan datang.
                        </p>
                    </div>
                </div>

                <InteractiveCashflowChart
                    data={cashflowChartData}
                    projectionMonths={projectionMonths}
                    onProjectionMonthsChange={onProjectionMonthsChange}
                    decisionInsights={decisionInsights}
                    showControls={true}
                />
            </div>

            {/* Category Analytics Distribution Charts: Income and Expense */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                <AnalyticsChartCard title="Distribusi Pemasukan per Kategori">
                    <CategoryBarChart data={incomeDonutData} />
                </AnalyticsChartCard>
                <AnalyticsChartCard title="Distribusi Pengeluaran per Kategori">
                    <CategoryBarChart data={expenseDonutData} />
                </AnalyticsChartCard>
            </div>

            {/* Monthly Cashflow Data Table */}
            <div className="bg-white p-3 sm:p-5 md:p-6 rounded-2xl shadow-[0_9px_17.5px_rgba(0,0,0,0.05)] border border-[#EAEFF4]">
                <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
                    <div>
                        <h4 className="text-sm font-bold text-[#2A3547]">
                            Ringkasan Arus Kas Bulanan
                        </h4>
                        <p className="text-xs text-[#5A6A85] mt-0.5">
                            Bulan aktual memakai transaksi tercatat. Bulan perkiraan adalah estimasi, bukan angka pasti.
                        </p>
                        <p className="mt-2 rounded-lg bg-blue-50 px-3 py-2 text-[11px] leading-relaxed text-blue-900">
                            <strong>Selisih bulan ini</strong> = pemasukan − pengeluaran. <strong>Perkiraan saldo akhir</strong> = saldo bulan sebelumnya + selisih bulan ini.
                        </p>
                    </div>
                </div>
                <div className="space-y-2 md:hidden">
                    {cashflowChartData.length === 0 ? (
                        <p className="rounded-xl border border-[#EAEFF4] bg-[#F4F6F9] px-3 py-6 text-center text-xs text-[#5A6A85]">
                            Belum ada data arus kas.
                        </p>
                    ) : cashflowChartData.map(d => {
                        const netVal = d.income - d.expense;
                        return (
                            <div
                                key={d.label}
                                className={`rounded-xl border p-3 ${d.isProjected ? 'border-brand-accent/30 bg-brand-accent/5' : 'border-[#EAEFF4] bg-white'}`}
                            >
                                <div className="flex items-center justify-between gap-2">
                                    <p className="text-xs font-bold text-[#2A3547]">{d.label}</p>
                                    <span className={`inline-flex shrink-0 items-center gap-1 rounded-full px-2 py-0.5 text-[9px] font-bold ${d.isProjected ? 'bg-brand-accent text-white' : 'bg-[#F4F6F9] text-[#5A6A85]'}`}>
                                        {d.isProjected ? 'Perkiraan' : 'Aktual'}
                                    </span>
                                </div>
                                <dl className="mt-2 grid grid-cols-2 gap-x-3 gap-y-1 text-[10px]">
                                    <div className="flex items-center justify-between gap-1">
                                        <dt className="text-[#5A6A85]">Masuk</dt>
                                        <dd className="font-bold text-[#166534]">{formatCurrency(d.income)}</dd>
                                    </div>
                                    <div className="flex items-center justify-between gap-1">
                                        <dt className="text-[#5A6A85]">Keluar</dt>
                                        <dd className="font-bold text-[#DC2626]">{formatCurrency(d.expense)}</dd>
                                    </div>
                                    <div className="flex items-center justify-between gap-1">
                                        <dt className="text-[#5A6A85]">Selisih</dt>
                                        <dd className={`font-bold ${netVal >= 0 ? 'text-[#166534]' : 'text-[#DC2626]'}`}>
                                            {netVal >= 0 ? '+' : ''}{formatCurrency(netVal)}
                                        </dd>
                                    </div>
                                    <div className="flex items-center justify-between gap-1">
                                        <dt className="text-[#5A6A85]">Saldo akhir</dt>
                                        <dd className="font-bold text-[#2A3547]">{formatCurrency(d.balance)}</dd>
                                    </div>
                                </dl>
                                {d.isProjected && Boolean(d.projectedReceivables) && (
                                    <p className="mt-1 text-[10px] text-brand-accent">
                                        Sisa pembayaran acara: {formatCurrency(d.projectedReceivables || 0)}
                                    </p>
                                )}
                            </div>
                        );
                    })}
                </div>

                <div className="hidden min-w-0 w-full overflow-x-auto max-h-96 md:block">
                    <table className="w-full text-xs lg:text-sm">
                        <thead className="text-xs text-[#5A6A85] uppercase bg-[#F4F6F9]/80 border-b border-[#EAEFF4] sticky top-0 z-10">
                            <tr className="text-[#5A6A85]">
                                <th className="p-3 font-bold text-center w-12">{'No'}</th>
                                <th className="p-3 font-bold text-left">{'Periode'}</th>
                                <th className="p-3 font-bold text-center">{'Tipe'}</th>
                                <th className="p-3 font-bold text-right">{'Pemasukan'}</th>
                                <th className="p-3 font-bold text-right">{'Pengeluaran'}</th>
                                <th className="p-3 font-bold text-right">{'Selisih Bulan Ini'}</th>
                                <th className="p-3 font-bold text-right">{'Perkiraan Saldo Akhir'}</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-[#EAEFF4]">
                            {cashflowChartData.map((d, index) => {
                                const netVal = d.income - d.expense;
                                return (
                                    <tr
                                        key={d.label}
                                        className={`transition-colors ${
                                            d.isProjected
                                                ? 'bg-brand-accent/5 hover:bg-brand-accent/10'
                                                : 'hover:bg-[#F4F6F9]/60'
                                        }`}
                                    >
                                        <td className="p-3 text-center text-[#5A6A85] font-bold">{index + 1}</td>
                                        <td className="p-3 font-bold text-[#2A3547]">
                                            {d.label}
                                            {d.isProjected && Boolean(d.projectedReceivables) && (
                                                <span className="block text-[10px] font-normal text-brand-accent">
                                                    (Sisa pembayaran acara: {formatCurrency(d.projectedReceivables || 0)})
                                                </span>
                                            )}
                                        </td>
                                        <td className="p-3 text-center">
                                            {d.isProjected ? (
                                                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-brand-accent text-white">
                                                    <Calendar className="w-2.5 h-2.5" />
                                                    Perkiraan
                                                </span>
                                            ) : (
                                                <span className="inline-block px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#F4F6F9] text-[#5A6A85]">
                                                    Aktual
                                                </span>
                                            )}
                                        </td>
                                        <td className="p-3 text-right font-semibold text-[#166534]">{formatCurrency(d.income)}</td>
                                        <td className="p-3 text-right font-semibold text-[#DC2626]">{formatCurrency(d.expense)}</td>
                                        <td className={`p-3 text-right font-bold ${netVal >= 0 ? 'text-[#166534]' : 'text-[#DC2626]'}`}>
                                            {netVal >= 0 ? '+' : ''}{formatCurrency(netVal)}
                                        </td>
                                        <td className="p-3 text-right font-bold text-[#2A3547]">{formatCurrency(d.balance)}</td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                    {cashflowChartData.length === 0 && (
                        <p className="py-8 text-center text-xs text-[#5A6A85]">Belum ada data arus kas.</p>
                    )}
                </div>
            </div>
        </div>
    );
};

export default CashflowTab;
