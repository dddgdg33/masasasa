import React from 'react';
import DonutChart from '../../../shared/ui/DonutChart';
import NewClientsChart from './NewClientsChart';

interface DonutSegment {
    label: string;
    value: number;
    color: string;
}

interface MonthlyClientCount {
    name: string;
    count: number;
}

interface ClientAnalyticsViewProps {
    clientStatusDonutData: DonutSegment[];
    newClientsChartData: MonthlyClientCount[];
}

const ClientAnalyticsView: React.FC<ClientAnalyticsViewProps> = ({
    clientStatusDonutData,
    newClientsChartData,
}) => (
    <div className="grid grid-cols-1 lg:grid-cols-5 gap-6 mb-6 widget-animate animate-fade-in">
        <div className="lg:col-span-2 bg-white p-6 rounded-2xl shadow-[0_9px_17.5px_rgba(0,0,0,0.05)] border border-[#EAEFF4]">
            <h3 className="font-bold text-base text-[#2A3547] mb-4">Distribusi Status Pengantin</h3>
            <DonutChart data={clientStatusDonutData} />
        </div>
        <div className="lg:col-span-3">
            <NewClientsChart data={newClientsChartData} />
        </div>
    </div>
);

export default ClientAnalyticsView;
