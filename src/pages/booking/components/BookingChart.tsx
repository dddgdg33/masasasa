import React, { useMemo, useState } from 'react';
import { Lead, Project } from '../../../types';
import { BarChart2Icon } from '../../../constants';
import { formatCurrency } from '../../../utils/formatters';

interface BookingChartProps {
    bookings: { lead: Lead; project: Project }[];
}

const BookingChart: React.FC<BookingChartProps> = ({ bookings }) => {
    const [tooltip, setTooltip] = useState<{
        x: number;
        y: number;
        data: { name: string; count: number; value: number };
    } | null>(null);

    const chartData = useMemo(() => {
        const currentYear = new Date().getFullYear();
        const months = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Ags', 'Sep', 'Okt', 'Nov', 'Des'];
        const data = months.map(month => ({ name: month, count: 0, value: 0 }));

        bookings.forEach(booking => {
            const bookingDate = new Date(booking.lead.date);
            if (bookingDate.getFullYear() === currentYear) {
                const monthIndex = bookingDate.getMonth();
                data[monthIndex].count += 1;
                data[monthIndex].value += booking.project.totalCost;
            }
        });
        return data;
    }, [bookings]);

    const maxCount = Math.max(...chartData.map(d => d.count), 1);
    const maxValue = Math.max(...chartData.map(d => d.value), 1);
    const hasData = chartData.some(d => d.count > 0 || d.value > 0);

    if (!hasData) {
        return (
            <div className="bg-brand-surface p-6 rounded-2xl shadow-lg border border-brand-border h-full">
                <h3 className="font-bold text-lg text-gradient mb-6">Grafik Booking Tahun Ini</h3>
                <div className="flex flex-col items-center justify-center py-12 text-center">
                    <div className="w-20 h-20 rounded-2xl bg-brand-bg border-2 border-dashed border-brand-border flex items-center justify-center mb-3">
                        <BarChart2Icon className="w-10 h-10 text-brand-text-secondary" />
                    </div>
                    <p className="text-sm font-medium text-brand-text-light mb-1">Belum Ada Booking Tahun Ini</p>
                    <p className="text-xs text-brand-text-secondary">Data booking akan muncul di sini</p>
                </div>
            </div>
        );
    }

    return (
        <div className="bg-brand-surface p-6 rounded-2xl shadow-lg border border-brand-border h-full">
            <h3 className="font-bold text-lg text-gradient mb-2">Grafik Booking Tahun Ini</h3>
            <p className="text-xs text-brand-text-secondary mb-6">Jumlah dan nilai booking per bulan</p>
            <div className="h-48 flex justify-between items-end gap-1.5 relative bg-brand-bg/30 rounded-lg p-3">
                {chartData.map((item, index) => {
                    const countHeight = Math.max((item.count / maxCount) * 100, 3);
                    const valueHeight = Math.max((item.value / maxValue) * 100, 3);
                    const isHovered = tooltip?.data.name === item.name;
                    return (
                        <div
                            key={item.name}
                            className="flex-1 flex flex-col items-center justify-end h-full group relative cursor-pointer"
                            onMouseEnter={() => setTooltip({ x: (index / chartData.length) * 100, y: 0, data: item })}
                            onMouseLeave={() => setTooltip(null)}
                        >
                            <div className="flex-1 flex items-end w-full justify-center gap-0.5">
                                <div
                                    className={`w-1/2 rounded-t-md transition-all duration-300 ${isHovered ? 'bg-blue-600 shadow-lg' : 'bg-blue-600/40 hover:bg-blue-600/60'}`}
                                    style={{ height: `${countHeight}%` }}
                                ></div>
                                <div
                                    className={`w-1/2 rounded-t-md transition-all duration-300 ${isHovered ? 'bg-green-600 shadow-lg' : 'bg-green-100 hover:bg-green-100'}`}
                                    style={{ height: `${valueHeight}%` }}
                                ></div>
                            </div>
                            <span className={`text-[10px] mt-2 transition-colors ${isHovered ? 'text-brand-accent font-semibold' : 'text-brand-text-secondary'}`}>
                                {item.name}
                            </span>
                        </div>
                    );
                })}
                {tooltip && (
                    <div className="absolute -top-2 left-1/2 -translate-x-1/2 bg-gradient-to-br from-brand-surface to-brand-bg border-2 border-brand-accent/30 p-3 rounded-xl shadow-2xl text-xs z-10 min-w-[160px]">
                        <p className="font-bold text-center border-b border-brand-accent/30 pb-1.5 mb-2 text-brand-accent">{tooltip.data.name}</p>
                        <div className="space-y-1.5">
                            <div className="flex items-center justify-between gap-3">
                                <div className="flex items-center gap-1.5">
                                    <span className="w-2.5 h-2.5 bg-blue-600 rounded-full"></span>
                                    <span className="text-brand-text-secondary">Jumlah</span>
                                </div>
                                <span className="font-semibold text-blue-800">{tooltip.data.count}</span>
                            </div>
                            <div className="flex items-center justify-between gap-3">
                                <div className="flex items-center gap-1.5">
                                    <span className="w-2.5 h-2.5 bg-green-600 rounded-full"></span>
                                    <span className="text-brand-text-secondary">Nilai</span>
                                </div>
                                <span className="font-semibold text-green-800">{formatCurrency(tooltip.data.value)}</span>
                            </div>
                        </div>
                    </div>
                )}
            </div>
            <div className="flex justify-center items-center gap-6 text-xs mt-4">
                <div className="flex items-center gap-2">
                    <div className="w-3 h-3 bg-blue-600/40 rounded-md"></div>
                    <span className="text-brand-text-secondary">Jumlah Booking</span>
                </div>
                <div className="flex items-center gap-2">
                    <div className="w-3 h-3 bg-green-100 rounded-md"></div>
                    <span className="text-brand-text-secondary">Nilai Booking</span>
                </div>
            </div>
        </div>
    );
};

export default BookingChart;
