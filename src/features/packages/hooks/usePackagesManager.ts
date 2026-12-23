import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
    Package,
    AddOn,
    Project,
    Profile,
    NavigationAction,
    Region,
    PhysicalItem,
    DurationOption,
    WorkflowItem,
    PackageTermItem,
    RegionPricelistPdf,
} from '../../../types';
import {
    createPackage,
    updatePackage,
    deletePackage,
} from '../../../services/packages';
import {
    createAddOn,
    updateAddOn,
    deleteAddOn,
} from '../../../services/addOns';
import { upsertProfile } from '../../../services/profile';
import { deleteGalleryImage, uploadGalleryImage, VENDOR_ASSETS_BUCKET } from '../../../services/storage';
import { titleCasePackageLabel, usePackagesCatalog } from './usePackagesCatalog';
import { buildPublicShareUrl, getPackageShareIdentifier } from '../../../utils/publicRouting';
import { appAlert, confirmDialog } from '../../../shared/ui/ConfirmDialog';

interface PackageFormDurationOption {
    label: string;
    price: string;
    default: boolean;
    photographers?: string;
    digitalItems?: string[];
    physicalItems?: { name: string; price: number }[];
}

interface PackageFormPhysicalItem {
    name: string;
    price: string;
}

export interface PackageFormData {
    name: string;
    price: string;
    category: string;
    region: '' | Region;
    processingTime: string;
    photographers: string;
    videographers: string;
    physicalItems: PackageFormPhysicalItem[];
    digitalItems: string[];
    coverImages: string[];
    durationOptions: PackageFormDurationOption[];
}

const emptyPackageForm: PackageFormData = {
    name: '',
    price: '',
    category: '',
    region: '',
    processingTime: '',
    photographers: '',
    videographers: '',
    physicalItems: [{ name: '', price: '' }],
    digitalItems: [''],
    coverImages: [],
    durationOptions: [
        { label: '4 Jam', price: '', default: true },
        { label: '8 Jam', price: '', default: false },
        { label: 'Full Day', price: '', default: false },
    ],
};

interface UsePackagesManagerParams {
    packages: Package[];
    setPackages: React.Dispatch<React.SetStateAction<Package[]>>;
    addOns: AddOn[];
    setAddOns: React.Dispatch<React.SetStateAction<AddOn[]>>;
    projects: Project[];
    profile: Profile;
    setProfile: React.Dispatch<React.SetStateAction<Profile>>;
    showNotification: (message: string) => void;
    initialAction: NavigationAction | null;
    setInitialAction: (action: NavigationAction | null) => void;
}

