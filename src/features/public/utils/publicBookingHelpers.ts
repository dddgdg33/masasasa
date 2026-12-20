import React from 'react';
import { cleanPhoneNumber } from '../../../constants';
import { createLead as createLeadRow, updateLead as updateLeadRow } from '../../../services/leads';
import { createTransaction } from '../../../services/transactions';
import {
    AddOn,
    Card,
    Client,
    ContactChannel,
    Lead,
    LeadStatus,
    Package,
    PromoCode,
    Project,
    Transaction,
    TransactionType,
} from '../../../types';
import { formatCurrency } from '../../../utils/currency';
import { toPublicNameSlug } from '../../../utils/publicRouting';
import { mergeById, mergeTransaction } from './publicBookingWrites';
import type { PublicBookingFormState } from '../hooks/usePublicBookingForm';

export const getAdditionalPackagePrice = (
    pkg: Package,
    durationSelections: Record<string, string> = {},
): number => {
    const options = pkg.durationOptions || [];
    if (options.length === 0) return Number(pkg.price) || 0;
    const selectedOption = options.find(option => option.label === durationSelections[pkg.id])
        || options.find(option => option.default)
        || options[0];
    return Number(selectedOption?.price ?? pkg.price) || 0;
};

export const initialPublicBookingFormState: PublicBookingFormState = {
    clientName: '',
    email: '',
    phone: '',
    instagram: '',
    projectType: '',
    location: '',
    date: '',
    packageId: '',
    selectedAdditionalPackageIds: [],
    additionalPackageDurationSelections: {},
    selectedAddOnIds: [],
    promoCode: '',
    dp: '',
    transportCost: '',
    durationSelection: '',
    unitPrice: undefined,
    address: '',
};

export function readPublicBookingParams(): Record<string, string> {
    try {
        const hash = window.location.hash;
        const hashQuery = hash.includes('?') ? hash.substring(hash.indexOf('?') + 1) : '';
        const params = new URLSearchParams(hashQuery || window.location.search);
        const result: Record<string, string> = {};
        ['lid', 'leadId', 'leadName', 'package', 'region'].forEach(key => {
            const value = params.get(key);
            if (value) result[key] = value;
        });
        return result;
    } catch {
        return {};
    }
}

export function pickLeadIdentityParams(params: Record<string, string>): Record<string, string> {
    const identity: Record<string, string> = {};
    ['lid', 'leadId', 'leadName', 'package'].forEach(key => {
        if (params[key]) identity[key] = params[key];
    });
    return identity;
}

export function calculateBookingPricing(
    formData: PublicBookingFormState,
    filteredPackages: Package[],
    filteredAddOns: AddOn[],
    promoCodes: PromoCode[],
) {
    const selectedPackage = filteredPackages.find(p => p.id === formData.packageId);
    let packagePrice = selectedPackage?.price || 0;
    const opts = selectedPackage?.durationOptions;
    if (opts && opts.length > 0) {
        const selected = opts.find(o => o.label === formData.durationSelection) || opts.find(o => o.default) || opts[0];
        packagePrice = selected?.price ?? (selectedPackage?.price || 0);
    }
    const addOnsPrice = filteredAddOns
        .filter(addon => formData.selectedAddOnIds.includes(addon.id))
        .reduce((sum, addon) => sum + addon.price, 0);
    const additionalPackagesPrice = filteredPackages
        .filter(pkg => formData.selectedAdditionalPackageIds?.includes(pkg.id))
        .reduce((sum, pkg) => sum + getAdditionalPackagePrice(pkg, formData.additionalPackageDurationSelections), 0);

    const transportFee = Number(formData.transportCost) || 0;
    const subtotal = packagePrice + addOnsPrice + additionalPackagesPrice;
    let discount = 0;
    let text = '';

    const enteredPromoCode = formData.promoCode.toUpperCase().trim();
    if (enteredPromoCode) {
        const promoCode = promoCodes.find(p => p.code === enteredPromoCode && p.isActive);
        if (promoCode) {
            const isExpired = promoCode.expiryDate && new Date(promoCode.expiryDate) < new Date();
            const isMaxedOut = promoCode.maxUsage != null && promoCode.usageCount >= promoCode.maxUsage;
            if (!isExpired && !isMaxedOut) {
                if (promoCode.discountType === 'percentage') {
                    discount = (subtotal * promoCode.discountValue) / 100;
                    text = `${promoCode.discountValue}%`;
                } else {
                    discount = promoCode.discountValue;
                    text = formatCurrency(promoCode.discountValue);
                }
            }
        }
    }

    return {
        totalBeforeDiscount: subtotal,
        discountAmount: discount,
        totalProject: subtotal - discount + transportFee,
        discountText: text,
    };
}

