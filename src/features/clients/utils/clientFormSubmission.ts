import React from 'react';
import {
    AddOn,
    Card,
    Client,
    ClientType,
    Package,
    PaymentStatus,
    Project,
    PromoCode,
    Transaction,
    TransactionType,
} from '../../../types';
import { createTransaction as createTransactionRow, updateCardBalance, updateTransaction as updateTransactionRow } from '../../../services/transactions';
import { findCardIdByMeta } from '../../../services/cards';
import { ClientFormData, CustomFormItem } from './clientHelpers';

const DP_CATEGORY_NAMES = new Set([
    'DP Acara Pernikahan',
    'DP Acara',
    'DP Proyek',
    'Booking Fee',
    'Pendaftaran',
]);

function findDpTransactionForProject(transactions: Transaction[], projectId?: string): Transaction | undefined {
    if (!projectId) return undefined;
    return transactions.find(
        t =>
            t.projectId === projectId &&
            (DP_CATEGORY_NAMES.has(t.category) || Boolean(t.description && t.description.toLowerCase().includes('dp '))),
    );
}

function sanitizeDateInput(date?: string): string {
    if (!date) return '';
    return date.includes('T') ? date.split('T')[0] : date;
}

export function buildClientEditFormData({
    freshClient,
    freshProject,
    packages,
    addOns,
    transactions,
}: {
    freshClient: Client;
    freshProject: Project | null;
    packages: Package[];
    addOns: AddOn[];
    transactions: Transaction[];
}): ClientFormData {
    const standardAddOnIds: string[] = [];
    const additionalPackageIds: string[] = [];
    const storedAddOnPrices: Record<string, number> = {};
    const storedAdditionalPackagePrices: Record<string, number> = {};
    const storedAdditionalPackageDurations: Record<string, string> = {};
    const customItemsList: CustomFormItem[] = [];

    (freshProject?.customCosts || []).forEach(cost => {
        customItemsList.push({
            id: cost.id || `custom-${Math.random().toString(36).substr(2, 9)}`,
            name: cost.description || 'Item Tambahan',
            price: Number(cost.amount ?? 0),
        });
    });

    const mainPackageId =
        freshProject?.packageId ||
        packages.find(item => item.name?.toLowerCase().trim() === freshProject?.packageName?.toLowerCase().trim())?.id;
    const projectAddOns = freshProject?.addOns || [];
    const packageIds = new Set(packages.map(item => item.id));
    const projectAdditionalPackages = freshProject?.additionalPackages?.length
        ? freshProject.additionalPackages
        : projectAddOns.filter(item => item.id && packageIds.has(item.id) && item.id !== mainPackageId);
    const projectAdditionalPackageIds = new Set(projectAdditionalPackages.map(item => item.id));
    const projectRegularAddOnTotal = projectAddOns
        .filter(item => (!item.id || !packageIds.has(item.id)) && !projectAdditionalPackageIds.has(item.id))
        .reduce((sum, item) => sum + (Number(item.price) || 0), 0);
    const projectAdditionalPackageTotal = projectAdditionalPackages.reduce(
        (sum, item) => sum + (Number(item.price) || 0),
        0,
    );

    freshProject?.additionalPackages?.forEach(packageItem => {
        if (packageItem.id) {
            additionalPackageIds.push(packageItem.id);
            storedAdditionalPackagePrices[packageItem.id] = Number(packageItem.price) || 0;
            if (packageItem.durationSelection) {
                storedAdditionalPackageDurations[packageItem.id] = packageItem.durationSelection;
            }
        }
    });

    if (freshProject?.addOns && Array.isArray(freshProject.addOns)) {
        freshProject.addOns.forEach(a => {
            const matchedStd = addOns.find(
                std => std.id === a.id || std.name?.toLowerCase().trim() === a.name?.toLowerCase().trim(),
            );
            const matchedPkg = packages.find(
                pkg => pkg.id === a.id || pkg.name?.toLowerCase().trim() === a.name?.toLowerCase().trim(),
            );
            if (matchedPkg?.id === mainPackageId) return;
            if (matchedPkg && matchedPkg.id !== mainPackageId) {
                if (!additionalPackageIds.includes(matchedPkg.id)) additionalPackageIds.push(matchedPkg.id);
                storedAdditionalPackagePrices[matchedPkg.id] = Number(a.price ?? matchedPkg.price) || 0;
                if (a.durationSelection) storedAdditionalPackageDurations[matchedPkg.id] = a.durationSelection;
            } else if (matchedStd) {
                standardAddOnIds.push(matchedStd.id);
                storedAddOnPrices[matchedStd.id] = Number(a.price ?? matchedStd.price) || 0;
            } else {
                customItemsList.push({
                    id: a.id || `custom-${Math.random().toString(36).substr(2, 9)}`,
                    name: a.name || 'Item Tambahan',
                    price: Number(a.price ?? 0),
                });
            }
        });
    }

    let resolvedPackageId = freshProject?.packageId || '';
    if (!resolvedPackageId && freshProject?.packageName) {
        const matchedPkg = packages.find(
            p => p.name?.toLowerCase().trim() === freshProject.packageName?.toLowerCase().trim(),
        );
        if (matchedPkg) resolvedPackageId = matchedPkg.id;
    }

    const existingDpTx = findDpTransactionForProject(transactions, freshProject?.id);
    const storedUnitPrice = freshProject?.unitPrice;
    const reconstructedPackagePrice = freshProject
        ? Math.max(
              0,
              Number(freshProject.totalCost || 0) +
                  (Number(freshProject.discountAmount) || 0) -
                  (freshProject.customCosts?.reduce((sum, item) => sum + (Number(item.amount) || 0), 0) || 0) -
                  projectRegularAddOnTotal -
                  projectAdditionalPackageTotal -
                  (Number(freshProject.transportCost) || 0),
          )
        : undefined;

    let inferredDuration = freshProject?.durationSelection || '';
    if (!inferredDuration && freshProject?.notes?.toLowerCase().includes('durasi')) {
        const match = freshProject.notes.match(/durasi\s*(?:dipilih)?:\s*([^|,\n]+)/i);
        if (match) inferredDuration = match[1].trim();
    }

    return {
        clientId: freshClient.id,
        clientName: freshClient.name || '',
        avatarUrl: freshClient.avatarUrl || '',
        email: freshClient.email || '',
        phone: freshClient.phone || '',
        whatsapp: freshClient.whatsapp || freshClient.phone || '',
        instagram: freshClient.instagram || '',
        clientType: freshClient.clientType || ClientType.DIRECT,
        projectId: freshProject?.id || '',
        projectName: freshProject?.projectName || '',
        projectType: freshProject?.projectType || '',
        location: freshProject?.location || '',
        date: sanitizeDateInput(freshProject?.date),
        packageId: resolvedPackageId,
        selectedAdditionalPackageIds: additionalPackageIds,
        selectedAdditionalPackagePriceOverrides: storedAdditionalPackagePrices,
        selectedAdditionalPackageDurationSelections: storedAdditionalPackageDurations,
        selectedAddOnIds: standardAddOnIds,
        selectedAddOnPriceOverrides: storedAddOnPrices,
        customItems: customItemsList,
        preservedProjectExtras: Number(freshProject?.transportCost) || 0,
        durationSelection: inferredDuration,
        unitPrice:
            reconstructedPackagePrice ??
            (storedUnitPrice !== undefined && storedUnitPrice !== null ? Number(storedUnitPrice) : undefined),
        address: freshProject?.address || freshClient.address || '',
        homeAddress: freshClient.homeAddress || '',
        dp: freshProject?.amountPaid !== undefined && freshProject?.amountPaid !== null ? String(freshProject.amountPaid) : '',
        dpProofFile: null,
        dpDestinationCardId: existingDpTx?.cardId || '',
        dpProofUrl: freshProject?.dpProofUrl || '',
        notes: freshProject?.notes || '',
        accommodation: freshProject?.accommodation || '',
        driveLink: freshProject?.driveLink || '',
        promoCodeId: freshProject?.promoCodeId || '',
    };
}

