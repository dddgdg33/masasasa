import React, { useEffect, useMemo, useRef, useState } from 'react';
import { createClient, deleteClient } from '../../../services/clients';
import { createProject } from '../../../services/projects';
import { uploadDpProof } from '../../../services/storage';
import {
    AddOn,
    BookingStatus,
    ClientStatus,
    ClientType,
    Package,
    PaymentStatus,
    Profile,
    Project,
    PublicBookingFormProps,
    ViewType,
} from '../../../types';
import { formatCurrency } from '../../../utils/currency';
import { buildPackageRegionOptions } from '../../../utils/packageRegions';
import {
    getPublicBookingRegionOptions,
    normalizePublicBookingRegion,
    resolvePackageShareIdentifier,
    toPublicNameSlug,
} from '../../../utils/publicRouting';
import { generateUUID } from '../../../utils/uuid';
import {
    clearPublicDrafts,
    hydrateForm,
    inheritFromPackagesDraft,
    isFormEmpty,
    readBookingDraft,
    readPackagesDraft,
    writeBookingDraft,
} from '../utils/publicDraftStore';
import {
    calculateBookingPricing,
    getAdditionalPackagePrice,
    initialPublicBookingFormState,
    pickLeadIdentityParams,
    readPublicBookingParams,
    recordPublicBookingDp,
    syncLeadFromPublicBooking,
} from '../utils/publicBookingHelpers';
import { appAlert } from '../../../shared/ui/ConfirmDialog';

export { getAdditionalPackagePrice };

export interface PublicBookingFormState {
    clientName: string;
    email: string;
    phone: string;
    instagram: string;
    projectType: string;
    location: string;
    date: string;
    packageId: string;
    selectedAdditionalPackageIds: string[];
    additionalPackageDurationSelections: Record<string, string>;
    selectedAddOnIds: string[];
    promoCode: string;
    dp: string;
    transportCost: string;
    durationSelection: string;
    unitPrice: number | undefined;
    address: string;
}

interface AdditionalPackageRecord {
    id: string;
    name: string;
    price: number;
    durationSelection?: string;
}

export interface SubmittedBookingSummary {
    formData: PublicBookingFormState;
    selectedPackage: Package;
    selectedAddOns: AddOn[];
    selectedAdditionalPackages: AdditionalPackageRecord[];
    totalProject: number;
    userProfile: Profile;
}

