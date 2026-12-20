import React from 'react';
import { Lead, Project } from '../../../types';
import DonutChart from '../../../shared/ui/DonutChart';
import BookingChart from './BookingChart';

interface DonutSegment {
    label: string;
    value: number;
    color: string;
}

interface BookingAnalyticsTabProps {
    allBookings: { lead: Lead; project: Project }[];
    packageDonutData: DonutSegment[];
}

const BookingAnalyticsTab: React.FC<BookingAnalyticsTabProps> = ({
    allBookings,
    packageDonutData,
}) => (
    <div className="space-y-6">
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
            <div className="lg:col-span-3">
                <BookingChart bookings={allBookings} />
            </div>
            <div className="lg:col-span-2 bg-brand-surface p-6 rounded-2xl shadow-lg border border-brand-border">
                <h3 className="font-bold text-lg text-gradient mb-4">Distribusi Package</h3>
                <DonutChart data={packageDonutData} />
            </div>
        </div>

        <div className="bg-brand-surface p-6 rounded-2xl shadow-lg border border-brand-border">
            <h4 className="font-semibold text-brand-text-light mb-4">Rincian Paket Terpilih</h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                {packageDonutData.map(item => (
                    <div key={item.label} className="p-4 rounded-xl bg-brand-bg border border-brand-border flex items-center justify-between">
                        <div className="flex items-center gap-3">
                            <span className="w-3.5 h-3.5 rounded-full flex-shrink-0" style={{ backgroundColor: item.color }} />
                            <div>
                                <p className="font-semibold text-sm text-brand-text-light">{item.label}</p>
                                <p className="text-xs text-brand-text-secondary">Paket Acara</p>
                            </div>
                        </div>
                        <span className="font-bold text-brand-text-light text-base">
                            {item.value} <span className="text-xs text-brand-text-secondary font-normal">booking</span>
                        </span>
                    </div>
                ))}
            </div>
        </div>
    </div>
);

export default BookingAnalyticsTab;
