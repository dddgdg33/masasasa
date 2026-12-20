import React, { useMemo } from 'react';
import {
    NavigationAction,
    Project,
    ProjectStatusConfig,
    Transaction,
    TransactionType,
    ViewType,
} from '../../../types';
import { DollarSignIcon, MapPinIcon } from '../../../constants';
import { formatCurrency } from '../../../utils/currency';

const getStatusClass = (status: string, config: ProjectStatusConfig[]) => {
    const statusConfig = config.find(c => c.name === status);
    const color = statusConfig ? statusConfig.color : '#64748b';
    const colorMap: Record<string, string> = {
        '#10b981': 'solid-green text-white',
        '#3b82f6': 'solid-blue text-white',
        '#8b5cf6': 'solid-purple text-white',
        '#f97316': 'solid-orange text-white',
        '#06b6d4': 'solid-cyan text-white',
        '#eab308': 'bg-amber-500 text-white',
        '#6366f1': 'solid-indigo text-white',
        '#ef4444': 'bg-red-600 text-white',
    };
    return colorMap[color] || 'bg-slate-500 text-white';
};

export const RecentTransactionsWidget: React.FC<{
    transactions: Transaction[];
    handleNavigation: (view: ViewType) => void;
}> = ({ transactions, handleNavigation }) => {
    const latestTransactions = [...transactions]
        .sort((a, b) => {
            const dateDifference = new Date(b.date).getTime() - new Date(a.date).getTime();
            if (dateDifference !== 0) return dateDifference;
            return new Date(b.createdAt || b.date).getTime() - new Date(a.createdAt || a.date).getTime();
        })
        .slice(0, 5);

    return (
        <div className="bg-white p-4 sm:p-5 md:p-6 rounded-2xl border border-[#EAEFF4] shadow-[0_9px_17.5px_rgba(0,0,0,0.05)] h-full">
            <div className="flex justify-between items-center mb-4">
                <h3 className="font-bold text-lg text-[#2A3547]">Transaksi Terbaru</h3>
                <button
                    onClick={() => handleNavigation(ViewType.FINANCE)}
                    className="p-2 text-sm font-semibold text-brand-accent hover:underline rounded-lg hover:bg-brand-accent/10"
                >
                    Lihat Semua &rarr;
                </button>
            </div>
            <div className="space-y-3.5">
                {latestTransactions.map(t => (
                    <div key={t.id} className="flex items-center gap-3.5">
                        <div className={`w-10 h-10 rounded-xl flex-shrink-0 flex items-center justify-center ${t.type === TransactionType.INCOME ? 'solid-green text-white' : 'bg-red-600 text-white'}`}>
                            <DollarSignIcon className="w-5 h-5" />
                        </div>
                        <div className="flex-grow overflow-hidden">
                            <p className="font-bold text-[#2A3547] truncate text-sm">{t.description}</p>
                            <p className="text-xs text-[#5A6A85]">{new Date(t.date).toLocaleDateString('id-ID', { day: 'numeric', month: 'short' })}</p>
                        </div>
                        <div className={`font-bold text-sm ${t.type === TransactionType.INCOME ? 'text-[#166534]' : 'text-[#DC2626]'}`}>
                            {t.type === TransactionType.INCOME ? '+' : '-'}{formatCurrency(t.amount)}
                        </div>
                    </div>
                ))}
                {latestTransactions.length === 0 && <p className="py-8 text-center text-sm text-[#5A6A85]">Belum ada transaksi.</p>}
            </div>
        </div>
    );
};

