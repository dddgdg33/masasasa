import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
    BookingStatus,
    Card,
    Client,
    ClientStatus,
    ClientType,
    ContactChannel,
    Lead,
    LeadStatus,
    Notification,
    Package,
    Profile,
    Project,
    PromoCode,
    Transaction,
    TransactionType,
    ViewType,
} from '../../../types';
import type { Booking } from '../../../types/bookings';
import { cleanPhoneNumber } from '../../../constants';
import { useAddOnsQuery, usePackagesQuery, useProjectPackageIdsQuery } from '../../../hooks/queries';
import { createClient, deleteClient } from '../../../services/clients';
import { createBooking, updateBooking } from '../../../services/bookings';
import { createLead as createLeadRow, updateLead as updateLeadRow } from '../../../services/leads';
import { uploadDpProof } from '../../../services/storage';
import { createTransaction } from '../../../services/transactions';
import { getPackageTerms } from '../../packages/packageTerms';
import { getWorkflows } from '../../packages/workflows';
import { clearPublicDrafts, hydrateForm, readPackagesDraft, writePackagesDraft } from '../utils/publicDraftStore';
import { mergeById, mergeTransaction } from '../utils/publicBookingWrites';
import { toPublicNameSlug } from '../../../utils/publicRouting';
import { generateUUID } from '../../../utils/uuid';
import { formatCurrency } from '../../../utils/currency';
import { appAlert } from '../../../shared/ui/ConfirmDialog';

export interface OptionalPackageSelection {
    id: string;
    name: string;
    price: number;
    selectedDuration?: string;
}

const initialForm = {
    clientName: '',
    email: '',
    phone: '',
    instagram: '',
    date: '',
    location: '',
    transportCost: '',
    selectedAddOnIds: [] as string[],
    promoCode: '',
    dp: '',
    durationSelection: '' as string,
    unitPrice: undefined as number | undefined,
};

export type PublicPackagesFormData = typeof initialForm;

interface UsePublicPackagesBookingParams {
    userProfile: Profile;
    setClients: React.Dispatch<React.SetStateAction<Client[]>>;
    setProjects: React.Dispatch<React.SetStateAction<Project[]>>;
    setBookings: React.Dispatch<React.SetStateAction<Booking[]>>;
    setTransactions: React.Dispatch<React.SetStateAction<Transaction[]>>;
    setCards: React.Dispatch<React.SetStateAction<Card[]>>;
    setLeads: React.Dispatch<React.SetStateAction<Lead[]>>;
    addNotification: (notification: Omit<Notification, 'id' | 'timestamp' | 'isRead'>) => void;
    cards: Card[];
    promoCodes: PromoCode[];
    setPromoCodes: React.Dispatch<React.SetStateAction<PromoCode[]>>;
    leads: Lead[];
}