export function usePublicBookingForm({
    setClients,
    setProjects,
    packages: rawPackages = [],
    addOns,
    setTransactions,
    userProfile,
    cards,
    setCards,
    promoCodes,
    setPromoCodes,
    showNotification,
    leads,
    setLeads,
    addNotification,
}: PublicBookingFormProps) {
    const packages = rawPackages;
    const urlParams = useMemo(() => readPublicBookingParams(), []);
    const leadIdentityParams = useMemo(() => pickLeadIdentityParams(urlParams), [urlParams]);
    const leadKey = urlParams.lid || urlParams.leadId || urlParams.leadName || null;
    const packagesDraft = useMemo(() => readPackagesDraft(leadKey), [leadKey]);
    const bookingFormDefaults = useRef<PublicBookingFormState>({
        ...initialPublicBookingFormState,
        projectType: userProfile.projectTypes[0] || '',
    });
    const [formData, setFormData] = useState<PublicBookingFormState>(() => {
        const defaults = bookingFormDefaults.current;
        const ownDraft = readBookingDraft(leadKey)?.form;
        const seed = isFormEmpty(ownDraft, defaults) ? inheritFromPackagesDraft(packagesDraft) : ownDraft;
        return hydrateForm(defaults, seed);
    });
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [isSubmitted, setIsSubmitted] = useState(false);
    const [submittedData, setSubmittedData] = useState<SubmittedBookingSummary | null>(null);
    const [promoFeedback, setPromoFeedback] = useState({ type: '', message: '' });
    const [paymentProof, setPaymentProof] = useState<File | null>(null);
    const [paymentProofPreviewUrl, setPaymentProofPreviewUrl] = useState<string | null>(null);
    const [isTermsModalOpen, setIsTermsModalOpen] = useState(false);
    const formRef = useRef<HTMLDivElement>(null);
    const [leadId, setLeadId] = useState<string | null>(null);
    const [selectedRegion, setSelectedRegion] = useState<string | null>(null);
    const [isLeadDataLoaded, setIsLeadDataLoaded] = useState(false);
    const [isPackagesLoading, setIsPackagesLoading] = useState(true);
    const [isPackagePickerOpen, setIsPackagePickerOpen] = useState(false);
    const [isAdditionalPackagesOpen, setIsAdditionalPackagesOpen] = useState(false);
    const packagePickerRef = useRef<HTMLDivElement>(null);
    const packagePickerTriggerRef = useRef<HTMLButtonElement>(null);
    const [honeypot, setHoneypot] = useState('');
    const [lastSubmitTime, setLastSubmitTime] = useState(0);
    const SUBMIT_COOLDOWN = 5000;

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
        if (isSubmitted) return;
        if (isFormEmpty(formData, bookingFormDefaults.current)) return;
        writeBookingDraft(leadKey, { form: { ...formData } as Record<string, unknown> });
    }, [leadKey, formData, isSubmitted]);

    useEffect(() => {
        if (!isPackagePickerOpen) return;
        const handlePointerDown = (event: PointerEvent) => {
            if (event.target instanceof Node && !packagePickerRef.current?.contains(event.target)) {
                setIsPackagePickerOpen(false);
            }
        };
        window.addEventListener('pointerdown', handlePointerDown);
        return () => window.removeEventListener('pointerdown', handlePointerDown);
    }, [isPackagePickerOpen]);

    const updatePromoFeedback = (type: string, message: string) => {
        setPromoFeedback(prev =>
            prev.type === type && prev.message === message ? prev : { type, message },
        );
    };

    const existingRegions = useMemo(() => {
        const set = new Set<string>();
        for (const p of packages) {
            if (p.region && String(p.region).trim() !== '') set.add(String(p.region));
        }
        return Array.from(set).sort((a, b) => a.localeCompare(b));
    }, [packages]);

    const unionRegions = useMemo(
        () => buildPackageRegionOptions(existingRegions, userProfile?.publicPageConfig?.packageRegions),
        [existingRegions, userProfile?.publicPageConfig?.packageRegions],
    );

    const regionOptions = useMemo(() => getPublicBookingRegionOptions(unionRegions), [unionRegions]);

    const filteredPackages = useMemo(() => {
        const normalizedRegion = normalizePublicBookingRegion(selectedRegion);
        const filtered = normalizedRegion && normalizedRegion !== 'all'
            ? packages.filter(p => (p.region ? String(p.region).toLowerCase() : '') === normalizedRegion)
            : [...packages];
        const order = userProfile?.publicPageConfig?.packageOrder;
        if (order && order.length > 0) {
            const orderMap = new Map(order.map((id, idx) => [id, idx]));
            return [...filtered].sort((a, b) => {
                const idxA = orderMap.has(a.id) ? orderMap.get(a.id)! : 999999;
                const idxB = orderMap.has(b.id) ? orderMap.get(b.id)! : 999999;
                return idxA - idxB;
            });
        }
        return filtered;
    }, [packages, selectedRegion, userProfile?.publicPageConfig?.packageOrder]);

    const visiblePackageGroups = useMemo(() => {
        const groups = new Map<string, Package[]>();
        filteredPackages.forEach(pkg => {
            const category = pkg.category?.trim() || 'Lainnya';
            groups.set(category, [...(groups.get(category) || []), pkg]);
        });
        return Array.from(groups.entries());
    }, [filteredPackages]);

    useEffect(() => {
        if (selectedRegion) {
            setIsPackagesLoading(false);
            setFormData(prev => {
                if (prev.packageId && !filteredPackages.find(p => p.id === prev.packageId)) {
                    return { ...prev, packageId: '', durationSelection: '', unitPrice: undefined };
                }
                return prev;
            });
        }
    }, [filteredPackages, selectedRegion]);

    useEffect(() => {
        if (filteredPackages.length === 0) return;
        const packageIdentifier = urlParams.package;
        if (!packageIdentifier) return;
        const matchedPackage = resolvePackageShareIdentifier(packageIdentifier, filteredPackages);
        if (!matchedPackage) return;
        setFormData(prev => (
            prev.packageId === matchedPackage.id
                ? prev
                : { ...prev, packageId: matchedPackage.id, durationSelection: '', unitPrice: undefined }
        ));
    }, [filteredPackages, urlParams]);

    const filteredAddOns = useMemo(() => {
        const normalizedRegion = normalizePublicBookingRegion(selectedRegion);
        const filtered = normalizedRegion && normalizedRegion !== 'all'
            ? (addOns || []).filter(a => (a.region ? String(a.region).toLowerCase() : '') === normalizedRegion)
            : [...(addOns || [])];
        const order = userProfile?.publicPageConfig?.addOnOrder;
        if (order && order.length > 0) {
            const orderMap = new Map(order.map((id, idx) => [id, idx]));
            return [...filtered].sort((a, b) => {
                const idxA = orderMap.has(a.id) ? orderMap.get(a.id)! : 999999;
                const idxB = orderMap.has(b.id) ? orderMap.get(b.id)! : 999999;
                return idxA - idxB;
            });
        }
        return filtered;
    }, [addOns, selectedRegion, userProfile?.publicPageConfig?.addOnOrder]);

    useEffect(() => {
        const normalizedRegion = normalizePublicBookingRegion(urlParams.region);
        if (normalizedRegion) setSelectedRegion(normalizedRegion);
    }, [urlParams]);

    useEffect(() => {
        const id = urlParams.lid || urlParams.leadId || urlParams.leadName;
        if (id) setLeadId(id);
    }, [urlParams]);

    useEffect(() => {
        if (isLeadDataLoaded || !leadId || (leads?.length || 0) === 0) return;
        const lead = leads.find(l =>
            l.id.startsWith(leadId) || l.id === leadId || toPublicNameSlug(l.name) === leadId,
        );
        if (lead) {
            setFormData(prev => ({
                ...prev,
                clientName: lead.name || prev.clientName,
                phone: lead.whatsapp || prev.phone,
                location: lead.location || prev.location,
            }));
            setIsLeadDataLoaded(true);
        }
    }, [leads, leadId, isLeadDataLoaded]);

    useEffect(() => {
        const enteredPromoCode = formData.promoCode.toUpperCase().trim();
        if (enteredPromoCode) {
            const promoCode = promoCodes.find(p => p.code === enteredPromoCode && p.isActive);
            if (promoCode) {
                const isExpired = promoCode.expiryDate && new Date(promoCode.expiryDate) < new Date();
                const isMaxedOut = promoCode.maxUsage != null && promoCode.usageCount >= promoCode.maxUsage;
                if (!isExpired && !isMaxedOut) {
                    const discountText = promoCode.discountType === 'percentage'
                        ? `${promoCode.discountValue}%`
                        : formatCurrency(promoCode.discountValue);
                    updatePromoFeedback('success', `Kode promo diterapkan! Diskon ${discountText}.`);
                } else {
                    updatePromoFeedback('error', 'Kode promo tidak valid atau sudah habis.');
                }
            } else {
                updatePromoFeedback('error', 'Kode promo tidak ditemukan.');
            }
        } else {
            updatePromoFeedback('', '');
        }
    }, [formData.promoCode, promoCodes]);

    const { totalBeforeDiscount, discountAmount, totalProject, discountText } = useMemo(
        () => calculateBookingPricing(formData, filteredPackages, filteredAddOns, promoCodes),
        [formData, filteredPackages, filteredAddOns, promoCodes],
    );

    const handleFormChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
        const { name, value, type } = e.target;
        if (type === 'checkbox') {
            const { id, checked } = e.target as HTMLInputElement;
            setFormData(prev => ({
                ...prev,
                selectedAddOnIds: checked ? [...prev.selectedAddOnIds, id] : prev.selectedAddOnIds.filter(addOnId => addOnId !== id),
            }));
            return;
        }
        if (name === 'packageId') {
            const pkg = filteredPackages.find(p => p.id === value);
            if (pkg) {
                const opts = pkg.durationOptions;
                if (opts && opts.length > 0) {
                    const defaultOpt = opts.find(o => o.default) || opts[0];
                    setFormData(prev => ({ ...prev, packageId: value, durationSelection: defaultOpt.label, unitPrice: Number(defaultOpt.price) }));
                    return;
                }
                setFormData(prev => ({ ...prev, packageId: value, unitPrice: Number(pkg.price) }));
                return;
            }
        }
        if (name === 'durationSelection') {
            const pkg = filteredPackages.find(p => p.id === formData.packageId);
            const opts = pkg?.durationOptions;
            if (opts && opts.length > 0) {
                const opt = opts.find(o => o.label === value) || opts.find(o => o.default) || opts[0];
                if (opt) {
                    setFormData(prev => ({ ...prev, durationSelection: value, unitPrice: Number(opt.price) }));
                    return;
                }
            }
        }
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handlePackageSelection = (packageId: string) => {
        const pkg = filteredPackages.find(p => p.id === packageId);
        const defaultOpt = pkg?.durationOptions?.length
            ? pkg.durationOptions.find(o => o.default) || pkg.durationOptions[0]
            : undefined;
        setFormData(prev => ({
            ...prev,
            packageId,
            durationSelection: defaultOpt?.label || '',
            unitPrice: defaultOpt ? Number(defaultOpt.price) : pkg ? pkg.price : undefined,
        }));
    };

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            const file = e.target.files[0];
            if (file.size > 10 * 1024 * 1024) {
                showNotification('Ukuran file tidak boleh melebihi 10MB.');
                e.target.value = '';
                return;
            }
            setPaymentProof(file);
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (honeypot !== '') {
            console.warn('[Security] Bot detected - honeypot triggered');
            return;
        }
        const now = Date.now();
        if (now - lastSubmitTime < SUBMIT_COOLDOWN) {
            showNotification('Mohon tunggu beberapa detik sebelum mengirim lagi');
            return;
        }

        setLastSubmitTime(now);
        setIsSubmitting(true);
        try {
            const dpAmount = Number(formData.dp) || 0;
            const selectedPackage = filteredPackages.find(p => p.id === formData.packageId);
            if (!selectedPackage) {
                appAlert('Silakan pilih Package.');
                setIsSubmitting(false);
                return;
            }

            const destinationCard = cards.find(c => c.id !== 'CARD_CASH') || cards[0];
            if (!destinationCard) {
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
                .catch(error => {
                    proofError = error;
                    return '';
                });

            const selectedAdditionalPackages = filteredPackages.filter(p => formData.selectedAdditionalPackageIds?.includes(p.id));
            const additionalPackageRecords: AdditionalPackageRecord[] = selectedAdditionalPackages.map(pkg => ({
                id: pkg.id,
                name: pkg.name,
                price: getAdditionalPackagePrice(pkg, formData.additionalPackageDurationSelections),
                ...(formData.additionalPackageDurationSelections[pkg.id]
                    ? { durationSelection: formData.additionalPackageDurationSelections[pkg.id] }
                    : {}),
            }));
            const selectedAddOns = (addOns || []).filter(addon => formData.selectedAddOnIds.includes(addon.id));
            const remainingPayment = totalProject - dpAmount;
            const transportFee = Number(formData.transportCost) || 0;

            const createdClient = await createClient({
                name: formData.clientName,
                email: formData.email || '',
                phone: formData.phone,
                instagram: formData.instagram || undefined,
                since: new Date().toISOString().split('T')[0],
                status: ClientStatus.ACTIVE,
                clientType: ClientType.DIRECT,
                lastContact: new Date().toISOString(),
                portalAccessId: generateUUID(),
                address: formData.address || undefined,
            });

            let dpProofUrl = '';
            try {
                dpProofUrl = await proofPromise;
                if (proofError) throw proofError;
            } catch (error) {
                console.error('Error uploading DP proof:', error);
                try {
                    await deleteClient(createdClient.id);
                } catch (cleanupError) {
                    console.warn('[Booking] Gagal membersihkan klien sementara:', cleanupError);
                }
                showNotification('Gagal mengunggah bukti transfer. Silakan coba lagi.');
                setIsSubmitting(false);
                return;
            }

            const createdProject = await createProject({
                projectName: `${formData.projectType} ${formData.clientName}`.trim(),
                clientName: createdClient.name,
                clientId: createdClient.id,
                projectType: formData.projectType,
                packageName: selectedPackage.name,
                packageId: selectedPackage.id,
                date: formData.date,
                location: formData.location,
                status: 'Dikonfirmasi',
                bookingStatus: BookingStatus.BARU,
                totalCost: totalProject,
                amountPaid: dpAmount,
                paymentStatus: dpAmount > 0 ? (remainingPayment <= 0 ? PaymentStatus.LUNAS : PaymentStatus.DP_TERBAYAR) : PaymentStatus.BELUM_BAYAR,
                notes: formData.durationSelection ? `Durasi dipilih: ${formData.durationSelection}` : '',
                durationSelection: formData.durationSelection || undefined,
                unitPrice: formData.unitPrice !== undefined ? Number(formData.unitPrice) : undefined,
                promoCodeId: promoCodeAppliedId,
                discountAmount: discountAmount > 0 ? discountAmount : undefined,
                transportCost: transportFee > 0 ? transportFee : undefined,
                completedDigitalItems: [],
                dpProofUrl: dpProofUrl || undefined,
                address: formData.address || undefined,
                addOns: selectedAddOns.map(addon => ({ id: addon.id, name: addon.name, price: addon.price })),
                additionalPackages: additionalPackageRecords,
            });

            clearPublicDrafts(leadKey);
            setClients(prev => prev.some(c => c.id === createdClient.id) ? prev : [createdClient, ...prev]);
            const createdProjectWithBooking: Project = { ...createdProject, bookingStatus: BookingStatus.BARU };
            setProjects(prev => prev.some(p => p.id === createdProject.id) ? prev : [createdProjectWithBooking, ...prev]);

            if (promoCodeAppliedId) {
                setPromoCodes(prev => prev.map(p => p.id === promoCodeAppliedId ? { ...p, usageCount: p.usageCount + 1 } : p));
            }

            const today = new Date().toISOString().split('T')[0];
            await Promise.all([
                syncLeadFromPublicBooking({ leadId, leads, setLeads, createdClient, createdProject }),
                recordPublicBookingDp({ dpAmount, today, createdProject, destinationCard, setTransactions, setCards }),
            ]);

            setIsSubmitting(false);
            setIsSubmitted(true);
            setSubmittedData({
                formData: { ...formData },
                selectedPackage,
                selectedAddOns,
                selectedAdditionalPackages: additionalPackageRecords,
                totalProject,
                userProfile,
            });

            addNotification({
                title: 'Booking Baru Diterima!',
                message: `Booking dari ${createdClient.name} untuk Acara Pernikahan "${createdProjectWithBooking.projectName}" menunggu konfirmasi Anda.`,
                icon: 'lead',
                link: { view: ViewType.BOOKING },
            });
        } catch (err: unknown) {
            console.error('Error submitting public booking form:', err);
            const message = typeof err === 'string'
                ? err
                : err instanceof Error
                    ? err.message
                    : 'Terjadi kesalahan saat mengirim formulir. Silakan coba lagi.';
            showNotification?.(message);
            setIsSubmitting(false);
        }
    };

    return {
        formRef,
        formData,
        setFormData,
        isSubmitting,
        isSubmitted,
        submittedData,
        promoFeedback,
        paymentProof,
        paymentProofPreviewUrl,
        isTermsModalOpen,
        setIsTermsModalOpen,
        selectedRegion,
        regionOptions,
        leadIdentityParams,
        filteredPackages,
        visiblePackageGroups,
        filteredAddOns,
        isPackagesLoading,
        isPackagePickerOpen,
        setIsPackagePickerOpen,
        isAdditionalPackagesOpen,
        setIsAdditionalPackagesOpen,
        packagePickerRef,
        packagePickerTriggerRef,
        honeypot,
        setHoneypot,
        totalBeforeDiscount,
        discountAmount,
        totalProject,
        discountText,
        handleFormChange,
        handlePackageSelection,
        handleFileChange,
        handleSubmit,
    };
}