export function computeClientProjectItemsAndTotal({
    formData,
    packages,
    addOns,
    promoCodes,
    selectedPackage,
    existingProject,
    includeOverrides,
}: {
    formData: ClientFormData;
    packages: Package[];
    addOns: AddOn[];
    promoCodes: PromoCode[];
    selectedPackage?: Package;
    existingProject?: Project | null;
    includeOverrides: boolean;
}) {
    const selectedAdditionalPackages = packages.filter(p => formData.selectedAdditionalPackageIds?.includes(p.id));
    const selectedAddOns = addOns.filter(addon => formData.selectedAddOnIds.includes(addon.id));

    const additionalPackageRecords = selectedAdditionalPackages.map(pkg => {
        const durationSelection =
            formData.selectedAdditionalPackageDurationSelections?.[pkg.id] ||
            pkg.durationOptions?.find(option => option.default)?.label ||
            pkg.durationOptions?.[0]?.label;
        const durationOption = pkg.durationOptions?.find(option => option.label === durationSelection);
        return {
            id: pkg.id,
            name: pkg.name,
            price:
                formData.selectedAdditionalPackagePriceOverrides?.[pkg.id] ??
                durationOption?.price ??
                pkg.price,
            ...(durationSelection ? { durationSelection } : {}),
        };
    });

    const customItems = (formData.customItems || []).map(ci => ({
        id: ci.id,
        name: ci.name.trim(),
        price: Math.max(0, Number(ci.price) || 0),
    }));

    const allProjectAddOns: AddOn[] = selectedAddOns.map(a => ({
        id: a.id,
        name: a.name,
        price: includeOverrides ? (formData.selectedAddOnPriceOverrides?.[a.id] ?? a.price) : a.price,
        ...(a.region ? { region: a.region } : {}),
    }));

    const customCosts = customItems.map(item => ({
        id: item.id,
        description: item.name,
        amount: item.price,
    }));

    const fallbackPrice = existingProject
        ? Number(existingProject.unitPrice) || Number(existingProject.totalCost) || 0
        : 0;
    const packagePriceChosen =
        formData.unitPrice !== undefined && !isNaN(Number(formData.unitPrice))
            ? Number(formData.unitPrice)
            : selectedPackage?.price ?? fallbackPrice;

    const totalAddOnsPrice =
        selectedAddOns.reduce(
            (sum, addon) => sum + (includeOverrides ? (formData.selectedAddOnPriceOverrides?.[addon.id] ?? addon.price) : addon.price),
            0,
        ) +
        additionalPackageRecords.reduce((sum, pkg) => sum + pkg.price, 0) +
        customItems.reduce((sum, item) => sum + item.price, 0) +
        (includeOverrides ? Number(formData.preservedProjectExtras) || 0 : 0);

    const totalBeforeDiscount = packagePriceChosen + totalAddOnsPrice;
    let finalDiscountAmount = 0;
    const promoCode = promoCodes.find(p => p.id === formData.promoCodeId);
    if (promoCode) {
        finalDiscountAmount =
            promoCode.discountType === 'percentage'
                ? (totalBeforeDiscount * promoCode.discountValue) / 100
                : promoCode.discountValue;
    } else if (includeOverrides && existingProject?.discountAmount && !formData.promoCodeId) {
        finalDiscountAmount = existingProject.discountAmount;
    }

    let totalProject = Math.max(0, totalBeforeDiscount - finalDiscountAmount);
    if (
        includeOverrides &&
        totalProject === 0 &&
        existingProject &&
        existingProject.totalCost > 0 &&
        !formData.packageId &&
        selectedAddOns.length === 0 &&
        customItems.length === 0
    ) {
        totalProject = existingProject.totalCost;
    }

    return {
        additionalPackageRecords,
        allProjectAddOns,
        customCosts,
        finalDiscountAmount,
        promoCode,
        totalProject,
    };
}

