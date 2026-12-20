import { Client, Lead, Project, SatisfactionLevel } from '../../../../types';

export type ClientKpiStatModalKey =
    | 'total'
    | 'active'
    | 'direct-vendor'
    | 'top-cities'
    | 'top-packages'
    | 'lead-conversion'
    | 'very-satisfied'
    | 'satisfied'
    | 'neutral'
    | 'unsatisfied';

export type ClientKpiReportTab = 'tipe' | 'daerah' | 'paket' | 'leads';
export type ClientTypeFilter = 'all' | 'direct' | 'vendor';
export type DatePreset = 'all' | 'this-month' | 'this-quarter' | 'this-year';
export type ClientSortKey = 'name' | 'date' | 'value' | 'status';

export interface CityStatItem {
    name: string;
    clientCount: number;
    leadCount: number;
    projectCount: number;
    totalRevenue: number;
    clients: Client[];
    leads: Lead[];
    percentage: number;
}

export interface PackageStatItem {
    name: string;
    category: string;
    region: string;
    pricelistPrice: number;
    orderCount: number;
    totalOmzet: number;
    projects: Project[];
    avgRealizedPrice: number;
    revenueContribution: number;
}

interface ClientTransactionExpenseItem {
    projectId: string;
    label: string;
    amount: number;
}

export interface ClientTransactionTotal {
    income: number;
    expense: number;
    expenses: ClientTransactionExpenseItem[];
}

interface LeadChannelStat {
    channel: string;
    total: number;
    converted: number;
    rate: string;
}

export interface LeadConversionStats {
    total: number;
    converted: number;
    discussion: number;
    followUp: number;
    rejected: number;
    rate: string;
    channels: LeadChannelStat[];
}

export interface ClientTableTotals {
    projectValue: number;
    expense: number;
    netProfit: number;
}

export interface CityTableTotals {
    clients: number;
    leads: number;
    projects: number;
    revenue: number;
}

export interface PackageTableTotals {
    pricelist: number;
    orders: number;
    revenue: number;
}

export type SatisfactionCounts = Record<SatisfactionLevel, number>;

export interface ManualFeedbackFormState {
    clientName: string;
    rating: number;
    feedback: string;
}
