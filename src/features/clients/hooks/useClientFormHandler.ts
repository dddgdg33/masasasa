import React, { useState } from 'react';
import {
    AddOn,
    Card,
    Client,
    ClientStatus,
    ClientType,
    Package,
    PaymentStatus,
    Profile,
    Project,
    PromoCode,
    Transaction,
} from '../../../types';
import { createClient as createClientRow, updateClient as updateClientRow } from '../../../services/clients';
import { createProject as createProjectRow, updateProject as updateProjectRow } from '../../../services/projects';
import { uploadDpProof } from '../../../services/storage';
import { ClientFormData, ensureOnlineOrNotify, initialFormState } from '../utils/clientHelpers';
import {
    buildClientEditFormData,
    computeClientProjectItemsAndTotal,
    recordInitialDpTransaction,
    resolveUpdatedPaymentStatus,
    syncDpTransactionOnEdit,
} from '../utils/clientFormSubmission';
import { DocumentToView } from './useClientDocumentActions';
import { generateUUID } from '../../../utils/uuid';
import { appAlert } from '../../../shared/ui/ConfirmDialog';

interface UseClientFormHandlerParams {
    clients: Client[];
    setClients: React.Dispatch<React.SetStateAction<Client[]>>;
    projects: Project[];
    setProjects: React.Dispatch<React.SetStateAction<Project[]>>;
    packages: Package[];
    addOns: AddOn[];
    transactions: Transaction[];
    setTransactions: React.Dispatch<React.SetStateAction<Transaction[]>>;
    cards: Card[];
    setCards: React.Dispatch<React.SetStateAction<Card[]>>;
    promoCodes: PromoCode[];
    setPromoCodes: React.Dispatch<React.SetStateAction<PromoCode[]>>;
    userProfile: Profile;
    showNotification: (msg: string) => void;
    clientForDetail: Client | null;
    setClientForDetail: React.Dispatch<React.SetStateAction<Client | null>>;
    documentToView: DocumentToView | null;
    setDocumentToView: React.Dispatch<React.SetStateAction<DocumentToView | null>>;
    setIsSignatureModalOpen: (isOpen: boolean) => void;
}