export function usePackagesManager({
    packages,
    setPackages,
    addOns,
    setAddOns,
    projects,
    profile,
    setProfile,
    showNotification,
    initialAction,
    setInitialAction,
}: UsePackagesManagerParams) {
    const [viewMode, setViewMode] = useState<'cards' | 'table'>('cards');
    const catalog = usePackagesCatalog({
        packages,
        setPackages,
        addOns,
        setAddOns,
        profile,
        setProfile,
        showNotification,
    });

    const [packageEditMode, setPackageEditMode] = useState<string | null>(null);
    const [packageFormData, setPackageFormData] = useState<PackageFormData>(emptyPackageForm);
    const [pendingCoverFiles, setPendingCoverFiles] = useState<File[]>([]);
    const pendingCoverPreviews = useRef<string[]>([]);
    const [isSavingPackage, setIsSavingPackage] = useState(false);
    const [packageFormError, setPackageFormError] = useState('');
    const isSavingPackageRef = useRef(false);
    const packageCoverBaseline = useRef<string[]>([]);

    const [copySourcePkg, setCopySourcePkg] = useState<Package | null>(null);
    const [copySourceAddOn, setCopySourceAddOn] = useState<AddOn | null>(null);
    const [isAddOnFormOpen, setIsAddOnFormOpen] = useState(false);
    const [editingAddOn, setEditingAddOn] = useState<AddOn | null>(null);
    const [isShareModalOpen, setIsShareModalOpen] = useState(false);
    const [isTermsModalOpen, setIsTermsModalOpen] = useState(false);
    const [isPricelistModalOpen, setIsPricelistModalOpen] = useState(false);
    const [isWorkflowModalOpen, setIsWorkflowModalOpen] = useState(false);
    const [isRegionTagsModalOpen, setIsRegionTagsModalOpen] = useState(false);

    const clearPendingCovers = useCallback(() => {
        pendingCoverPreviews.current.forEach(url => URL.revokeObjectURL(url));
        pendingCoverPreviews.current = [];
        setPendingCoverFiles([]);
    }, []);

    useEffect(() => () => {
        clearPendingCovers();
    }, [clearPendingCovers]);

    useEffect(() => {
        if (pendingCoverFiles.length > 0 && packageFormData.coverImages.length === 0) clearPendingCovers();
    }, [pendingCoverFiles, packageFormData.coverImages, clearPendingCovers]);

    useEffect(() => {
        if (initialAction?.type === 'add') {
            setPackageFormError('');
            setPackageEditMode('new');
            setPackageFormData(emptyPackageForm);
            setInitialAction(null);
        }
    }, [initialAction, setInitialAction]);

    const handleOpenCreatePackage = (region?: string) => {
        clearPendingCovers();
        setPackageFormError('');
        setPackageEditMode('new');
        packageCoverBaseline.current = [];
        setPackageFormData({
            ...emptyPackageForm,
            category: catalog.availableCategories[0] || '',
            region: region ?? catalog.regionFilter ?? '',
        });
    };

    const handleOpenEditPackage = (pkg: Package) => {
        clearPendingCovers();
        setPackageFormError('');
        setPackageEditMode(pkg.id);
        packageCoverBaseline.current = pkg.coverImages || [];
        setPackageFormData({
            name: pkg.name,
            price: pkg.price.toString(),
            category: pkg.category,
            region: pkg.region || '',
            processingTime: '',
            photographers: pkg.photographers && pkg.videographers
                ? `${pkg.photographers} & ${pkg.videographers}`
                : (pkg.photographers || pkg.videographers || ''),
            videographers: '',
            physicalItems: pkg.physicalItems && pkg.physicalItems.length > 0
                ? pkg.physicalItems.map(item => ({ ...item, price: item.price.toString() }))
                : [{ name: '', price: '' }],
            digitalItems: pkg.digitalItems && pkg.digitalItems.length > 0 ? pkg.digitalItems : [''],
            coverImages: pkg.coverImages || [],
            durationOptions: pkg.durationOptions && pkg.durationOptions.length > 0
                ? pkg.durationOptions.map(o => ({
                    label: o.label,
                    price: o.price.toString(),
                    default: Boolean(o.default),
                    photographers: o.photographers || '',
                    digitalItems: o.digitalItems && o.digitalItems.length > 0 ? o.digitalItems : [''],
                    physicalItems: o.physicalItems && o.physicalItems.length > 0
                        ? o.physicalItems.map((p: PhysicalItem) => ({ ...p, price: p.price }))
                        : [{ name: '', price: 0 }],
                }))
                : [
                    { label: '4 Jam', price: '', default: true },
                    { label: '8 Jam', price: '', default: false },
                    { label: 'Full Day', price: '', default: false },
                ],
        });
    };

    const handleClosePackageModal = () => {
        clearPendingCovers();
        setPackageFormError('');
        setPackageEditMode(null);
        setPackageFormData(emptyPackageForm);
    };

    const handleCoverImagesUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const files = Array.from(e.target.files || []);
        if (files.length === 0) return;

        const currentCount = packageFormData.coverImages.length;
        if (currentCount + files.length > 10) {
            appAlert('Maksimal 10 gambar yang diperbolehkan.');
            e.target.value = '';
            return;
        }

        const validFiles = files.filter(file => {
            if (file.size > 2 * 1024 * 1024) {
                appAlert(`File ${file.name} melebihi 2MB dan akan diabaikan.`);
                return false;
            }
            if (!file.type.match('image.*')) {
                appAlert(`File ${file.name} bukan gambar dan akan diabaikan.`);
                return false;
            }
            return true;
        });

        if (validFiles.length === 0) {
            e.target.value = '';
            return;
        }

        try {
            const previews = validFiles.map(file => URL.createObjectURL(file));
            pendingCoverPreviews.current = [...pendingCoverPreviews.current, ...previews];
            setPendingCoverFiles([...pendingCoverFiles, ...validFiles]);
            setPackageFormData(prev => ({
                ...prev,
                coverImages: [...prev.coverImages, ...previews],
            }));
        } catch (err) {
            console.error(err);
            appAlert('Gagal mengunggah gambar. Silakan coba lagi.');
        }
    };

    const handleRemoveCover = (index: number) => {
        const newImages = [...packageFormData.coverImages];
        const newPreviews = [...pendingCoverPreviews.current];
        const newFiles = [...pendingCoverFiles];

        if (newPreviews[index]) {
            URL.revokeObjectURL(newPreviews[index]);
            newPreviews.splice(index, 1);
        }
        newImages.splice(index, 1);
        newFiles.splice(index, 1);

        pendingCoverPreviews.current = newPreviews;
        setPendingCoverFiles(newFiles);
        setPackageFormData(prev => ({ ...prev, coverImages: newImages }));
    };

    const handleSubmitPackage = async (e: React.FormEvent) => {
        e.preventDefault();
        if (isSavingPackageRef.current) return;
        setPackageFormError('');
        const hasValidDurationOptions = Array.isArray(packageFormData.durationOptions) &&
            packageFormData.durationOptions.some(o => String(o.label || '').trim() !== '' && String(o.price || '') !== '');

        if (!packageFormData.name.trim()) {
            setPackageFormError('Nama paket wajib diisi.');
            return;
        }

        if (!packageFormData.category) {
            setPackageFormError('Pilih kategori layanan terlebih dahulu.');
            return;
        }

        if (!hasValidDurationOptions && !packageFormData.price) {
            setPackageFormError('Isi harga paket, atau tambahkan opsi durasi beserta harganya.');
            return;
        }

        const defaultOption = hasValidDurationOptions
            ? (packageFormData.durationOptions.find(o => o.default) || packageFormData.durationOptions[0])
            : null;
        const computedBasePrice = defaultOption ? Number(defaultOption.price || 0) : Number(packageFormData.price || 0);

        const packageData: Omit<Package, 'id'> = {
            name: packageFormData.name.trim(),
            price: computedBasePrice,
            category: packageFormData.category,
            region: packageFormData.region ? String(packageFormData.region).trim().toLowerCase() : undefined,
            processingTime: '',
            photographers: packageFormData.photographers?.trim() || undefined,
            videographers: '',
            physicalItems: packageFormData.physicalItems
                .filter(item => typeof item.name === 'string' && item.name.trim() !== '')
                .map(item => ({ name: item.name.trim(), price: Number(item.price || 0) })),
            digitalItems: packageFormData.digitalItems.filter(item => typeof item === 'string' && item.trim() !== ''),
            coverImages: JSON.stringify(packageFormData.coverImages) !== JSON.stringify(packageCoverBaseline.current)
                ? packageFormData.coverImages.length > 0 ? packageFormData.coverImages : undefined
                : undefined,
            durationOptions: hasValidDurationOptions
                ? packageFormData.durationOptions
                    .filter(opt => String(opt.label || '').trim() !== '' && Number(opt.price) >= 0)
                    .map((opt): DurationOption => ({
                        label: String(opt.label).trim(),
                        price: Number(opt.price),
                        default: !!opt.default,
                        photographers: opt.photographers?.trim() || undefined,
                    }))
                : undefined,
        };

        isSavingPackageRef.current = true;
        setIsSavingPackage(true);
        let uploadedCoverUrls: string[] = [];
        try {
            if (pendingCoverFiles.length > 0) {
                uploadedCoverUrls = await Promise.all(pendingCoverFiles.map(file => uploadGalleryImage(file, true, VENDOR_ASSETS_BUCKET)));
            }
            const packageToSave = {
                ...packageData,
                ...(uploadedCoverUrls.length > 0 ? { coverImages: uploadedCoverUrls } : {}),
            };
            if (packageEditMode !== 'new' && packageEditMode) {
                const updated = await updatePackage(packageEditMode, packageToSave);
                setPackages(prev => prev.map(p => p.id === packageEditMode ? updated : p));
                showNotification('Paket layanan berhasil diperbarui.');
            } else {
                const created = await createPackage(packageToSave);
                setPackages(prev => [...prev, created]);
                catalog.appendToOrder('package', created.id);
                showNotification('Paket layanan baru berhasil ditambahkan.');
            }
            handleClosePackageModal();
        } catch (err: unknown) {
            if (uploadedCoverUrls.length > 0) {
                await Promise.all(uploadedCoverUrls.map(url => deleteGalleryImage(url).catch((): void => {})));
            }
            console.error('[Packages.save] error:', err);
            const message = err instanceof Error ? err.message : 'Silakan coba lagi.';
            setPackageFormError(`Gagal menyimpan paket. ${message}`);
            appAlert(`Gagal menyimpan paket ke database. ${message}`);
        } finally {
            isSavingPackageRef.current = false;
            setIsSavingPackage(false);
        }
    };

    const handleDeletePackage = async (pkgId: string) => {
        if (projects.some(p => p.packageId === pkgId)) {
            appAlert('Paket ini tidak dapat dihapus karena masih digunakan pada satu atau lebih data Acara Pernikahan.');
            return;
        }
        if (!(await confirmDialog('Apakah Anda yakin ingin menghapus paket layanan ini?'))) return;

        try {
            await deletePackage(pkgId);
            setPackages(prev => prev.filter(p => p.id !== pkgId));
            catalog.removeFromOrder('package', pkgId);
            showNotification('Paket layanan berhasil dihapus.');
        } catch (err) {
            console.error(err);
            appAlert('Gagal menghapus paket di database. Silakan coba lagi.');
        }
    };

    const handleDuplicatePackage = async (targetRegion: string) => {
        if (!copySourcePkg) return;
        const { id: _ignoredId, ...rest } = copySourcePkg;
        const created = await createPackage({
            ...rest,
            name: `${copySourcePkg.name} (${titleCasePackageLabel(targetRegion)})`,
            region: targetRegion,
        });
        setPackages(prev => [...prev, created]);
        catalog.appendToOrder('package', created.id);
        showNotification(`Paket berhasil diduplikasi ke wilayah ${titleCasePackageLabel(targetRegion)}.`);
    };

    const handleDuplicateAddOn = async (targetRegion: string) => {
        if (!copySourceAddOn) return;
        const created = await createAddOn({
            name: `${copySourceAddOn.name} (${titleCasePackageLabel(targetRegion)})`,
            price: copySourceAddOn.price,
            region: targetRegion,
        });
        setAddOns(prev => [...prev, created]);
        catalog.appendToOrder('addOn', created.id);
        showNotification(`Add-On berhasil diduplikasi ke wilayah ${titleCasePackageLabel(targetRegion)}.`);
    };

    const handleShareSinglePackage = async (pkg: Package) => {
        const shareUrl = buildPublicShareUrl('booking', undefined, {
            query: {
                ...(pkg.region ? { region: pkg.region } : {}),
                package: getPackageShareIdentifier(pkg, packages),
            },
        });

        if (navigator.share) {
            try {
                await navigator.share({
                    title: `${pkg.name} - ${profile?.companyName || 'MASSA.PHOTO'}`,
                    text: `Lihat paket ${pkg.name} dari ${profile?.companyName || 'MASSA.PHOTO'}`,
                    url: shareUrl,
                });
                showNotification(`Paket "${pkg.name}" berhasil dibagikan!`);
                return;
            } catch (err: unknown) {
                if (err instanceof Error && err.name === 'AbortError') return;
            }
        }

        if (navigator.clipboard?.writeText) {
            try {
                await navigator.clipboard.writeText(shareUrl);
                showNotification(`Tautan paket "${pkg.name}" berhasil disalin ke clipboard!`);
                return;
            } catch {
                // fallback to modal
            }
        }

        setIsShareModalOpen(true);
    };

    const handleSaveAddOn = async (addOnData: { id?: string; name: string; price: number; region?: string }) => {
        if (addOnData.id) {
            const updated = await updateAddOn(addOnData.id, {
                name: addOnData.name,
                price: addOnData.price,
                region: addOnData.region,
            });
            setAddOns(prev => prev.map(a => a.id === addOnData.id ? updated : a));
            showNotification('Add-on berhasil diperbarui.');
        } else {
            const created = await createAddOn({
                name: addOnData.name,
                price: addOnData.price,
                region: addOnData.region,
            });
            setAddOns(prev => [...prev, created]);
            catalog.appendToOrder('addOn', created.id);
            showNotification('Add-on baru berhasil ditambahkan.');
        }
    };

    const handleDeleteAddOn = async (addOnId: string) => {
        if (projects.some(p => p.addOns && p.addOns.some(a => a.id === addOnId))) {
            appAlert('Add-on ini tidak dapat dihapus karena sedang dipilih pada salah satu Acara Pernikahan.');
            return;
        }
        if (!(await confirmDialog('Hapus layanan add-on ini?'))) return;

        try {
            await deleteAddOn(addOnId);
            setAddOns(prev => prev.filter(p => p.id !== addOnId));
            catalog.removeFromOrder('addOn', addOnId);
            showNotification('Add-on berhasil dihapus.');
        } catch (err) {
            console.error(err);
            appAlert('Gagal menghapus add-on di database.');
        }
    };

    const handleOpenCreateAddOn = () => {
        setEditingAddOn(null);
        setIsAddOnFormOpen(true);
    };

    const handleOpenEditAddOn = (addOn: AddOn) => {
        setEditingAddOn(addOn);
        setIsAddOnFormOpen(true);
    };

    const handleCloseAddOnForm = () => {
        setIsAddOnFormOpen(false);
        setEditingAddOn(null);
    };

    const handleSavePackageTerms = async (updatedTerms: PackageTermItem[]) => {
        try {
            const updated = await upsertProfile({
                id: profile.id,
                publicPageConfig: {
                    ...profile.publicPageConfig,
                    packageTerms: updatedTerms,
                },
            });
            setProfile(updated);
            showNotification('Syarat & ketentuan paket berhasil disimpan.');
        } catch (err) {
            console.error('Error saving package terms:', err);
            throw err;
        }
    };

    const handleSaveWorkflows = async (updatedWorkflows: WorkflowItem[]) => {
        try {
            const updated = await upsertProfile({
                id: profile.id,
                publicPageConfig: {
                    ...profile.publicPageConfig,
                    workflows: updatedWorkflows,
                    weddingWorkflow: undefined,
                    smallEventWorkflow: undefined,
                },
            });
            setProfile(updated);
            showNotification('Workflow berhasil disimpan.');
        } catch (err) {
            console.error('Error saving workflows:', err);
            throw err;
        }
    };

    const handleSaveRegionPricelists = async (updatedList: RegionPricelistPdf[]) => {
        try {
            const sanitizedList = updatedList.map(item => ({
                ...item,
                pdfUrl: item.pdfUrl.length > 1024 * 1024 ? item.pdfUrl.substring(0, 1024 * 1024) + '...' : item.pdfUrl,
            }));

            const updated = await upsertProfile({
                id: profile.id,
                publicPageConfig: {
                    ...profile.publicPageConfig,
                    regionPricelists: sanitizedList,
                    pricelistPdfUrl: sanitizedList.length > 0 ? sanitizedList[0].pdfUrl : undefined,
                },
            });
            setProfile(updated);
        } catch (err) {
            console.error('Error saving region pricelists:', err);
            throw err;
        }
    };

    return {
        viewMode,
        setViewMode,
        catalog,
        packageEditMode,
        packageFormData,
        setPackageFormData,
        isSavingPackage,
        packageFormError,
        setPackageFormError,
        copySourcePkg,
        setCopySourcePkg,
        copySourceAddOn,
        setCopySourceAddOn,
        isAddOnFormOpen,
        editingAddOn,
        isShareModalOpen,
        setIsShareModalOpen,
        isTermsModalOpen,
        setIsTermsModalOpen,
        isPricelistModalOpen,
        setIsPricelistModalOpen,
        isWorkflowModalOpen,
        setIsWorkflowModalOpen,
        isRegionTagsModalOpen,
        setIsRegionTagsModalOpen,
        handleOpenCreatePackage,
        handleOpenEditPackage,
        handleClosePackageModal,
        handleCoverImagesUpload,
        handleRemoveCover,
        handleSubmitPackage,
        handleDeletePackage,
        handleDuplicatePackage,
        handleDuplicateAddOn,
        handleShareSinglePackage,
        handleSaveAddOn,
        handleDeleteAddOn,
        handleOpenCreateAddOn,
        handleOpenEditAddOn,
        handleCloseAddOnForm,
        handleSavePackageTerms,
        handleSaveWorkflows,
        handleSaveRegionPricelists,
    };
}
