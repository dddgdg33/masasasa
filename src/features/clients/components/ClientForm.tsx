import React, { useMemo, useState } from 'react';
import { AddOn, Card, Package, Profile, PromoCode } from '../../../types';
import { ClientFormData, CustomFormItem, formatCurrency } from '../utils/clientHelpers';
import { uploadClientAvatar } from '../../../services/clients';
import { ClientFormInfoSection, clientFormSectionHeadingClass } from './form/ClientFormInfoSection';
import { ClientFormPackagePicker } from './form/ClientFormPackagePicker';
import { ClientFormPaymentSection } from './form/ClientFormPaymentSection';

interface ClientFormProps {
    formData: ClientFormData;
    setFormData: React.Dispatch<React.SetStateAction<ClientFormData>>;
    handleFormChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => void;
    handleFormSubmit: (e: React.FormEvent) => Promise<void> | void;
    handleCloseModal: () => void;
    packages: Package[];
    addOns: AddOn[];
    userProfile: Profile;
    modalMode: 'add' | 'edit';
    cards: Card[];
    promoCodes: PromoCode[];
}

const ClientForm: React.FC<ClientFormProps> = ({
    formData,
    setFormData,
    handleFormChange,
    handleFormSubmit,
    handleCloseModal,
    packages,
    addOns,
    userProfile,
    modalMode,
    cards,
    promoCodes,
}) => {
    const [selectedRegion, setSelectedRegion] = useState<string | null>(
        () => packages.find(p => p.id === formData.packageId)?.region || null,
    );
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [customItemName, setCustomItemName] = useState('');
    const [customItemPrice, setCustomItemPrice] = useState('0');
    const [isUploadingAvatar, setIsUploadingAvatar] = useState(false);
    const [avatarUploadError, setAvatarUploadError] = useState('');
    const [isPackagePickerOpen, setIsPackagePickerOpen] = useState(false);

    const handleDpProofChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.currentTarget.files?.[0];
        if (!file) return;
        if (!file.type.startsWith('image/') || file.size > 10 * 1024 * 1024) {
            setFormData(prev => ({ ...prev, dpProofFile: null }));
            e.currentTarget.value = '';
            return;
        }
        setFormData(prev => ({ ...prev, dpProofFile: file }));
    };

    const handleAvatarChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const input = e.currentTarget;
        const file = input.files?.[0];
        if (!file) return;

        if (!file.type.startsWith('image/')) {
            setAvatarUploadError('Pilih file gambar yang valid.');
            input.value = '';
            return;
        }
        if (file.size > 5 * 1024 * 1024) {
            setAvatarUploadError('Ukuran foto maksimal 5 MB.');
            input.value = '';
            return;
        }

        setAvatarUploadError('');
        setIsUploadingAvatar(true);
        try {
            const avatarUrl = await uploadClientAvatar(file);
            setFormData(prev => ({ ...prev, avatarUrl }));
        } catch (error) {
            console.error('[ClientForm] Avatar upload failed:', error);
            setAvatarUploadError('Foto gagal diunggah. Periksa koneksi lalu coba lagi.');
        } finally {
            setIsUploadingAvatar(false);
            input.value = '';
        }
    };

    const handleAddCustomItem = () => {
        const trimmed = customItemName.trim();
        if (!trimmed) return;
        const priceNum = Math.max(0, Number(customItemPrice) || 0);
        const newItem: CustomFormItem = {
            id: `custom-${Date.now()}-${Math.random().toString(36).substr(2, 6)}`,
            name: trimmed,
            price: priceNum,
        };
        setFormData(prev => ({
            ...prev,
            customItems: [...(prev.customItems || []), newItem],
        }));
        setCustomItemName('');
        setCustomItemPrice('0');
    };

    const handleRemoveCustomItem = (index: number) => {
        setFormData(prev => ({
            ...prev,
            customItems: (prev.customItems || []).filter((_, i) => i !== index),
        }));
    };

    const handleInternalSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (isSubmitting) return;
        if (isUploadingAvatar) {
            setAvatarUploadError('Tunggu sampai foto selesai diunggah.');
            return;
        }
        setIsSubmitting(true);
        try {
            await handleFormSubmit(e);
        } finally {
            setIsSubmitting(false);
        }
    };

    const handlePackageSelect = (packageId: string) => {
        handleFormChange({
            target: { name: 'packageId', value: packageId, type: 'radio' },
        } as unknown as React.ChangeEvent<HTMLSelectElement>);
        setIsPackagePickerOpen(false);
    };

    const availableRegions = useMemo(() => {
        const regions = packages.map(p => p.region).filter((r): r is string => !!r);
        return Array.from(new Set(regions));
    }, [packages]);

    const visiblePackages = useMemo(() => {
        if (!selectedRegion) return packages;
        return packages.filter(p => p.region === selectedRegion || p.id === formData.packageId);
    }, [packages, selectedRegion, formData.packageId]);

    const packageGroups = useMemo(() => {
        const groups = new Map<string, Package[]>();
        visiblePackages.forEach(pkg => {
            const category = pkg.category?.trim() || 'Lainnya';
            groups.set(category, [...(groups.get(category) || []), pkg]);
        });
        return Array.from(groups.entries());
    }, [visiblePackages]);

    const selectedPackage = useMemo(
        () => packages.find(p => p.id === formData.packageId) || null,
        [packages, formData.packageId],
    );

    const packageDetail = useMemo(() => {
        const pkg = selectedPackage;
        if (!pkg) return null;
        const durationOptions = pkg.durationOptions || [];
        const hasDurationOptions = durationOptions.length > 0;
        const selectedOpt = hasDurationOptions
            ? (durationOptions.find(o => o.label === formData.durationSelection)
                || durationOptions.find(o => o.default)
                || durationOptions[0])
            : null;
        const photographers = selectedOpt?.photographers || pkg.photographers;
        const videographers = selectedOpt?.videographers || pkg.videographers;
        const processingTime = selectedOpt?.processingTime || pkg.processingTime;
        const digitalItems = (selectedOpt?.digitalItems?.filter(Boolean).length
            ? selectedOpt.digitalItems
            : pkg.digitalItems)?.filter(Boolean) || [];
        const physicalItems = (selectedOpt?.physicalItems?.filter(item => item?.name).length
            ? selectedOpt.physicalItems
            : pkg.physicalItems)?.filter(item => item?.name) || [];
        const hasAnyDetail = !!(photographers || videographers || processingTime || digitalItems.length || physicalItems.length);
        return { pkg, selectedOpt, hasDurationOptions, photographers, videographers, processingTime, digitalItems, physicalItems, hasAnyDetail };
    }, [selectedPackage, formData.durationSelection]);

    const visibleAddOns = useMemo(() => {
        if (!selectedRegion) return addOns;
        return addOns.filter(a => !a.region || a.region === selectedRegion || formData.selectedAddOnIds.includes(a.id));
    }, [addOns, selectedRegion, formData.selectedAddOnIds]);

    const priceCalculations = useMemo(() => {
        const pkg = packages.find(p => p.id === formData.packageId);
        const packagePrice = (formData.unitPrice !== undefined && Number(formData.unitPrice) >= 0)
            ? Number(formData.unitPrice)
            : (pkg?.price || 0);

        const standardAddOnsPrice = addOns
            .filter(addon => formData.selectedAddOnIds.includes(addon.id))
            .reduce((sum, addon) => sum + (formData.selectedAddOnPriceOverrides?.[addon.id] ?? addon.price), 0);

        const additionalPackagesPrice = packages
            .filter(p => formData.selectedAdditionalPackageIds?.includes(p.id))
            .reduce((sum, p) => {
                const durationSelection = formData.selectedAdditionalPackageDurationSelections?.[p.id];
                const durationOption = p.durationOptions?.find(option => option.label === durationSelection)
                    || p.durationOptions?.find(option => option.default)
                    || p.durationOptions?.[0];
                return sum + (formData.selectedAdditionalPackagePriceOverrides?.[p.id] ?? durationOption?.price ?? p.price);
            }, 0);

        const customItemsPrice = (formData.customItems || [])
            .reduce((sum, item) => sum + (Number(item.price) || 0), 0);

        const addOnsPrice = standardAddOnsPrice + additionalPackagesPrice + customItemsPrice + (Number(formData.preservedProjectExtras) || 0);
        const totalProjectBeforeDiscount = packagePrice + addOnsPrice;
        let discountAmount = 0;
        let discountApplied = 'N/A';
        const promoCode = promoCodes.find(p => p.id === formData.promoCodeId);

        if (promoCode) {
            if (promoCode.discountType === 'percentage') {
                discountAmount = (totalProjectBeforeDiscount * promoCode.discountValue) / 100;
                discountApplied = `${promoCode.discountValue}%`;
            } else {
                discountAmount = promoCode.discountValue;
                discountApplied = formatCurrency(promoCode.discountValue);
            }
        }

        const totalProject = Math.max(0, totalProjectBeforeDiscount - discountAmount);
        const remainingPayment = totalProject - Number(formData.dp || 0);

        return {
            packagePrice,
            addOnsPrice,
            totalProject,
            remainingPayment,
            discountAmount,
            discountApplied,
        };
    }, [
        formData.packageId,
        formData.unitPrice,
        formData.selectedAddOnIds,
        formData.selectedAddOnPriceOverrides,
        formData.selectedAdditionalPackageIds,
        formData.selectedAdditionalPackagePriceOverrides,
        formData.selectedAdditionalPackageDurationSelections,
        formData.customItems,
        formData.preservedProjectExtras,
        formData.dp,
        formData.promoCodeId,
        packages,
        addOns,
        promoCodes,
    ]);

    return (
        <form onSubmit={handleInternalSubmit} className="form-compact form-compact--ios-scale space-y-5">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-x-6 md:gap-x-8 gap-y-2">
                <ClientFormInfoSection
                    formData={formData}
                    setFormData={setFormData}
                    handleFormChange={handleFormChange}
                    userProfile={userProfile}
                    isUploadingAvatar={isUploadingAvatar}
                    avatarUploadError={avatarUploadError}
                    onAvatarChange={handleAvatarChange}
                />

                <div className="space-y-5 rounded-2xl border border-neutral-300 bg-white p-3 sm:p-4">
                    <h4 className={clientFormSectionHeadingClass}>Detail Package & Pembayaran</h4>

                    <ClientFormPackagePicker
                        formData={formData}
                        setFormData={setFormData}
                        handleFormChange={handleFormChange}
                        availableRegions={availableRegions}
                        selectedRegion={selectedRegion}
                        onSelectRegion={setSelectedRegion}
                        visiblePackages={visiblePackages}
                        packageGroups={packageGroups}
                        selectedPackage={selectedPackage}
                        packageDetail={packageDetail}
                        isPackagePickerOpen={isPackagePickerOpen}
                        setIsPackagePickerOpen={setIsPackagePickerOpen}
                        onPackageSelect={handlePackageSelect}
                    />

                    <ClientFormPaymentSection
                        formData={formData}
                        setFormData={setFormData}
                        handleFormChange={handleFormChange}
                        visibleAddOns={visibleAddOns}
                        customItemName={customItemName}
                        setCustomItemName={setCustomItemName}
                        customItemPrice={customItemPrice}
                        setCustomItemPrice={setCustomItemPrice}
                        onAddCustomItem={handleAddCustomItem}
                        onRemoveCustomItem={handleRemoveCustomItem}
                        promoCodes={promoCodes}
                        priceCalculations={priceCalculations}
                        modalMode={modalMode}
                        cards={cards}
                        onDpProofChange={handleDpProofChange}
                    />
                </div>
            </div>

            <div className="flex justify-end items-center gap-3 pt-6 border-t border-public-border">
                <button
                    type="button"
                    onClick={handleCloseModal}
                    className="px-5 py-2.5 rounded-xl border border-public-border text-public-text-secondary hover:bg-neutral-50 transition-all font-medium"
                >
                    Batal
                </button>
                <button
                    type="submit"
                    disabled={isSubmitting}
                    className="px-6 py-3 rounded-xl bg-black text-white font-semibold hover:bg-neutral-800 focus:outline-none focus:ring-2 focus:ring-neutral-500 focus:ring-offset-2 transition-all shadow-sm disabled:opacity-60"
                >
                    {isSubmitting ? 'Menyimpan...' : modalMode === 'add' ? 'Simpan Pengantin' : 'Update Pengantin'}
                </button>
            </div>
        </form>
    );
};

export default ClientForm;