export function resolveUpdatedPaymentStatus(
    existingProject: Project | null,
    oldAmountPaid: number,
    newAmountPaid: number,
    totalProject: number,
): PaymentStatus {
    let status = existingProject?.paymentStatus || PaymentStatus.BELUM_BAYAR;
    if (newAmountPaid !== oldAmountPaid || totalProject !== existingProject?.totalCost) {
        if (newAmountPaid <= 0) status = PaymentStatus.BELUM_BAYAR;
        else if (newAmountPaid >= totalProject) status = PaymentStatus.LUNAS;
        else status = PaymentStatus.DP_TERBAYAR;
    }
    return status;
}

export async function recordInitialDpTransaction({
    project,
    dpDestinationCardId,
    cards,
    setTransactions,
    setCards,
}: {
    project: Project;
    dpDestinationCardId: string;
    cards: Card[];
    setTransactions: React.Dispatch<React.SetStateAction<Transaction[]>>;
    setCards: React.Dispatch<React.SetStateAction<Card[]>>;
}) {
    if (project.amountPaid <= 0) return;
    const selectedCard = cards.find(c => c.id === dpDestinationCardId);
    const supaCardId = selectedCard
        ? await findCardIdByMeta(selectedCard.bankName, selectedCard.lastFourDigits)
        : null;
    try {
        const cardIdToUse = supaCardId || dpDestinationCardId || undefined;
        const createdTx = await createTransactionRow({
            date: new Date().toISOString().split('T')[0],
            description: `DP Acara Pernikahan ${project.projectName}`,
            amount: project.amountPaid,
            type: TransactionType.INCOME,
            projectId: project.id,
            category: 'DP Acara Pernikahan',
            method: 'Transfer Bank',
            cardId: cardIdToUse,
        } as Omit<Transaction, 'id' | 'vendorSignature'>);
        setTransactions(prev => {
            const exists = prev.some(t => t.id === createdTx.id);
            const list = exists ? prev.map(t => (t.id === createdTx.id ? createdTx : t)) : [createdTx, ...prev];
            return list.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
        });
        if (dpDestinationCardId) {
            setCards(prev =>
                prev.map(c =>
                    c.id === dpDestinationCardId ? { ...c, balance: c.balance + project.amountPaid } : c,
                ),
            );
        }
    } catch (err) {
        console.warn('[Supabase] Gagal mencatat transaksi DP, gunakan fallback lokal.', err);
        const newTransaction: Transaction = {
            id: `TRN-DP-${project.id}`,
            date: new Date().toISOString().split('T')[0],
            description: `DP Acara Pernikahan ${project.projectName}`,
            amount: project.amountPaid,
            type: TransactionType.INCOME,
            projectId: project.id,
            category: 'DP Acara Pernikahan',
            method: 'Transfer Bank',
            cardId: dpDestinationCardId,
        };
        setTransactions(prev => {
            const exists = prev.some(t => t.id === newTransaction.id);
            const list = exists ? prev.map(t => (t.id === newTransaction.id ? newTransaction : t)) : [newTransaction, ...prev];
            return list.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
        });
        setCards(prev =>
            prev.map(c =>
                c.id === dpDestinationCardId ? { ...c, balance: c.balance + project.amountPaid } : c,
            ),
        );
    }
}

