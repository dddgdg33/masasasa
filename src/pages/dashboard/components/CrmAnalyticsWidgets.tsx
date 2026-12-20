import React, { useMemo } from 'react';
import {
    ClientFeedback,
    Lead,
    LeadStatus,
    Project,
    Transaction,
    TransactionType,
    ViewType,
} from '../../../types';
import { DollarSignIcon, StarIcon, TrendingUpIcon } from '../../../constants';
import { formatCurrency } from '../../../utils/currency';

export const LatestLeadsWidget: React.FC<{
    leads: Lead[];
    handleNavigation: (view: ViewType) => void;
}> = ({ leads, handleNavigation }) => {
    const latestLeads = [...leads]
        .sort((a, b) => new Date(b.createdAt || b.date).getTime() - new Date(a.createdAt || a.date).getTime())
        .slice(0, 5);
    const statusColors: Record<LeadStatus, string> = {
        [LeadStatus.DISCUSSION]: 'bg-blue-100 text-blue-800',
        [LeadStatus.FOLLOW_UP]: 'bg-amber-100 text-amber-800',
        [LeadStatus.CONVERTED]: 'bg-emerald-100 text-emerald-800',
        [LeadStatus.REJECTED]: 'bg-rose-100 text-rose-800',
    };

    return (
        <div className="bg-white p-5 md:p-6 rounded-2xl border border-[#EAEFF4] shadow-[0_9px_17.5px_rgba(0,0,0,0.05)] h-full">
            <div className="mb-4 flex items-center justify-between gap-3">
                <h3 className="font-bold text-lg text-[#2A3547]">Prospek Terbaru</h3>
                <button
                    onClick={() => handleNavigation(ViewType['Calon Pengantin'])}
                    className="shrink-0 rounded-lg px-2 py-1 text-sm font-semibold text-brand-accent hover:bg-brand-accent/10"
                >
                    Semua &rarr;
                </button>
            </div>
            <div className="space-y-3">
                {latestLeads.map(lead => (
                    <div key={lead.id} className="flex items-center justify-between gap-3 rounded-xl border border-[#EAEFF4] bg-[#F8FAFC] p-3">
                        <div className="min-w-0">
                            <p className="truncate text-sm font-bold text-[#2A3547]">{lead.name}</p>
                            <p className="mt-0.5 text-xs text-[#5A6A85]">
                                {new Date(lead.date).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })} · {lead.contactChannel}
                            </p>
                        </div>
                        <span className={`shrink-0 rounded-full px-2 py-1 text-[10px] font-bold ${statusColors[lead.status] || 'bg-slate-100 text-slate-700'}`}>
                            {lead.status}
                        </span>
                    </div>
                ))}
                {latestLeads.length === 0 && <p className="py-8 text-center text-sm text-[#5A6A85]">Belum ada prospek.</p>}
            </div>
        </div>
    );
};

export const ClientSatisfactionWidget: React.FC<{
    feedback: ClientFeedback[];
    handleNavigation: (view: ViewType) => void;
}> = ({ feedback, handleNavigation }) => {
    const totalFeedback = feedback.length;
    const avgRating = totalFeedback > 0 ? feedback.reduce((sum, f) => sum + f.rating, 0) / totalFeedback : 0;
    const StarRatingDisplay = ({ rating }: { rating: number }) => (
        <div className="flex items-center">
            {[1, 2, 3, 4, 5].map(star => (
                <StarIcon key={star} className={`w-5 h-5 ${star <= rating ? 'text-amber-500 fill-current' : 'text-slate-200'}`} />
            ))}
        </div>
    );

    return (
        <div className="bg-white p-5 md:p-6 rounded-2xl border border-[#EAEFF4] shadow-[0_9px_17.5px_rgba(0,0,0,0.05)] h-full flex flex-col justify-between">
            <div>
                <h3 className="font-bold text-lg text-[#2A3547] mb-2">Kepuasan Pengantin</h3>
                <div className="flex items-baseline gap-2">
                    <p className="text-3xl font-extrabold text-[#2A3547]">{avgRating.toFixed(1)}</p>
                    <p className="text-[#5A6A85] font-semibold">/ 5.0</p>
                </div>
                <div className="my-3"><StarRatingDisplay rating={avgRating} /></div>
                <p className="text-xs text-[#5A6A85]">Berdasarkan {totalFeedback} ulasan kepuasan.</p>
            </div>
            <button
                onClick={() => handleNavigation(ViewType.CLIENT_REPORTS)}
                className="p-2 mt-4 text-sm font-semibold text-brand-accent hover:underline self-start rounded-lg hover:bg-brand-accent/10"
            >
                Lihat Laporan &rarr;
            </button>
        </div>
    );
};