export const useClientFormHandler = ({
    clients,
    setClients,
    projects,
    setProjects,
    packages,
    addOns,
    transactions,
    setTransactions,
    cards,
    setCards,
    promoCodes,
    setPromoCodes,
    userProfile,
    showNotification,
    clientForDetail,
    setClientForDetail,
    documentToView,
    setDocumentToView,
    setIsSignatureModalOpen,
}: UseClientFormHandlerParams) => {
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [modalMode, setModalMode] = useState<'add' | 'edit'>('add');
    const [selectedClient, setSelectedClient] = useState<Client | null>(null);
    const [selectedProject, setSelectedProject] = useState<Project | null>(null);
    const [formData, setFormData] = useState<ClientFormData>(initialFormState);

    const handleOpenModal = (mode: 'add' | 'edit', client?: Client, project?: Project) => {
        setModalMode(mode);
        if (mode === 'edit' && client) {
            const freshClient = clients.find(c => c.id === client.id) || client;
            setSelectedClient(freshClient);

            const clientProjects = projects.filter(p => p.clientId === freshClient.id);
            const mostRecentProj = clientProjects.length > 0
                ? [...clientProjects].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())[0]
                : null;
            const targetProject =
                project ||
                mostRecentProj ||
                (freshClient as Client & { mostRecentProject?: Project }).mostRecentProject ||
                null;
            const latestProject = targetProject ? projects.find(p => p.id === targetProject.id) : undefined;
            const freshProject = targetProject
                ? {
                      ...targetProject,
                      ...(latestProject || {}),
                      addOns: latestProject?.addOns?.length ? latestProject.addOns : targetProject.addOns || [],
                      additionalPackages: latestProject?.additionalPackages?.length
                          ? latestProject.additionalPackages
                          : targetProject.additionalPackages || [],
                  }
                : null;
            setSelectedProject(freshProject);
            setFormData(
                buildClientEditFormData({
                    freshClient,
                    freshProject,
                    packages,
                    addOns,
                    transactions,
                }),
            );
        } else if (mode === 'add' && client) {
            setSelectedClient(client);
            setFormData({
                ...initialFormState,
                clientId: client.id,
                clientName: client.name,
                avatarUrl: client.avatarUrl || '',
                email: client.email || '',
                phone: client.phone,
                whatsapp: client.whatsapp || client.phone,
                instagram: client.instagram || '',
                clientType: client.clientType,
                address: client.address || '',
                homeAddress: client.homeAddress || '',
                customItems: [],
            });
        } else {
            setSelectedClient(null);
            setSelectedProject(null);
            setFormData({
                ...initialFormState,
                projectType: userProfile.projectTypes[0] || '',
                customItems: [],
            });
        }

        setIsModalOpen(true);
    };

    const handleCloseModal = () => {
        setIsModalOpen(false);
        setIsSignatureModalOpen(false);
    };

    const handleFormChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
        const { name, value, type } = e.target;
        if (type === 'checkbox') {
            const { id, checked } = e.target as HTMLInputElement;
            setFormData(prev => ({
                ...prev,
                selectedAddOnIds: checked
                    ? [...prev.selectedAddOnIds, id]
                    : prev.selectedAddOnIds.filter(addOnId => addOnId !== id),
                selectedAddOnPriceOverrides: checked
                    ? prev.selectedAddOnPriceOverrides
                    : Object.fromEntries(Object.entries(prev.selectedAddOnPriceOverrides).filter(([addOnId]) => addOnId !== id)),
            }));
            return;
        }

        setFormData(prev => {
            if (name === 'packageId') {
                const pkg = packages.find(p => p.id === value);
                if (pkg && Array.isArray(pkg.durationOptions) && pkg.durationOptions.length > 0) {
                    const defaultOpt = pkg.durationOptions.find(o => o.default) || pkg.durationOptions[0];
                    return {
                        ...prev,
                        [name]: value,
                        durationSelection: defaultOpt.label,
                        unitPrice: Number(defaultOpt.price),
                    };
                }
                return {
                    ...prev,
                    [name]: value,
                    durationSelection: '',
                    unitPrice: pkg ? pkg.price : undefined,
                };
            }

            if (name === 'durationSelection') {
                const pkg = packages.find(p => p.id === prev.packageId);
                if (pkg && Array.isArray(pkg.durationOptions)) {
                    const opt = pkg.durationOptions.find(o => o.label === value);
                    if (opt) return { ...prev, durationSelection: value, unitPrice: Number(opt.price) };
                }
                return { ...prev, durationSelection: value };
            }

            const updated = { ...prev, [name]: value };
            if (modalMode === 'add' && (name === 'clientName' || name === 'projectType')) {
                const previousGeneratedName = `${prev.projectType} ${prev.clientName}`.trim();
                const projectNameWasGenerated = !prev.projectName.trim() || prev.projectName.trim() === previousGeneratedName;
                if (projectNameWasGenerated) {
                    updated.projectName = `${updated.projectType} ${updated.clientName}`.trim();
                }
            }
            return updated;
        });
    };

    const handleFormSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!ensureOnlineOrNotify(showNotification)) return;

        const selectedPackage = packages.find(p => p.id === formData.packageId);
        if (!selectedPackage && !formData.projectId) {
            appAlert('Harap pilih minimal 1 Package Utama.');
            return;
        }

        if (modalMode === 'add') {
            const { additionalPackageRecords, allProjectAddOns, customCosts, finalDiscountAmount, promoCode, totalProject } =
                computeClientProjectItemsAndTotal({
                    formData,
                    packages,
                    addOns,
                    promoCodes,
                    selectedPackage,
                    includeOverrides: false,
                });

            let clientId = selectedClient?.id;
            if (!selectedClient) {
                try {
                    const created = await createClientRow({
                        name: formData.clientName,
                        avatarUrl: formData.avatarUrl || undefined,
                        email: formData.email?.trim() || '',
                        phone: formData.phone,
                        whatsapp: formData.whatsapp || formData.phone,
                        instagram: formData.instagram || undefined,
                        clientType: formData.clientType,
                        since: new Date().toISOString().split('T')[0],
                        status: ClientStatus.ACTIVE,
                        lastContact: new Date().toISOString(),
                        portalAccessId: generateUUID(),
                        address: formData.address || undefined,
                        homeAddress: formData.homeAddress || undefined,
                    } as Omit<Client, 'id'>);
                    clientId = created.id;
                    setClients(prev => [created, ...prev.filter(c => c.id !== created.id)]);
                } catch {
                    showNotification(!navigator.onLine ? 'Harus online untuk melakukan perubahan' : 'Gagal menyimpan pengantin ke database. Coba lagi.');
                    return;
                }
            } else if (formData.avatarUrl && formData.avatarUrl !== selectedClient.avatarUrl) {
                try {
                    const updated = await updateClientRow(selectedClient.id, { avatarUrl: formData.avatarUrl });
                    setClients(prev => prev.map(client => (client.id === updated.id ? updated : client)));
                } catch {
                    showNotification('Gagal menyimpan foto profil pengantin. Coba lagi.');
                    return;
                }
            }

            const dpAmount = Number(formData.dp) || 0;
            const remainingPayment = totalProject - dpAmount;
            let dpProofUrl: string | undefined;
            if (formData.dpProofFile) {
                try {
                    dpProofUrl = await uploadDpProof(formData.dpProofFile);
                } catch (error) {
                    console.error('[ClientForm] DP proof upload failed:', error);
                    showNotification('Gagal mengunggah bukti transfer DP. Acara belum disimpan.');
                    return;
                }
            }

            try {
                const createdProject = await createProjectRow({
                    projectName: formData.projectName,
                    clientName: formData.clientName,
                    clientId: clientId!,
                    projectType: formData.projectType,
                    packageName: selectedPackage?.name || 'Package Acara',
                    packageId: selectedPackage?.id,
                    date: formData.date,
                    location: formData.location,
                    status: 'Dikonfirmasi',
                    totalCost: totalProject,
                    amountPaid: dpAmount,
                    paymentStatus:
                        dpAmount > 0
                            ? remainingPayment <= 0
                                ? PaymentStatus.LUNAS
                                : PaymentStatus.DP_TERBAYAR
                            : PaymentStatus.BELUM_BAYAR,
                    durationSelection: formData.durationSelection || undefined,
                    unitPrice: formData.unitPrice !== undefined ? Number(formData.unitPrice) : undefined,
                    notes: formData.notes || undefined,
                    accommodation: formData.accommodation || undefined,
                    driveLink: formData.driveLink || undefined,
                    promoCodeId: formData.promoCodeId || undefined,
                    discountAmount: finalDiscountAmount > 0 ? finalDiscountAmount : undefined,
                    address: formData.address || undefined,
                    printingCost: undefined,
                    transportCost: undefined,
                    completedDigitalItems: [],
                    dpProofUrl,
                    addOns: allProjectAddOns,
                    additionalPackages: additionalPackageRecords,
                    customCosts,
                });
                const mergedProject: Project = {
                    ...createdProject,
                    addOns: allProjectAddOns,
                    additionalPackages: additionalPackageRecords,
                    customCosts,
                };
                setProjects(prev => [mergedProject, ...prev.filter(p => p.id !== mergedProject.id)]);

                await recordInitialDpTransaction({
                    project: mergedProject,
                    dpDestinationCardId: formData.dpDestinationCardId,
                    cards,
                    setTransactions,
                    setCards,
                });
            } catch {
                showNotification(!navigator.onLine ? 'Harus online untuk melakukan perubahan' : 'Gagal membuat Acara Pernikahan di database. Coba lagi.');
                return;
            }

            if (promoCode) {
                setPromoCodes(prev => prev.map(p => (p.id === promoCode.id ? { ...p, usageCount: p.usageCount + 1 } : p)));
            }
            showNotification(`Pengantin ${formData.clientName} dan Acara Pernikahan baru berhasil ditambahkan.`);
            handleCloseModal();
            setFormData(initialFormState);
            setSelectedClient(null);
            setSelectedProject(null);
            return;
        }

        if (!selectedClient) {
            appAlert('Data pengantin tidak ditemukan untuk mode edit.');
            return;
        }

        const existingClient = clients.find(c => c.id === selectedClient.id) || selectedClient;
        let existingProject = selectedProject
            ? projects.find(p => p.id === selectedProject.id) || selectedProject
            : projects.find(p => p.clientId === existingClient.id) || null;

        let dpProofUrl = existingProject?.dpProofUrl || formData.dpProofUrl || undefined;
        if (formData.dpProofFile) {
            try {
                dpProofUrl = await uploadDpProof(formData.dpProofFile);
            } catch (error) {
                console.error('[ClientForm] DP proof upload failed:', error);
                showNotification('Gagal mengunggah bukti transfer DP. Perubahan acara belum disimpan.');
                return;
            }
        }

        const updatedClientPayload: Client = {
            ...existingClient,
            name: formData.clientName?.trim() || existingClient.name,
            avatarUrl: formData.avatarUrl || existingClient.avatarUrl,
            email: formData.email !== undefined ? formData.email.trim() : existingClient.email || '',
            phone: formData.phone?.trim() || existingClient.phone,
            whatsapp: formData.whatsapp?.trim() || formData.phone?.trim() || existingClient.whatsapp || existingClient.phone,
            instagram: formData.instagram !== undefined ? formData.instagram.trim() || undefined : existingClient.instagram,
            clientType: (formData.clientType as ClientType) || existingClient.clientType,
            address: formData.address !== undefined ? formData.address : existingClient.address || '',
            homeAddress: formData.homeAddress !== undefined ? formData.homeAddress : existingClient.homeAddress || '',
            status: existingClient.status,
            since: existingClient.since,
            portalAccessId: existingClient.portalAccessId,
            lastContact: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
        };

        try {
            const updatedClientRowResult = await updateClientRow(existingClient.id, {
                name: updatedClientPayload.name,
                avatarUrl: updatedClientPayload.avatarUrl,
                email: updatedClientPayload.email || '',
                phone: updatedClientPayload.phone,
                whatsapp: updatedClientPayload.whatsapp,
                instagram: updatedClientPayload.instagram || undefined,
                clientType: updatedClientPayload.clientType,
                lastContact: updatedClientPayload.lastContact,
                address: updatedClientPayload.address || undefined,
                homeAddress: updatedClientPayload.homeAddress || undefined,
            });
            const finalClient: Client = { ...existingClient, ...updatedClientRowResult, ...updatedClientPayload };
            setClients(prev => prev.map(c => (c.id === finalClient.id ? finalClient : c)));
            if (finalClient.name !== existingClient.name) {
                setProjects(prev => prev.map(p => (p.clientId === finalClient.id ? { ...p, clientName: finalClient.name } : p)));
            }
            if (clientForDetail?.id === finalClient.id) setClientForDetail(finalClient);
        } catch (err) {
            console.warn('Gagal update data pengantin di DB, fallback update lokal:', err);
            setClients(prev => prev.map(c => (c.id === updatedClientPayload.id ? updatedClientPayload : c)));
            if (updatedClientPayload.name !== existingClient.name) {
                setProjects(prev => prev.map(p => (p.clientId === updatedClientPayload.id ? { ...p, clientName: updatedClientPayload.name } : p)));
            }
            if (clientForDetail?.id === updatedClientPayload.id) setClientForDetail(updatedClientPayload);
        }

        const existingProjectPkgId = existingProject?.packageId;
        const existingProjectPkgName = existingProject?.packageName?.toLowerCase().trim();
        const editPackage =
            selectedPackage ||
            (existingProjectPkgId ? packages.find(p => p.id === existingProjectPkgId) : undefined) ||
            (existingProjectPkgName
                ? packages.find(p => p.name?.toLowerCase().trim() === existingProjectPkgName)
                : undefined);

        const resolvedPackageName = editPackage?.name || existingProject?.packageName || formData.projectName || 'Package Acara';
        const resolvedPackageId = editPackage?.id || formData.packageId || existingProject?.packageId || '';

        const { additionalPackageRecords, allProjectAddOns, customCosts, finalDiscountAmount, totalProject } =
            computeClientProjectItemsAndTotal({
                formData,
                packages,
                addOns,
                promoCodes,
                selectedPackage: editPackage,
                existingProject,
                includeOverrides: true,
            });

        const oldAmountPaid = Number(existingProject?.amountPaid) || 0;
        const newAmountPaid = formData.dp !== '' && formData.dp !== undefined ? Number(formData.dp) || 0 : oldAmountPaid;
        const newPaymentStatus = resolveUpdatedPaymentStatus(existingProject, oldAmountPaid, newAmountPaid, totalProject);

        if (!existingProject && !formData.projectName && !formData.projectType && !formData.date && !formData.location && !formData.packageId) {
            showNotification('Data pengantin berhasil diperbarui.');
            handleCloseModal();
            setFormData(initialFormState);
            setSelectedClient(null);
            setSelectedProject(null);
            return;
        }

        if (!existingProject && (formData.projectName || formData.projectType || formData.location || formData.packageId)) {
            try {
                const createdProject = await createProjectRow({
                    projectName: formData.projectName || `${formData.clientName} Wedding`,
                    clientName: formData.clientName,
                    clientId: updatedClientPayload.id,
                    projectType: formData.projectType || 'Wedding',
                    packageName: resolvedPackageName,
                    packageId: resolvedPackageId,
                    date: formData.date,
                    location: formData.location || '',
                    status: 'Dikonfirmasi',
                    totalCost: totalProject,
                    amountPaid: newAmountPaid,
                    paymentStatus: newPaymentStatus,
                    dpProofUrl,
                    durationSelection: formData.durationSelection || undefined,
                    unitPrice: formData.unitPrice !== undefined ? Number(formData.unitPrice) : undefined,
                    notes: formData.notes || undefined,
                    accommodation: formData.accommodation || undefined,
                    driveLink: formData.driveLink || undefined,
                    promoCodeId: formData.promoCodeId || undefined,
                    discountAmount: finalDiscountAmount > 0 ? finalDiscountAmount : undefined,
                    address: formData.address || undefined,
                    addOns: allProjectAddOns,
                    additionalPackages: additionalPackageRecords,
                    customCosts,
                });
                setProjects(prev => [createdProject, ...prev.filter(p => p.id !== createdProject.id)]);
                setSelectedProject(createdProject);
                existingProject = createdProject;
            } catch (err) {
                console.error('Gagal membuat acara baru untuk pengantin yang belum punya acara:', err);
                showNotification(
                    !navigator.onLine
                        ? 'Harus online untuk melakukan perubahan'
                        : 'Data pengantin tersimpan, tetapi acara gagal disimpan. Periksa koneksi database dan coba lagi.',
                );
                return;
            }
        }

        if (existingProject) {
            await syncDpTransactionOnEdit({
                existingProject,
                oldAmountPaid,
                newAmountPaid,
                projectName: formData.projectName,
                dpDestinationCardId: formData.dpDestinationCardId,
                transactions,
                cards,
                setTransactions,
                setCards,
                showNotification,
            });

            const updatedProjectPayload: Project = {
                ...existingProject,
                projectName: formData.projectName?.trim() || existingProject.projectName,
                clientName: formData.clientName?.trim() || existingProject.clientName,
                clientId: updatedClientPayload.id,
                projectType: formData.projectType || existingProject.projectType,
                packageName: resolvedPackageName,
                packageId: resolvedPackageId,
                additionalPackages: additionalPackageRecords,
                date: formData.date,
                location: formData.location !== undefined ? formData.location : existingProject.location,
                address: formData.address !== undefined ? formData.address : existingProject.address || updatedClientPayload.address || '',
                status: existingProject.status,
                totalCost: totalProject,
                amountPaid: newAmountPaid,
                paymentStatus: newPaymentStatus,
                dpProofUrl,
                durationSelection: formData.durationSelection || existingProject.durationSelection,
                unitPrice: formData.unitPrice !== undefined ? Number(formData.unitPrice) : existingProject.unitPrice,
                notes: formData.notes !== undefined ? formData.notes : existingProject.notes,
                accommodation: formData.accommodation !== undefined ? formData.accommodation : existingProject.accommodation,
                driveLink: formData.driveLink !== undefined ? formData.driveLink : existingProject.driveLink,
                promoCodeId: formData.promoCodeId || existingProject.promoCodeId,
                discountAmount: finalDiscountAmount > 0 ? finalDiscountAmount : existingProject.discountAmount,
                addOns: allProjectAddOns,
                customCosts,
            };

            try {
                const updatedProjectRowResult = await updateProjectRow(existingProject.id, {
                    projectName: updatedProjectPayload.projectName,
                    clientName: updatedProjectPayload.clientName,
                    clientId: updatedProjectPayload.clientId,
                    projectType: updatedProjectPayload.projectType,
                    packageName: updatedProjectPayload.packageName,
                    packageId: updatedProjectPayload.packageId,
                    date: updatedProjectPayload.date,
                    location: updatedProjectPayload.location,
                    status: updatedProjectPayload.status,
                    totalCost: updatedProjectPayload.totalCost,
                    amountPaid: updatedProjectPayload.amountPaid,
                    paymentStatus: updatedProjectPayload.paymentStatus,
                    dpProofUrl: updatedProjectPayload.dpProofUrl,
                    durationSelection: updatedProjectPayload.durationSelection || undefined,
                    unitPrice: updatedProjectPayload.unitPrice !== undefined ? Number(updatedProjectPayload.unitPrice) : undefined,
                    notes: updatedProjectPayload.notes || undefined,
                    accommodation: updatedProjectPayload.accommodation || undefined,
                    driveLink: updatedProjectPayload.driveLink || undefined,
                    promoCodeId: updatedProjectPayload.promoCodeId || undefined,
                    discountAmount: updatedProjectPayload.discountAmount || undefined,
                    address: updatedProjectPayload.address || undefined,
                    addOns: allProjectAddOns,
                    additionalPackages: additionalPackageRecords,
                    customCosts,
                });

                const finalMergedProject: Project = {
                    ...existingProject,
                    ...updatedProjectRowResult,
                    ...updatedProjectPayload,
                    addOns: allProjectAddOns,
                    additionalPackages: additionalPackageRecords,
                    customCosts,
                };
                setProjects(prev => prev.map(p => (p.id === finalMergedProject.id ? finalMergedProject : p)));

                if (documentToView?.type === 'invoice' && documentToView.project.id === finalMergedProject.id) {
                    setDocumentToView({ type: 'invoice', project: finalMergedProject });
                }
            } catch (err) {
                console.error('Gagal update Acara Pernikahan di DB:', err);
                showNotification(
                    !navigator.onLine
                        ? 'Harus online untuk melakukan perubahan'
                        : 'Data pengantin tersimpan, tetapi perubahan acara gagal disimpan. Coba lagi.',
                );
                return;
            }
        }

        showNotification(`Data pengantin dan Acara Pernikahan berhasil diperbarui.`);
        handleCloseModal();
        setFormData(initialFormState);
        setSelectedClient(null);
        setSelectedProject(null);
    };

    return {
        isModalOpen,
        setIsModalOpen,
        modalMode,
        selectedClient,
        selectedProject,
        formData,
        setFormData,
        handleOpenModal,
        handleCloseModal,
        handleFormChange,
        handleFormSubmit,
    };
};