export async function syncDpTransactionOnEdit({
    existingProject,
    oldAmountPaid,
    newAmountPaid,
    projectName,
    dpDestinationCardId,
    transactions,
    cards,
    setTransactions,
    setCards,
    showNotification,
}: {
    existingProject: Project;
    oldAmountPaid: number;
    newAmountPaid: number;
    projectName: string;
    dpDestinationCardId: string;
    transactions: Transaction[];
    cards: Card[];
    setTransactions: React.Dispatch<React.SetStateAction<Transaction[]>>;
    setCards: React.Dispatch<React.SetStateAction<Card[]>>;
    showNotification: (msg: string) => void;
}) {
    if (newAmountPaid === oldAmountPaid) return;
    const diff = newAmountPaid - oldAmountPaid;
    const dpTransaction = findDpTransactionForProject(transactions, existingProject.id);

    if (dpTransaction) {
        try {
            const updatedTx = await updateTransactionRow(dpTransaction.id, { amount: newAmountPaid });
            setTransactions(prev => prev.map(t => (t.id === updatedTx.id ? updatedTx : t)));
            if (dpTransaction.cardId) {
                await updateCardBalance(dpTransaction.cardId, diff);
                setCards(prev =>
                    prev.map(c => (c.id === dpTransaction.cardId ? { ...c, balance: c.balance + diff } : c)),
                );
            }
        } catch (e) {
            console.warn('Gagal update transaksi DP asli:', e);
            showNotification('Gagal memperbarui riwayat tanda terima, tapi data Acara Pernikahan telah disimpan.');
        }
        return;
    }

    if (newAmountPaid > 0 && dpDestinationCardId) {
        try {
            const selectedCard = cards.find(c => c.id === dpDestinationCardId);
            const supaCardId = selectedCard
                ? await findCardIdByMeta(selectedCard.bankName, selectedCard.lastFourDigits)
                : null;
            const newTx = await createTransactionRow({
                date: new Date().toISOString().split('T')[0],
                description: `DP Acara Pernikahan ${projectName || existingProject.projectName}`,
                amount: newAmountPaid,
                type: TransactionType.INCOME,
                projectId: existingProject.id,
                category: 'DP Acara Pernikahan',
                method: 'Transfer Bank',
                cardId: supaCardId || undefined,
            } as Omit<Transaction, 'id' | 'vendorSignature'>);
            setTransactions(prev =>
                [newTx, ...prev].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()),
            );
            if (supaCardId) {
                setCards(prev =>
                    prev.map(c =>
                        c.id === dpDestinationCardId ? { ...c, balance: c.balance + newAmountPaid } : c,
                    ),
                );
            }
        } catch (e) {
            console.warn('Gagal membuat transaksi DP baru:', e);
        }
    }
}