export const PackageDistributionWidget: React.FC<{ projects: Project[] }> = ({ projects }) => {
    const distribution = useMemo(() => {
        const counts: Record<string, number> = {};
        projects.forEach(p => {
            counts[p.packageName] = (counts[p.packageName] || 0) + 1;
        });
        const total = projects.length || 1;
        return Object.entries(counts)
            .sort(([, a], [, b]) => b - a)
            .map(([name, count]) => ({ name, count, percentage: (count / total) * 100 }));
    }, [projects]);

    return (
        <div className="bg-white p-5 md:p-6 rounded-2xl border border-[#EAEFF4] shadow-[0_9px_17.5px_rgba(0,0,0,0.05)] h-full">
            <h3 className="font-bold text-lg text-[#2A3547] mb-4">Distribusi Paket</h3>
            <div className="space-y-4">
                {distribution.slice(0, 5).map((pkg, idx) => (
                    <div key={pkg.name}>
                        <div className="flex justify-between text-sm mb-1">
                            <span className="text-[#2A3547] font-semibold truncate">{pkg.name}</span>
                            <span className="text-[#5A6A85] font-bold">{pkg.count} ({pkg.percentage.toFixed(0)}%)</span>
                        </div>
                        <div className="w-full bg-[#F4F6F9] rounded-full h-2 overflow-hidden">
                            <div
                                className={`h-full rounded-full ${idx === 0 ? 'bg-blue-600' : 'bg-cyan-600'}`}
                                style={{ width: `${pkg.percentage}%` }}
                            ></div>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

export const ConversionFunnelWidget: React.FC<{ leads: Lead[] }> = ({ leads }) => {
    const total = leads.length || 1;
    const stats = [
        { label: 'Total Leads', count: leads.length, color: 'bg-blue-600' },
        { label: 'Diskusi', count: leads.filter(l => l.status === LeadStatus.DISCUSSION || l.status === LeadStatus.CONVERTED).length, color: 'bg-cyan-600' },
        { label: 'Converted', count: leads.filter(l => l.status === LeadStatus.CONVERTED).length, color: 'bg-green-600' },
    ];

    return (
        <div className="bg-white p-5 md:p-6 rounded-2xl border border-[#EAEFF4] shadow-[0_9px_17.5px_rgba(0,0,0,0.05)] h-full">
            <h3 className="font-bold text-lg text-[#2A3547] mb-6">Funnel Konversi</h3>
            <div className="flex flex-col items-center space-y-2">
                {stats.map((step, i) => {
                    const width = (step.count / total) * 100;
                    return (
                        <div key={step.label} className="w-full flex flex-col items-center">
                            <div
                                className={`${step.color} h-10 flex items-center justify-center text-white text-xs font-bold rounded-xl transition-all duration-500 shadow-2xs`}
                                style={{ width: `${Math.max(width, 30)}%` }}
                            >
                                {step.label}: {step.count}
                            </div>
                            {i < stats.length - 1 && <div className="w-px h-2 bg-[#EAEFF4]"></div>}
                        </div>
                    );
                })}
            </div>
        </div>
    );
};

export const LeadSourceWidget: React.FC<{ leads: Lead[] }> = ({ leads }) => {
    const sourceData = useMemo(() => {
        const counts: Record<string, number> = {};
        leads.forEach(l => {
            counts[l.contactChannel] = (counts[l.contactChannel] || 0) + 1;
        });
        const total = leads.length || 1;
        return Object.entries(counts)
            .sort(([, a], [, b]) => b - a)
            .map(([name, count]) => ({ name, count, percentage: (count / total) * 100 }));
    }, [leads]);

    const modernColors = ['#2563EB', '#0891B2', '#16A34A', '#EA580C', '#DB2777'];

    return (
        <div className="bg-white p-5 md:p-6 rounded-2xl border border-[#EAEFF4] shadow-[0_9px_17.5px_rgba(0,0,0,0.05)] h-full">
            <h3 className="font-bold text-lg text-[#2A3547] mb-4">Sumber Calon Pengantin</h3>
            <div className="grid grid-cols-1 gap-4">
                {sourceData.map((source, idx) => (
                    <div key={source.name} className="flex items-center gap-3">
                        <div className="flex-grow">
                            <div className="flex justify-between text-xs mb-1">
                                <span className="text-[#2A3547] font-semibold uppercase tracking-tight">{source.name}</span>
                                <span className="text-[#5A6A85] font-bold">{source.count}</span>
                            </div>
                            <div className="w-full bg-[#F4F6F9] rounded-full h-2 overflow-hidden">
                                <div
                                    className="h-full rounded-full transition-all duration-500"
                                    style={{
                                        width: `${source.percentage}%`,
                                        backgroundColor: modernColors[idx % modernColors.length],
                                    }}
                                ></div>
                            </div>
                        </div>
                        <span className="text-xs font-bold text-[#2A3547] w-10 text-right">{source.percentage.toFixed(0)}%</span>
                    </div>
                ))}
                {leads.length === 0 && <p className="text-center text-sm text-[#5A6A85] py-8">Belum ada data calon pengantin.</p>}
            </div>
        </div>
    );
};

export const BusinessHealthWidget: React.FC<{ transactions: Transaction[] }> = ({ transactions }) => {
    const stats = useMemo(() => {
        const now = new Date();
        const monthTransactions = transactions.filter(transaction => {
            const date = new Date(transaction.date);
            return date.getFullYear() === now.getFullYear() && date.getMonth() === now.getMonth();
        });
        const monthlyRevenue = monthTransactions
            .filter(t => t.type === TransactionType.INCOME)
            .reduce((sum, t) => sum + t.amount, 0);
        const monthlyExpense = monthTransactions
            .filter(t => t.type === TransactionType.EXPENSE)
            .reduce((sum, t) => sum + t.amount, 0);
        const margin = monthlyRevenue > 0 ? ((monthlyRevenue - monthlyExpense) / monthlyRevenue) * 100 : 0;

        return [
            { label: 'Pemasukan Bulan Ini', value: formatCurrency(monthlyRevenue), icon: <TrendingUpIcon className="w-4 h-4" />, iconBg: 'grad-green', iconColor: 'text-white', valueColor: 'text-green-700' },
            { label: 'Pengeluaran Bulan Ini', value: formatCurrency(monthlyExpense), icon: <DollarSignIcon className="w-4 h-4" />, iconBg: 'grad-orange', iconColor: 'text-white', valueColor: 'text-orange-700' },
            { label: 'Margin Bulan Ini', value: `${margin.toFixed(1)}%`, icon: <StarIcon className="w-4 h-4" />, iconBg: 'grad-brand', iconColor: 'text-white', valueColor: 'text-brand-accent' },
        ];
    }, [transactions]);

    return (
        <div className="bg-white p-5 md:p-6 rounded-2xl border border-[#EAEFF4] shadow-[0_9px_17.5px_rgba(0,0,0,0.05)] h-full">
            <h3 className="font-bold text-lg text-[#2A3547] mb-6">Ringkasan Performa Bisnis</h3>
            <div className="space-y-4">
                {stats.map(stat => (
                    <div key={stat.label} className="flex items-center justify-between p-3.5 bg-[#F4F6F9] rounded-xl border border-[#EAEFF4]">
                        <div className="flex items-center gap-3">
                            <div className={`p-2 rounded-lg ${stat.iconBg} ${stat.iconColor}`}>{stat.icon}</div>
                            <span className="text-sm font-semibold text-[#5A6A85]">{stat.label}</span>
                        </div>
                        <span className={`text-base font-extrabold ${stat.valueColor}`}>{stat.value}</span>
                    </div>
                ))}
            </div>
        </div>
    );
};
