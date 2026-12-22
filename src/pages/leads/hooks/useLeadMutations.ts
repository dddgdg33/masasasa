import React from 'react';
import {
    AddOn,
    Card,
    Client,
    ClientStatus,
    ClientType,
    ContactChannel,
    Lead,
    LeadStatus,
    Package,
    PaymentStatus,
    Project,
    PromoCode,
    Transaction,
    TransactionType,
} from '../../../types';
import { resolveLeadStatus } from '../../../constants';
import {
    createLead as createLeadRow,
    deleteLead as deleteLeadRow,
    updateLead as updateLeadRow,
} from '../../../services/leads';
import { createClient as createClientRow } from '../../../services/clients';
import { createProject as createProjectRow } from '../../../services/projects';
import { createTransaction as createTransactionRow } from '../../../services/transactions';
import { findCardIdByMeta } from '../../../services/cards';
import { generateUUID } from '../../../utils/uuid';
import { statusConfig } from '../leadConfig';
import { ConvertLeadExtendedValues, LeadEditorFormState } from './leadsTypes';
import { appAlert, confirmDialog } from '../../../shared/ui/ConfirmDialog';

interface UseLeadMutationsParams {
    leads: Lead[];
    setLeads: React.Dispatch<React.SetStateAction<Lead[]>>;
    setClients: React.Dispatch<React.SetStateAction<Client[]>>;
    setProjects: React.Dispatch<React.SetStateAction<Project[]>>;
    packages: Package[];
    addOns: AddOn[];
    setTransactions: React.Dispatch<React.SetStateAction<Transaction[]>>;
    cards: Card[];
    setCards: React.Dispatch<React.SetStateAction<Card[]>>;
    promoCodes: PromoCode[];
    setPromoCodes: React.Dispatch<React.SetStateAction<PromoCode[]>>;
    showNotification: (message: string) => void;
    modalMode: 'add' | 'edit' | 'convert';
    selectedLead: Lead | null;
    leadFormData: LeadEditorFormState;
    convertFormData: ConvertLeadExtendedValues;
    isSubmitting: boolean;
    setIsSubmitting: React.Dispatch<React.SetStateAction<boolean>>;
    handleOpenModal: (mode: 'add' | 'edit' | 'convert', lead?: Lead) => void;
    handleCloseModal: () => void;
}

