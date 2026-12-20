import React from 'react';
import {
    AddOn,
    Card,
    Client,
    ClientType,
    ContactChannel,
    Lead,
    LeadStatus,
    NavigationAction,
    Package,
    Profile,
    Project,
    PromoCode,
    Transaction,
} from '../../../types';
import { LeadFormValues } from '../components/LeadForm';
import { ConvertLeadFormValues } from '../components/ConvertLeadForm';

export interface ActiveLeadCardFilter {
    type: 'city' | 'event_month' | 'source' | 'active' | 'converted';
    label: string;
    value?: string;
}

export type LeadStatCardTriggerType =
    | 'city'
    | 'event_month'
    | 'source'
    | 'active'
    | 'converted'
    | 'all'
    | 'discussion'
    | 'followup'
    | 'rejected';

export interface LeadEditorFormState extends LeadFormValues {
    status?: LeadStatus;
    date?: string;
}

export interface ConvertLeadExtendedValues extends ConvertLeadFormValues {
    durationSelection?: string;
    unitPrice?: number | string;
}

export interface QrCodeConstructor {
    new (container: HTMLElement, options: {
        text: string;
        width: number;
        height: number;
        colorDark: string;
        colorLight: string;
        correctLevel: number;
    }): unknown;
}

export interface UseLeadsManagerParams {
    leads: Lead[];
    setLeads: React.Dispatch<React.SetStateAction<Lead[]>>;
    setClients: React.Dispatch<React.SetStateAction<Client[]>>;
    setProjects: React.Dispatch<React.SetStateAction<Project[]>>;
    packages: Package[];
    addOns: AddOn[];
    setTransactions: React.Dispatch<React.SetStateAction<Transaction[]>>;
    userProfile: Profile;
    showNotification: (message: string) => void;
    cards: Card[];
    setCards: React.Dispatch<React.SetStateAction<Card[]>>;
    promoCodes: PromoCode[];
    setPromoCodes: React.Dispatch<React.SetStateAction<PromoCode[]>>;
    initialAction?: NavigationAction | null;
    setInitialAction?: (action: NavigationAction | null) => void;
}

export const createEmptyLeadForm = (): LeadEditorFormState => ({
    name: '',
    contactChannel: ContactChannel.OTHER,
    location: '',
    address: '',
    whatsapp: '',
    notes: '',
    eventDate: '',
    date: new Date().toISOString(),
    status: LeadStatus.DISCUSSION,
});

export const createEmptyConvertForm = (): ConvertLeadExtendedValues => ({
    clientName: '',
    clientType: ClientType.DIRECT,
    phone: '',
    whatsapp: '',
    email: '',
    instagram: '',
    projectName: '',
    projectType: '',
    date: new Date().toISOString().split('T')[0],
    location: '',
    address: '',
    packageId: '',
    selectedAddOnIds: [],
    promoCodeId: '',
    dp: '',
    dpDestinationCardId: '',
    notes: '',
});