export function usePublicPackagesBooking({
    userProfile,
    setClients,
    setBookings,
    setTransactions,
    setCards,
    setLeads,
    addNotification,
    cards,
    promoCodes,
    setPromoCodes,
    leads,
}: UsePublicPackagesBookingParams) {
    const packagesQuery = usePackagesQuery();
    const addOnsQuery = useAddOnsQuery();
    const { data: projectPackageIds } = useProjectPackageIdsQuery();
    const packages = packagesQuery.data ?? [];
    const addOns = addOnsQuery.data ?? [];
    const isLoading = packagesQuery.isLoading || addOnsQuery.isLoading;
    const error = packagesQuery.isError || addOnsQuery.isError
        ? 'Gagal memuat data. Silakan coba lagi nanti.'
        : null;

    const [selectedRegion, setSelectedRegion] = useState<string | null>(() => {
        try {
            const hash = window.location.hash;
            const hashQuery = hash.includes('?') ? hash.substring(hash.indexOf('?') + 1) : '';
            const params = new URLSearchParams(hashQuery || window.location.search);
            const region = params.get('region');
            return region?.trim() ? region.toLowerCase().trim() : null;
        } catch (e) {
            console.warn('Failed to parse region from URL:', e);
            return null;
        }
    });

    const urlLeadId = useMemo(() => {
        try {
            const hash = window.location.hash;
            const hashQuery = hash.includes('?') ? hash.substring(hash.indexOf('?') + 1) : '';
            const params = new URLSearchParams(hashQuery || window.location.search);
            return params.get('lid') || params.get('leadId') || params.get('leadName') || null;
        } catch {
            return null;
        }
    }, []);

    const { refetch: refetchPackages } = packagesQuery;
    const { refetch: refetchAddOns } = addOnsQuery;
    const retryLoadData = useCallback(() => {
        void Promise.all([refetchPackages(), refetchAddOns()]);
    }, [refetchPackages, refetchAddOns]);

    const visiblePackages = useMemo(() => {
        if (!Array.isArray(packages)) return [];
        let list = packages;
        if (selectedRegion) {
            list = packages.filter(p => {
                const pkgRegion = p.region ? String(p.region).toLowerCase().trim() : '';
                return pkgRegion === selectedRegion.toLowerCase().trim();
            });
        }
        const order = userProfile?.publicPageConfig?.packageOrder;
        if (order && order.length > 0) {
            const orderMap = new Map(order.map((id, idx) => [id, idx]));
            return [...list].sort((a, b) => {
                const idxA = orderMap.has(a.id) ? orderMap.get(a.id)! : 999999;
                const idxB = orderMap.has(b.id) ? orderMap.get(b.id)! : 999999;
                return idxA - idxB;
            });
        }
        return list;
    }, [packages, selectedRegion, userProfile?.publicPageConfig?.packageOrder]);

    const visibleAddOns = useMemo(() => {
        if (!Array.isArray(addOns)) return [];
        let list = addOns;
        if (selectedRegion) {
            list = addOns.filter(a => {
                const addonRegion = a.region ? String(a.region).toLowerCase().trim() : '';
                return addonRegion === selectedRegion.toLowerCase().trim();
            });
        }
        const order = userProfile?.publicPageConfig?.addOnOrder;
        if (order && order.length > 0) {
            const orderMap = new Map(order.map((id, idx) => [id, idx]));
            return [...list].sort((a, b) => {
                const idxA = orderMap.has(a.id) ? orderMap.get(a.id)! : 999999;
                const idxB = orderMap.has(b.id) ? orderMap.get(b.id)! : 999999;
                return idxA - idxB;
            });
        }
        return list;
    }, [addOns, selectedRegion, userProfile?.publicPageConfig?.addOnOrder]);

    const packagesDraft = useMemo(() => readPackagesDraft(urlLeadId), [urlLeadId]);

    const [bookingModal, setBookingModal] = useState<{ isOpen: boolean; pkg: Package | null }>({ isOpen: false, pkg: null });
    const [draftPackageId, setDraftPackageId] = useState<string | null>(packagesDraft?.packageId || null);
    const [optionalPackages, setOptionalPackages] = useState<OptionalPackageSelection[]>(packagesDraft?.optionalPackages ?? []);
    const [formData, setFormData] = useState<PublicPackagesFormData>(() => hydrateForm(initialForm, packagesDraft?.form));
    const [paymentProof, setPaymentProof] = useState<File | null>(null);
    const [paymentProofPreviewUrl, setPaymentProofPreviewUrl] = useState<string | null>(null);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [isSubmitted, setIsSubmitted] = useState(false);
    const [promoFeedback, setPromoFeedback] = useState({ type: '', message: '' });

    // Pratinjau lokal (object URL) agar pengguna memastikan bukti transfer yang dipilih benar.
    useEffect(() => {
        if (!paymentProof || !paymentProof.type.startsWith('image/')) {
            setPaymentProofPreviewUrl(null);
            return;
        }
        const previewUrl = URL.createObjectURL(paymentProof);
        setPaymentProofPreviewUrl(previewUrl);
        return () => URL.revokeObjectURL(previewUrl);
    }, [paymentProof]);

    useEffect(() => {
        if (!draftPackageId) return;
        const matched = visiblePackages.find(p => p.id === draftPackageId);
        setDraftPackageId(null);
        if (matched) {
            setBookingModal({ isOpen: true, pkg: matched });
        }
    }, [draftPackageId, visiblePackages]);

    useEffect(() => {
        if (isSubmitted) return;
        const packageId = bookingModal.pkg?.id ?? draftPackageId ?? '';
        const hasDraft = packageId !== '' || optionalPackages.length > 0
            || Object.entries(formData).some(([, value]) => {
                if (Array.isArray(value)) return value.length > 0;
                return value !== '' && value !== undefined;
            });
        if (!hasDraft) return;
        writePackagesDraft(urlLeadId, { packageId, optionalPackages, form: formData });
    }, [urlLeadId, bookingModal.pkg, draftPackageId, optionalPackages, formData, isSubmitted]);

    const packagesByCategory = useMemo(() => {
        const grouped: Record<string, Package[]> = {};
        if (!Array.isArray(visiblePackages)) {
            console.error('visiblePackages is not an array:', visiblePackages);
            return {};
        }

        const categoryOrder: string[] = [];
        for (const pkg of visiblePackages) {
            if (!pkg) continue;
            const category = pkg.category || 'Lainnya';
            if (!grouped[category]) {
                grouped[category] = [];
                categoryOrder.push(category);
            }
            grouped[category].push(pkg);
        }

        const orderedGrouped: Record<string, Package[]> = {};
        categoryOrder.forEach(category => {
            orderedGrouped[category] = grouped[category];
        });
        return orderedGrouped;
    }, [visiblePackages]);

    const mostPopularPackageId = useMemo(() => {
        const ids = projectPackageIds ?? [];
        if (ids.length === 0) return null;
        const packageCounts = ids.reduce((acc, id) => {
            acc[id] = (acc[id] || 0) + 1;
            return acc;
        }, {} as Record<string, number>);
        if (Object.keys(packageCounts).length === 0) return null;
        return Object.keys(packageCounts).sort((a, b) => packageCounts[b] - packageCounts[a])[0];
    }, [projectPackageIds]);

    const activeWorkflows = useMemo(
        () => getWorkflows(userProfile?.publicPageConfig),
        [userProfile?.publicPageConfig],
    );

    const activePackageTerms = useMemo(
        () => getPackageTerms(userProfile?.publicPageConfig?.packageTerms),
        [userProfile?.publicPageConfig?.packageTerms],
    );

    const whatsappUrl = useMemo(() => {
        if (!bookingModal.pkg || !isSubmitted) return '';
        const message = `Halo, saya ${formData.clientName}, baru saja melakukan booking untuk Package "${bookingModal.pkg.name}". Mohon untuk diproses. Terima kasih.`;
        return `https://wa.me/${cleanPhoneNumber(userProfile.phone)}?text=${encodeURIComponent(message)}`;
    }, [isSubmitted, formData.clientName, bookingModal.pkg, userProfile.phone]);

    const { discountAmount, totalProject, discountText } = useMemo(() => {
        if (!bookingModal.pkg) return { discountAmount: 0, totalProject: 0, discountText: '' };
        let packagePrice = bookingModal.pkg.price;
        const opts = bookingModal.pkg.durationOptions;
        if (opts && opts.length > 0) {
            const selected = opts.find(o => o.label === formData.durationSelection) || opts.find(o => o.default) || opts[0];
            packagePrice = selected?.price ?? bookingModal.pkg.price;
        }
        const addOnsPrice = visibleAddOns
            .filter(addon => formData.selectedAddOnIds.includes(addon.id))
            .reduce((sum, addon) => sum + addon.price, 0);

        const optionalPackagesPrice = optionalPackages.reduce((sum, opt) => sum + (opt.price || 0), 0);
        const transportFee = Number(formData.transportCost) || 0;
        const totalBeforeDiscount = packagePrice + addOnsPrice + optionalPackagesPrice;
        let nextDiscountAmount = 0;
        let nextDiscountText = '';

        const enteredPromoCode = formData.promoCode.toUpperCase().trim();
        if (enteredPromoCode) {
            const promoCode = promoCodes.find(p => p.code === enteredPromoCode && p.isActive);
            if (promoCode) {
                const isExpired = promoCode.expiryDate && new Date(promoCode.expiryDate) < new Date();
                const isMaxedOut = promoCode.maxUsage != null && promoCode.usageCount >= promoCode.maxUsage;
                if (!isExpired && !isMaxedOut) {
                    if (promoCode.discountType === 'percentage') {
                        nextDiscountAmount = (totalBeforeDiscount * promoCode.discountValue) / 100;
                        nextDiscountText = `${promoCode.discountValue}%`;
                    } else {
                        nextDiscountAmount = promoCode.discountValue;
                        nextDiscountText = formatCurrency(promoCode.discountValue);
                    }
                }
            }
        }

        const nextTotalProject = totalBeforeDiscount - nextDiscountAmount + transportFee;
        return { discountAmount: nextDiscountAmount, totalProject: nextTotalProject, discountText: nextDiscountText };
    }, [formData.selectedAddOnIds, formData.promoCode, formData.transportCost, formData.durationSelection, bookingModal.pkg, visibleAddOns, promoCodes, optionalPackages]);

    useEffect(() => {
        const enteredPromoCode = formData.promoCode.toUpperCase().trim();
        let next = { type: '', message: '' };
        if (enteredPromoCode) {
            const promoCode = promoCodes.find(p => p.code === enteredPromoCode && p.isActive);
            if (!promoCode) {
                next = { type: 'error', message: 'Kode promo tidak ditemukan.' };
            } else {
                const isExpired = promoCode.expiryDate && new Date(promoCode.expiryDate) < new Date();
                const isMaxedOut = promoCode.maxUsage != null && promoCode.usageCount >= promoCode.maxUsage;
                next = !isExpired && !isMaxedOut
                    ? { type: 'success', message: discountAmount > 0 ? `Kode promo diterapkan! Diskon ${discountText}.` : 'Kode promo diterapkan.' }
                    : { type: 'error', message: 'Kode promo tidak valid atau sudah habis.' };
            }
        }
        setPromoFeedback(prev => (prev.type === next.type && prev.message === next.message ? prev : next));
    }, [formData.promoCode, discountAmount, discountText, promoCodes]);

    const handleOpenBookingModal = (pkg: Package) => {
        setBookingModal({ isOpen: true, pkg });
        setIsSubmitted(false);
        const defaultOpt = (pkg.durationOptions && pkg.durationOptions.length > 0)
            ? (pkg.durationOptions.find(o => o.default) || pkg.durationOptions[0])
            : undefined;
        setFormData({ ...initialForm, durationSelection: defaultOpt?.label || '', unitPrice: defaultOpt ? Number(defaultOpt.price) : pkg.price });
        setPaymentProof(null);
        setPromoFeedback({ type: '', message: '' });
    };

    const handleCloseBookingModal = () => {
        setBookingModal({ isOpen: false, pkg: null });
    };

    const handleFormChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { name, value, type } = e.target;
        if (type === 'checkbox') {
            const { id, checked } = e.target as HTMLInputElement;
            setFormData(prev => ({
                ...prev,
                selectedAddOnIds: checked ? [...prev.selectedAddOnIds, id] : prev.selectedAddOnIds.filter(addOnId => addOnId !== id),
            }));
        } else {
            setFormData(prev => ({ ...prev, [name]: value }));
        }
    };

    const handlePaymentProofFile = (file?: File) => {
        if (!file) return;
        if (!['image/png', 'image/jpeg', 'application/pdf'].includes(file.type)) {
            appAlert('Format file harus PNG, JPG, atau PDF.');
            return;
        }
        if (file.size > 10 * 1024 * 1024) {
            appAlert('Ukuran file tidak boleh melebihi 10MB.');
            return;
        }
        setPaymentProof(file);
    };

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        handlePaymentProofFile(e.target.files?.[0]);
        e.target.value = '';
    };

    const handlePaymentProofDrop = (e: React.DragEvent<HTMLDivElement>) => {
        e.preventDefault();
        handlePaymentProofFile(e.dataTransfer.files[0]);
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!bookingModal.pkg) return;
        setIsSubmitting(true);

        const dpAmount = Number(formData.dp) || 0;
        const destinationCard = cards.find(c => c.id !== 'CARD_CASH') || cards[0];
        if (dpAmount > 0 && !destinationCard) {
            appAlert('Sistem pembayaran tidak dikonfigurasi. Hubungi vendor.');
            setIsSubmitting(false);
            return;
        }

        let promoCodeAppliedId: string | undefined;
        if (discountAmount > 0 && formData.promoCode) {
            const promoCode = promoCodes.find(p => p.code === formData.promoCode.toUpperCase().trim());
            if (promoCode) promoCodeAppliedId = promoCode.id;
        }

        let proofError: unknown = null;
        const proofPromise = (paymentProof ? uploadDpProof(paymentProof) : Promise.resolve(''))
            .catch((err) => {
                proofError = err;
                return '';
            });

        const selectedAddOns = visibleAddOns.filter(addon => formData.selectedAddOnIds.includes(addon.id));
        const transportFee = Number(formData.transportCost) || 0;

        let createdClient: Client;
        let createdBooking: Booking;
        let dpProofUrl = '';
        try {
            createdClient = await createClient({
                name: formData.clientName,
                email: formData.email,
                phone: formData.phone,
                whatsapp: formData.phone || undefined,
                instagram: formData.instagram || undefined,
                since: new Date().toISOString().split('T')[0],
                status: ClientStatus.ACTIVE,
                clientType: ClientType.DIRECT,
                lastContact: new Date().toISOString(),
                portalAccessId: generateUUID(),
            });

            dpProofUrl = await proofPromise;
            if (proofError) {
                console.error('Error uploading DP proof:', proofError);
                try {
                    await deleteClient(createdClient.id);
                } catch (cleanupError) {
                    console.warn('[Booking] Gagal membersihkan klien sementara:', cleanupError);
                }
                appAlert('Gagal mengunggah bukti transfer. Silakan coba lagi.');
                setIsSubmitting(false);
                return;
            }

            createdBooking = await createBooking({
                clientId: createdClient.id,
                projectName: `${bookingModal.pkg.category} ${formData.clientName}`.trim(),
                clientName: createdClient.name,
                projectType: bookingModal.pkg.category,
                packageName: bookingModal.pkg.name,
                packageId: bookingModal.pkg.id,
                date: formData.date || undefined,
                location: formData.location || 'Akan dikonfirmasi',
                totalCost: totalProject,
                amountPaid: dpAmount,
                notes: `Booking dari halaman Package.${formData.durationSelection ? ` Durasi dipilih: ${formData.durationSelection}.` : ''}`,
                durationSelection: formData.durationSelection || undefined,
                unitPrice: formData.unitPrice !== undefined ? Number(formData.unitPrice) : undefined,
                promoCodeId: promoCodeAppliedId,
                discountAmount: discountAmount > 0 ? discountAmount : undefined,
                transportCost: transportFee > 0 ? transportFee : undefined,
                dpProofUrl: dpProofUrl || undefined,
                addOns: selectedAddOns.map(a => ({ id: a.id, name: a.name, price: a.price })),
                status: BookingStatus.BARU,
                source: 'public-packages',
            });
        } catch (err) {
            console.error('Gagal menyimpan booking ke Supabase:', err);
            appAlert('Gagal menyimpan booking. Silakan periksa koneksi dan coba lagi.');
            setIsSubmitting(false);
            return;
        }

        clearPublicDrafts(urlLeadId);
        mergeById(setClients, createdClient);
        setBookings(prev => prev.some(b => b.id === createdBooking.id) ? prev : [createdBooking, ...prev]);

        if (promoCodeAppliedId) {
            setPromoCodes(prev => prev.map(p => p.id === promoCodeAppliedId ? { ...p, usageCount: p.usageCount + 1 } : p));
        }

        const today = new Date().toISOString().split('T')[0];

        const leadTask = (async () => {
            try {
                const leadNote = urlLeadId
                    ? `Booking dari halaman Package. Booking: ${createdBooking.projectName}. Client ID: ${createdClient.id}`
                    : `Booking dari halaman Package. Acara Pernikahan: ${createdBooking.projectName}. Pengantin ID: ${createdClient.id}`;
                const existingLead = urlLeadId
                    ? (leads || []).find(l =>
                        l.id.startsWith(urlLeadId) ||
                        l.id === urlLeadId ||
                        toPublicNameSlug(l.name) === urlLeadId,
                    )
                    : undefined;
                let syncedLead: Lead | null = existingLead || null;
                if (existingLead) {
                    const updatedLead = await updateLeadRow(existingLead.id, { notes: [existingLead.notes, leadNote].filter(Boolean).join('\n') });
                    mergeById(setLeads, updatedLead);
                    syncedLead = updatedLead;
                } else {
                    const newLead = await createLeadRow({
                        name: createdClient.name,
                        contactChannel: ContactChannel.WEBSITE,
                        location: createdBooking.location,
                        status: LeadStatus.FOLLOW_UP,
                        date: new Date().toISOString(),
                        notes: leadNote,
                        whatsapp: createdClient.phone,
                    });
                    setLeads(prev => prev.some(l => l.id === newLead.id) ? prev : [newLead, ...prev]);
                    syncedLead = newLead;
                }
                if (syncedLead) {
                    const updatedBooking = await updateBooking(createdBooking.id, { leadId: syncedLead.id });
                    setBookings(prev => prev.map(b => (b.id === updatedBooking.id ? updatedBooking : b)));
                }
            } catch (err) {
                console.error('[Lead] Failed to link lead from Package page:', err);
            }
        })();

        const dpTask = (async () => {
            if (dpAmount <= 0) return;
            const localTx: Transaction = {
                id: `TRN-DP-${createdBooking.id}`,
                date: today,
                description: `DP Acara Pernikahan ${createdBooking.projectName}`,
                amount: dpAmount,
                type: TransactionType.INCOME,
                bookingId: createdBooking.id,
                category: 'DP Acara Pernikahan',
                method: 'Transfer Bank',
                cardId: destinationCard.id,
            };
            try {
                const createdTx = await createTransaction({
                    date: today,
                    description: `DP Acara Pernikahan ${createdBooking.projectName}`,
                    amount: dpAmount,
                    type: TransactionType.INCOME,
                    bookingId: createdBooking.id,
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
        })();

        await Promise.all([leadTask, dpTask]);

        addNotification({
            title: 'Booking Baru Diterima!',
            message: `Booking dari ${createdClient.name} untuk Package "${bookingModal.pkg.name}" menunggu konfirmasi.`,
            icon: 'lead',
            link: { view: ViewType.BOOKING },
        });

        setIsSubmitting(false);
        setIsSubmitted(true);
    };

    return {
        isLoading,
        error,
        retryLoadData,
        selectedRegion,
        setSelectedRegion,
        visiblePackages,
        visibleAddOns,
        packagesByCategory,
        mostPopularPackageId,
        activeWorkflows,
        activePackageTerms,
        bookingModal,
        optionalPackages,
        setOptionalPackages,
        formData,
        setFormData,
        paymentProof,
        paymentProofPreviewUrl,
        isSubmitting,
        isSubmitted,
        promoFeedback,
        discountAmount,
        totalProject,
        discountText,
        suggestedDp: totalProject * 0.3,
        whatsappUrl,
        handleOpenBookingModal,
        handleCloseBookingModal,
        handleFormChange,
        handleFileChange,
        handlePaymentProofDrop,
        handleSubmit,
    };
}