export function useLeadMutations({
    leads,
    setLeads,
    setClients,
    setProjects,
    packages,
    addOns,
    setTransactions,
    cards,
    setCards,
    promoCodes,
    setPromoCodes,
    showNotification,
    modalMode,
    selectedLead,
    leadFormData,
    convertFormData,
    isSubmitting,
    setIsSubmitting,
    handleOpenModal,
    handleCloseModal,
}: UseLeadMutationsParams) {
    const handleMoveStatus = async (leadId: string, newStatus: LeadStatus) => {
        const leadToUpdate = leads.find(l => l.id === leadId);
        if (!leadToUpdate || leadToUpdate.status === newStatus) return;

        if (newStatus === LeadStatus.CONVERTED) {
            handleOpenModal('convert', leadToUpdate);
            return;
        }

        if (resolveLeadStatus(leadToUpdate) === LeadStatus.CONVERTED) {
            const targetTitle = statusConfig[newStatus]?.title || newStatus;
            if (!(await confirmDialog(`Calon Pengantin "${leadToUpdate.name}" tercatat sudah dikonversi.\n\nYakin ingin memindahkannya ke "${targetTitle}"? Catatan konversinya tetap tersimpan, jadi kartu ini tetap muncul di kolom Dikonversi.`))) {
                return;
            }
        }

        const previousLead = leadToUpdate;
        setLeads(prev => prev.map(l => l.id === leadId ? { ...l, status: newStatus, date: new Date().toISOString() } : l));
        try {
            await updateLeadRow(leadId, { status: newStatus, date: new Date().toISOString().split('T')[0] });
            showNotification(`Calon Pengantin "${leadToUpdate.name}" berhasil dipindahkan ke "${statusConfig[newStatus]?.title || newStatus}".`);
        } catch (err) {
            console.warn('[Supabase] update lead status failed', err);
            setLeads(prev => prev.map(l => l.id === leadId ? previousLead : l));
            showNotification('Gagal memperbarui status Calon Pengantin di database.');
        }
    };

    const handleDrop = (e: React.DragEvent<HTMLDivElement>, newStatus: LeadStatus) => {
        e.preventDefault();
        const leadId = e.dataTransfer.getData('leadId');
        if (leadId) {
            handleMoveStatus(leadId, newStatus);
        }
    };

    const handleNextStatus = (leadId: string, currentStatus: LeadStatus) => {
        let newStatus: LeadStatus | null = null;
        if (currentStatus === LeadStatus.DISCUSSION) newStatus = LeadStatus.FOLLOW_UP;
        if (currentStatus === LeadStatus.FOLLOW_UP) newStatus = LeadStatus.CONVERTED;
        if (newStatus) handleMoveStatus(leadId, newStatus);
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (isSubmitting) return;
        setIsSubmitting(true);
        try {
            if (modalMode === 'add' || modalMode === 'edit') {
                try {
                    if (modalMode === 'add') {
                        const created = await createLeadRow({
                            name: leadFormData.name,
                            contactChannel: leadFormData.contactChannel as ContactChannel,
                            location: leadFormData.location || '',
                            status: leadFormData.status || LeadStatus.DISCUSSION,
                            date: new Date().toISOString().split('T')[0],
                            notes: leadFormData.notes || undefined,
                            whatsapp: leadFormData.whatsapp || undefined,
                            address: leadFormData.address || undefined,
                            eventDate: leadFormData.eventDate || undefined,
                        });
                        setLeads(prev => [created, ...prev]);
                        showNotification('Calon Pengantin baru berhasil ditambahkan.');
                    } else if (selectedLead) {
                        const updated = await updateLeadRow(selectedLead.id, {
                            name: leadFormData.name,
                            contactChannel: leadFormData.contactChannel as ContactChannel,
                            location: leadFormData.location || '',
                            status: leadFormData.status,
                            notes: leadFormData.notes || undefined,
                            whatsapp: leadFormData.whatsapp || undefined,
                            address: leadFormData.address || undefined,
                            eventDate: leadFormData.eventDate || undefined,
                        });
                        setLeads(prev => prev.map(l => l.id === selectedLead.id ? updated : l));
                        showNotification('Calon Pengantin berhasil diperbarui.');
                    }
                } catch {
                    appAlert('Gagal menyimpan Calon Pengantin ke database. Coba lagi.');
                    return;
                }
            } else if (modalMode === 'convert' && selectedLead) {
                const selectedPackage = packages.find(p => p.id === convertFormData.packageId);
                if (!selectedPackage) {
                    appAlert('Harap pilih Package.');
                    return;
                }
                const selectedAddOns = addOns.filter(addon => convertFormData.selectedAddOnIds.includes(addon.id));
                const packagePrice = convertFormData.unitPrice !== undefined && !isNaN(Number(convertFormData.unitPrice))
                    ? Number(convertFormData.unitPrice)
                    : (selectedPackage.price || 0);
                const totalBeforeDiscount = packagePrice + selectedAddOns.reduce((sum, addon) => sum + addon.price, 0);
                let finalDiscountAmount = 0;
                const promoCode = promoCodes.find(p => p.id === convertFormData.promoCodeId);
                if (promoCode) {
                    if (promoCode.discountType === 'percentage') finalDiscountAmount = (totalBeforeDiscount * promoCode.discountValue) / 100;
                    else finalDiscountAmount = promoCode.discountValue;
                }
                const totalProject = totalBeforeDiscount - finalDiscountAmount;
                const dpAmount = Number(convertFormData.dp) || 0;
                try {
                    const createdClient = await createClientRow({
                        name: convertFormData.clientName,
                        email: convertFormData.email,
                        phone: convertFormData.phone,
                        whatsapp: convertFormData.whatsapp || undefined,
                        instagram: '',
                        clientType: ClientType.DIRECT,
                        since: new Date().toISOString().split('T')[0],
                        status: ClientStatus.ACTIVE,
                        lastContact: new Date().toISOString(),
                        portalAccessId: generateUUID(),
                        address: convertFormData.address || undefined,
                    });
                    setClients(prev => [createdClient, ...prev]);

                    const createdProject = await createProjectRow({
                        projectName: `${convertFormData.clientName}`,
                        clientName: convertFormData.clientName,
                        clientId: createdClient.id,
                        sourceLeadId: selectedLead.id,
                        projectType: convertFormData.projectType,
                        packageName: selectedPackage.name,
                        date: convertFormData.date,
                        location: convertFormData.location,
                        address: convertFormData.address,
                        status: 'Dikonfirmasi',
                        totalCost: totalProject,
                        amountPaid: dpAmount,
                        paymentStatus: dpAmount >= totalProject ? PaymentStatus.LUNAS : (dpAmount > 0 ? PaymentStatus.DP_TERBAYAR : PaymentStatus.BELUM_BAYAR),
                        durationSelection: convertFormData.durationSelection || undefined,
                        unitPrice: convertFormData.unitPrice !== undefined ? Number(convertFormData.unitPrice) : undefined,
                        notes: convertFormData.notes || undefined,
                        promoCodeId: convertFormData.promoCodeId || undefined,
                        discountAmount: finalDiscountAmount > 0 ? finalDiscountAmount : undefined,
                        addOns: selectedAddOns.map(a => ({ id: a.id, name: a.name, price: a.price })),
                        accommodation: undefined,
                        driveLink: undefined,
                        printingCost: undefined,
                        transportCost: undefined,
                        completedDigitalItems: [],
                    });
                    const mergedProject: Project = { ...createdProject, addOns: selectedAddOns };
                    setProjects(prev => [mergedProject, ...prev]);

                    // Tautkan lead ke pengantin & proyek hasil konversi lewat foreign key,
                    // bukan hanya lewat teks catatan.
                    const conversionNote = `Dikonversi menjadi Pengantin ID: ${createdClient.id}`;
                    const convertedLead = await updateLeadRow(selectedLead.id, {
                        status: LeadStatus.CONVERTED,
                        notes: conversionNote,
                        convertedClientId: createdClient.id,
                        convertedProjectId: createdProject.id,
                    });
                    setLeads(prev => prev.map(l => l.id === selectedLead.id ? convertedLead : l));

                    if (dpAmount > 0) {
                        const selectedCard = cards.find(c => c.id === convertFormData.dpDestinationCardId);
                        const supaCardId = selectedCard ? await findCardIdByMeta(selectedCard.bankName, selectedCard.lastFourDigits) : null;
                        try {
                            const createdTx = await createTransactionRow({
                                date: new Date().toISOString().split('T')[0],
                                description: `DP Acara Pernikahan ${mergedProject.projectName}`,
                                amount: dpAmount,
                                type: TransactionType.INCOME,
                                projectId: mergedProject.id,
                                category: 'DP Acara Pernikahan',
                                method: 'Transfer Bank',
                                cardId: supaCardId || undefined,
                            });
                            setTransactions(prev => {
                                const exists = prev.some(t => t.id === createdTx.id);
                                const list = exists ? prev.map(t => t.id === createdTx.id ? createdTx : t) : [createdTx, ...prev];
                                return list.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
                            });
                            if (supaCardId) {
                                setCards(prev => prev.map(c => c.id === convertFormData.dpDestinationCardId ? { ...c, balance: c.balance + dpAmount } : c));
                            }
                        } catch {
                            console.warn('[Supabase] DP convert lead transaction failed, fallback local.');
                            const fallbackTx: Transaction = {
                                id: `TRN-DP-${mergedProject.id}`,
                                date: new Date().toISOString().split('T')[0],
                                description: `DP Acara Pernikahan ${mergedProject.projectName}`,
                                amount: dpAmount,
                                type: TransactionType.INCOME,
                                projectId: mergedProject.id,
                                category: 'DP Acara Pernikahan',
                                method: 'Transfer Bank',
                                cardId: convertFormData.dpDestinationCardId,
                            };
                            setTransactions(prev => {
                                const exists = prev.some(t => t.id === fallbackTx.id);
                                const list = exists ? prev.map(t => t.id === fallbackTx.id ? fallbackTx : t) : [fallbackTx, ...prev];
                                return list.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
                            });
                            setCards(prev => prev.map(c => c.id === convertFormData.dpDestinationCardId ? { ...c, balance: c.balance + dpAmount } : c));
                        }
                    }
                    if (promoCode) {
                        setPromoCodes(prev => prev.map(p => p.id === promoCode.id ? { ...p, usageCount: p.usageCount + 1 } : p));
                    }
                    showNotification(`Calon Pengantin ${selectedLead.name} berhasil dikonversi menjadi pengantin!`);
                } catch {
                    appAlert('Gagal mengkonversi Calon Pengantin. Coba lagi.');
                    return;
                }
            }
            handleCloseModal();
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleDeleteLead = async (leadId: string) => {
        if (!(await confirmDialog('Hapus Calon Pengantin ini?'))) return;
        try {
            await deleteLeadRow(leadId);
            setLeads(prev => prev.filter(l => l.id !== leadId));
            showNotification('Calon Pengantin berhasil dihapus.');
        } catch {
            appAlert('Gagal menghapus Calon Pengantin di database. Coba lagi.');
        }
    };

    return {
        handleMoveStatus,
        handleDrop,
        handleNextStatus,
        handleSubmit,
        handleDeleteLead,
    };
}