export const UpcomingCalendarWidget: React.FC<{
    projects: Project[];
    handleNavigation: (view: ViewType, action?: NavigationAction) => void;
}> = ({ projects, handleNavigation }) => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const upcoming = projects
        .filter(p => {
            const eventDate = new Date(p.date);
            eventDate.setHours(0, 0, 0, 0);
            return !Number.isNaN(eventDate.getTime()) && eventDate >= today && p.status !== 'Selesai' && p.status !== 'Dibatalkan';
        })
        .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
        .slice(0, 5);

    return (
        <div className="bg-white p-5 md:p-6 rounded-2xl border border-[#EAEFF4] shadow-[0_9px_17.5px_rgba(0,0,0,0.05)] h-full">
            <div className="flex justify-between items-center mb-4">
                <h3 className="font-bold text-lg text-[#2A3547] flex items-center gap-2">Acara Pernikahan Mendatang</h3>
                <button
                    onClick={() => handleNavigation(ViewType.CALENDAR)}
                    className="p-2 text-sm font-semibold text-brand-accent hover:underline rounded-lg hover:bg-brand-accent/10"
                >
                    Lihat Semua &rarr;
                </button>
            </div>
            <div className="space-y-3">
                {upcoming.map(p => {
                    const daysAway = Math.ceil((new Date(p.date).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24));
                    const isToday = daysAway === 0;
                    const countdownText = isToday ? 'Hari Ini' : daysAway > 0 ? `${daysAway} Hari Lagi` : 'Selesai';

                    return (
                        <div
                            key={p.id}
                            className="group flex items-center gap-4 p-3 rounded-xl hover:bg-[#F4F6F9] border border-[#EAEFF4]/60 hover:border-brand-accent/20 cursor-pointer transition-all duration-200"
                            onClick={() => handleNavigation(ViewType.CLIENTS, { type: 'VIEW_CLIENT_DETAILS', id: p.clientId })}
                        >
                            <div className="w-12 h-12 rounded-xl grad-brand flex-shrink-0 flex flex-col items-center justify-center border border-transparent">
                                <p className="text-[10px] font-bold text-white/90 uppercase tracking-wider">{new Date(p.date).toLocaleString('id-ID', { month: 'short' })}</p>
                                <p className="text-xl font-extrabold text-white">{new Date(p.date).getDate()}</p>
                            </div>
                            <div className="flex-grow overflow-hidden">
                                <p className="font-bold text-[#2A3547] truncate text-sm group-hover:text-brand-accent transition-colors">{p.projectName}</p>
                                <div className="flex items-center gap-2 mt-0.5">
                                    <span className="text-[10px] font-semibold text-[#5A6A85] uppercase tracking-tight">{p.projectType}</span>
                                    {p.location && (
                                        <div className="flex items-center gap-1 text-[10px] text-[#5A6A85] truncate">
                                            <MapPinIcon className="w-3 h-3 text-brand-accent" />
                                            <span className="truncate">{p.location}</span>
                                        </div>
                                    )}
                                </div>
                            </div>
                            <div className="flex flex-col items-end gap-1 flex-shrink-0">
                                <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${isToday ? 'bg-red-600 text-white' : 'solid-blue text-white'}`}>
                                    {countdownText}
                                </span>
                                <span className={`text-[10px] font-medium px-2 py-0.5 rounded-full ${getStatusClass(p.status, [])}`}>{p.status}</span>
                            </div>
                        </div>
                    );
                })}
                {upcoming.length === 0 && <p className="text-center text-sm text-[#5A6A85] py-8">Tidak ada Acara Pernikahan mendatang.</p>}
            </div>
        </div>
    );
};

export const ProjectStatusWidget: React.FC<{
    projects: Project[];
    projectStatusConfig: ProjectStatusConfig[];
    handleNavigation: (view: ViewType) => void;
}> = ({ projects, projectStatusConfig, handleNavigation }) => {
    const statusOrder = useMemo(
        () => projectStatusConfig.map(s => s.name).filter(name => name !== 'Selesai' && name !== 'Dibatalkan'),
        [projectStatusConfig],
    );

    const statusCounts = useMemo(() => {
        return statusOrder
            .map(statusName => {
                const count = projects.filter(p => p.status === statusName).length;
                const config = projectStatusConfig.find(s => s.name === statusName);
                return {
                    name: statusName,
                    count,
                    color: config ? config.color : '#64748b',
                };
            })
            .filter(s => s.count > 0);
    }, [projects, statusOrder, projectStatusConfig]);

    const total = statusCounts.reduce((sum, item) => sum + item.count, 0);

    return (
        <div className="bg-white p-4 sm:p-5 md:p-6 rounded-2xl border border-[#EAEFF4] shadow-[0_9px_17.5px_rgba(0,0,0,0.05)] h-full flex flex-col">
            <h3 className="font-bold text-lg text-[#2A3547] mb-4">Progres Acara Pernikahan Pengantin Aktif</h3>
            <div className="space-y-3 flex-grow">
                {statusCounts.map(status => (
                    <div key={status.name} className="text-sm">
                        <div className="flex justify-between mb-1">
                            <span className="text-[#2A3547] font-semibold">{status.name}</span>
                            <span className="text-[#5A6A85] font-bold">{status.count}</span>
                        </div>
                        <div className="w-full bg-[#F4F6F9] rounded-full h-2 overflow-hidden">
                            <div
                                className="h-2 rounded-full transition-all duration-500"
                                style={{ width: `${total > 0 ? (status.count / total) * 100 : 0}%`, backgroundColor: status.color }}
                            ></div>
                        </div>
                    </div>
                ))}
            </div>
            <button
                onClick={() => handleNavigation(ViewType.CLIENTS)}
                className="p-2 mt-4 text-sm font-semibold text-brand-accent hover:underline self-start rounded-lg hover:bg-brand-accent/10"
            >
                Kelola di Manajemen Pengantin &rarr;
            </button>
        </div>
    );
};