export async function syncLeadFromPublicBooking(params: {
    leadId: string | null;
    leads: Lead[];
    setLeads: React.Dispatch<React.SetStateAction<Lead[]>>;
    createdClient: Client;
    createdProject: Project;
}) {
    const { leadId, leads, setLeads, createdClient, createdProject } = params;
    try {
        const leadNote = leadId
            ? `Dikonversi dari formulir booking. Pengantin ID: ${createdClient.id}`
            : `Dikonversi otomatis dari booking publik. Acara Pernikahan: ${createdProject.projectName}. Pengantin ID: ${createdClient.id}`;
        const leadPool = leads || [];
        const lead = leadId
            ? leadPool.find(l => l.id.startsWith(leadId) || l.id === leadId || toPublicNameSlug(l.name) === leadId)
            : undefined;
        const phoneKey = cleanPhoneNumber(createdClient.phone);
        const matchedLead = lead || (phoneKey
            ? leadPool.find(l => cleanPhoneNumber(l.whatsapp) === phoneKey)
            : undefined);
        if (matchedLead) {
            const updatedLead = await updateLeadRow(matchedLead.id, { status: LeadStatus.CONVERTED, notes: leadNote });
            mergeById(setLeads, updatedLead);
            return;
        }
        const createdLead = await createLeadRow({
            name: createdClient.name,
            contactChannel: ContactChannel.WEBSITE,
            location: createdProject.location,
            status: LeadStatus.CONVERTED,
            date: new Date().toISOString(),
            notes: leadNote,
            whatsapp: createdClient.phone,
        });
        mergeById(setLeads, createdLead);
    } catch (error) {
        console.error('[Lead] Failed to convert lead from booking form:', error);
    }
}

export async function recordPublicBookingDp(params: {
    dpAmount: number;
    today: string;
    createdProject: Project;
    destinationCard: Card;
    setTransactions: React.Dispatch<React.SetStateAction<Transaction[]>>;
    setCards: React.Dispatch<React.SetStateAction<Card[]>>;
}) {
    const { dpAmount, today, createdProject, destinationCard, setTransactions, setCards } = params;
    if (dpAmount <= 0) return;
    const localTx: Transaction = {
        id: `TRN-DP-${createdProject.id}`,
        date: today,
        description: `DP Acara Pernikahan ${createdProject.projectName}`,
        amount: dpAmount,
        type: TransactionType.INCOME,
        projectId: createdProject.id,
        category: 'DP Acara Pernikahan',
        method: 'Transfer Bank',
        cardId: destinationCard.id,
    };
    try {
        const createdTx = await createTransaction({
            date: today,
            description: `DP Acara Pernikahan ${createdProject.projectName}`,
            amount: dpAmount,
            type: TransactionType.INCOME,
            projectId: createdProject.id,
            category: 'DP Acara Pernikahan',
            method: 'Transfer Bank',
            cardId: destinationCard.id,
        });
        mergeTransaction(setTransactions, createdTx);
    } catch (err) {
        console.error('Gagal mencatat transaksi DP ke Supabase:', err);
        mergeTransaction(setTransactions, localTx);
    }
    setCards(prev => prev.map(c => c.id === destinationCard.id ? { ...c, balance: c.balance + dpAmount } : c));
}
