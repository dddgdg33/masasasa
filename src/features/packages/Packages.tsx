import React, { useEffect, useMemo } from 'react';
import { useLocation } from 'react-router-dom';
import {
    Package,
    AddOn,
    Project,
    Profile,
    NavigationAction,
    ViewType,
} from '../../types';
import { PackageModal } from './components/PackageModal';
import { DuplicatePackageModal } from './components/DuplicatePackageModal';
import { DuplicateAddOnModal } from './components/DuplicateAddOnModal';
import { SharePackageModal } from './components/SharePackageModal';
import { WorkflowModal } from './components/WorkflowModal';
import { PackageTermsModal } from './components/PackageTermsModal';
import { RegionPricelistModal } from './components/RegionPricelistModal';
import PackageRegionTagsModal from './components/PackageRegionTagsModal';
import { AddOnEditorModal } from './components/AddOnEditorModal';
import { PackageCatalogHeader } from './components/PackageCatalogHeader';
import { PackageRegionCards, PackageRegionSummary } from './components/PackageRegionCards';
import { PackageRegionDetailHeader } from './components/PackageRegionDetailHeader';
import { PackageCatalogCards } from './components/PackageCatalogCards';
import { PackageCatalogTable } from './components/PackageCatalogTable';
import { CatalogEntry, titleCasePackageLabel } from './hooks/usePackagesCatalog';
import { PackageFormData, usePackagesManager } from './hooks/usePackagesManager';
import { resolveAuthenticatedViewFromHash } from '../../hooks/useAppRouting';
import { normalizePackageRegionTag } from '../../utils/packageRegions';
import { Package as PackageIcon, RotateCcw } from 'lucide-react';

const UNASSIGNED_SLUG = 'tanpa-wilayah';

interface ActiveRegion {
    label: string;
    regionValue: string;
    packageCount: number;
    addOnCount: number;
}

export interface PackagesProps {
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

export const Packages: React.FC<PackagesProps> = ({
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
}) => {
    const manager = usePackagesManager({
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
    });

    const { catalog } = manager;
    const location = useLocation();

    // ── Route: daftar wilayah vs. halaman detail wilayah ────────────────────
    const regionRoute = useMemo(() => {
        const segments = location.pathname
            .split('/')
            .filter(Boolean)
            .map(segment => {
                try {
                    return decodeURIComponent(segment);
                } catch {
                    return segment;
                }
            });
        if (segments.length === 0) return null;
        if (resolveAuthenticatedViewFromHash(`/${segments[0]}`) !== ViewType.PACKAGES) return null;
        return { basePath: `/${encodeURIComponent(segments[0])}`, slug: (segments[1] || '').toLowerCase() };
    }, [location.pathname]);

    const basePath = regionRoute?.basePath ?? `/${encodeURIComponent(ViewType.PACKAGES)}`;
    const regionSlug = regionRoute?.slug ?? '';

    const activeRegion = useMemo<ActiveRegion | null>(() => {
        if (!regionSlug) return null;
        if (regionSlug === UNASSIGNED_SLUG) {
            const packageCount = packages.filter(pkg => !(pkg.region || '').trim()).length;
            const addOnCount = addOns.filter(addOn => !(addOn.region || '').trim()).length;
            if (packageCount + addOnCount === 0) return null;
            return { label: 'Tanpa Wilayah', regionValue: '', packageCount, addOnCount };
        }
        const row = catalog.regionTagRows.find(region => normalizePackageRegionTag(region.value) === regionSlug);
        return row
            ? { label: row.label, regionValue: row.value, packageCount: row.packageCount, addOnCount: row.addOnCount }
            : null;
    }, [regionSlug, catalog.regionTagRows, packages, addOns]);

    // Filter pencarian/kategori direset tiap berpindah wilayah agar tidak bocor antar halaman.
    useEffect(() => {
        catalog.setSearchTerm('');
        catalog.setCategoryFilter('');
    }, [regionSlug, catalog.setSearchTerm, catalog.setCategoryFilter]);

    // ── Ringkasan kartu wilayah (sudah mengikuti pencarian & kategori) ──────
    const regionSummaries = useMemo<PackageRegionSummary[]>(() => {
        const packagePrices = (pkg: Package) =>
            pkg.durationOptions && pkg.durationOptions.length > 0
                ? pkg.durationOptions.map(option => option.price)
                : [pkg.price];

        const regionKeys = Array.from(new Set([
            ...catalog.packageGroups.map(group => group.regionKey),
            ...catalog.addOnGroups.map(group => group.regionKey),
        ]));

        return regionKeys
            .map(regionKey => {
                const regionPackages = catalog.packageGroups.find(group => group.regionKey === regionKey)?.items ?? [];
                const regionAddOns = catalog.addOnGroups.find(group => group.regionKey === regionKey)?.items ?? [];
                const prices = [
                    ...regionPackages.flatMap(packagePrices),
                    ...regionAddOns.map(addOn => addOn.price),
                ].filter(price => price > 0);

                return {
                    slug: regionKey ? normalizePackageRegionTag(regionKey) : UNASSIGNED_SLUG,
                    label: regionKey
                        ? catalog.unionRegions.find(region => region.value.toLowerCase() === regionKey)?.label
                            || titleCasePackageLabel(regionKey)
                        : 'Tanpa Wilayah',
                    regionValue: regionKey,
                    packageCount: regionPackages.length,
                    addOnCount: regionAddOns.length,
                    minPrice: prices.length > 0 ? Math.min(...prices) : 0,
                    maxPrice: prices.length > 0 ? Math.max(...prices) : 0,
                };
            })
            .sort((a, b) => (a.regionValue ? 0 : 1) - (b.regionValue ? 0 : 1) || a.label.localeCompare(b.label));
    }, [catalog.packageGroups, catalog.addOnGroups, catalog.unionRegions]);

    // ── Data ter-scope wilayah aktif untuk halaman detail ───────────────────
    const activeRegionKey = activeRegion ? activeRegion.regionValue.trim().toLowerCase() : '';
    const scopedPackageGroups = useMemo(
        () => catalog.packageGroups.filter(group => group.regionKey === activeRegionKey),
        [catalog.packageGroups, activeRegionKey],
    );
    const scopedAddOnGroups = useMemo(
        () => catalog.addOnGroups.filter(group => group.regionKey === activeRegionKey),
        [catalog.addOnGroups, activeRegionKey],
    );
    const scopedPackages = useMemo(() => scopedPackageGroups.flatMap(group => group.items), [scopedPackageGroups]);
    const scopedAddOns = useMemo(() => scopedAddOnGroups.flatMap(group => group.items), [scopedAddOnGroups]);
    const scopedPackageIndexById = useMemo(
        () => new Map(scopedPackages.map((pkg, index) => [pkg.id, index])),
        [scopedPackages],
    );
    const scopedAddOnIndexById = useMemo(
        () => new Map(scopedAddOns.map((addOn, index) => [addOn.id, index])),
        [scopedAddOns],
    );
    const scopedEntries = useMemo<CatalogEntry[]>(
        () => [
            ...scopedPackages.map(pkg => ({ kind: 'package' as const, pkg })),
            ...scopedAddOns.map(addOn => ({ kind: 'addon' as const, addOn })),
        ],
        [scopedPackages, scopedAddOns],
    );

    const hasActiveFilters = Boolean(catalog.searchTerm.trim() || catalog.categoryFilter);
    const resetCatalogFilters = () => {
        catalog.setSearchTerm('');
        catalog.setCategoryFilter('');
        catalog.setRegionFilter('');
    };

    return (
        <div className="space-y-3 sm:space-y-4 pb-8">
            {activeRegion ? (
                <>
                    <PackageRegionDetailHeader
                        regionLabel={activeRegion.label}
                        packageCount={activeRegion.packageCount}
                        addOnCount={activeRegion.addOnCount}
                        basePath={basePath}
                        searchTerm={catalog.searchTerm}
                        onSearchTermChange={catalog.setSearchTerm}
                        viewMode={manager.viewMode}
                        onViewModeChange={manager.setViewMode}
                        onOpenCreatePackage={() => manager.handleOpenCreatePackage(activeRegion.regionValue)}
                        onOpenCreateAddOn={() => manager.handleOpenCreateAddOn()}
                    />

                    {scopedEntries.length === 0 ? (
                        <div className="py-8 sm:py-10 text-center bg-white rounded-2xl border border-[#EAEFF4] p-6 sm:p-8">
                            <div className="w-12 h-12 rounded-2xl grad-brand text-white flex items-center justify-center mx-auto mb-3"><PackageIcon className="w-6 h-6" /></div>
                            <h3 className="font-bold text-base text-[#2A3547]">
                                {hasActiveFilters ? 'Tidak ada item yang cocok' : `Belum ada paket di ${activeRegion.label}`}
                            </h3>
                            <p className="text-xs text-[#5A6A85] mt-1 max-w-sm mx-auto">
                                {hasActiveFilters
                                    ? 'Pencarian menyembunyikan paket dan add-on wilayah ini. Hapus pencarian untuk melihat semuanya.'
                                    : 'Gunakan tombol Tambah Paket atau Tambah Add-On di atas untuk mengisi wilayah ini.'}
                            </p>
                            {hasActiveFilters && (
                                <button
                                    type="button"
                                    onClick={resetCatalogFilters}
                                    className="mt-4 inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-brand-accent text-white text-xs font-semibold hover:bg-brand-accent-hover"
                                >
                                    <RotateCcw className="w-3.5 h-3.5" />
                                    Hapus pencarian
                                </button>
                            )}
                        </div>
                    ) : manager.viewMode === 'cards' ? (
                        <PackageCatalogCards
                            packageGroups={scopedPackageGroups}
                            addOnGroups={scopedAddOnGroups}
                            filteredPackageCount={scopedPackages.length}
                            filteredAddOnCount={scopedAddOns.length}
                            onEditPackage={manager.handleOpenEditPackage}
                            onDuplicatePackage={manager.setCopySourcePkg}
                            onSharePackage={manager.handleShareSinglePackage}
                            onDeletePackage={manager.handleDeletePackage}
                            onMovePackage={catalog.handleMovePackage}
                            onEditAddOn={manager.handleOpenEditAddOn}
                            onDuplicateAddOn={manager.setCopySourceAddOn}
                            onDeleteAddOn={manager.handleDeleteAddOn}
                            onMoveAddOn={catalog.handleMoveAddOn}
                            onCatalogDrop={catalog.handleCatalogDrop}
                        />
                    ) : (
                        <PackageCatalogTable
                            catalogEntries={scopedEntries}
                            filteredPackages={scopedPackages}
                            filteredAddOns={scopedAddOns}
                            packageIndexById={scopedPackageIndexById}
                            addOnIndexById={scopedAddOnIndexById}
                            unionRegions={catalog.unionRegions}
                            onMovePackage={catalog.handleMovePackage}
                            onMoveAddOn={catalog.handleMoveAddOn}
                            onEditPackage={manager.handleOpenEditPackage}
                            onDuplicatePackage={manager.setCopySourcePkg}
                            onSharePackage={manager.handleShareSinglePackage}
                            onDeletePackage={manager.handleDeletePackage}
                            onEditAddOn={manager.handleOpenEditAddOn}
                            onDuplicateAddOn={manager.setCopySourceAddOn}
                            onDeleteAddOn={manager.handleDeleteAddOn}
                        />
                    )}
                </>
            ) : (
                <>
                    <PackageCatalogHeader
                        stats={catalog.stats}
                        searchTerm={catalog.searchTerm}
                        onSearchTermChange={catalog.setSearchTerm}
                        categoryFilter={catalog.categoryFilter}
                        onCategoryFilterChange={catalog.setCategoryFilter}
                        availableCategories={catalog.availableCategories}
                        catalogItemCount={catalog.catalogEntries.length}
                        onOpenShareModal={() => manager.setIsShareModalOpen(true)}
                        onOpenTermsModal={() => manager.setIsTermsModalOpen(true)}
                        onOpenPricelistModal={() => manager.setIsPricelistModalOpen(true)}
                        onOpenWorkflowModal={() => manager.setIsWorkflowModalOpen(true)}
                        onOpenRegionTagsModal={() => manager.setIsRegionTagsModalOpen(true)}
                        onOpenCreatePackage={() => manager.handleOpenCreatePackage()}
                        onOpenCreateAddOn={() => manager.handleOpenCreateAddOn()}
                    />

                    {regionSummaries.length === 0 ? (
                        <div className="py-8 sm:py-10 text-center bg-white rounded-2xl border border-[#EAEFF4] p-6 sm:p-8">
                            <div className="w-12 h-12 rounded-2xl grad-brand text-white flex items-center justify-center mx-auto mb-3"><PackageIcon className="w-6 h-6" /></div>
                            <h3 className="font-bold text-base text-[#2A3547]">
                                {hasActiveFilters ? 'Tidak ada wilayah yang cocok' : 'Belum ada wilayah berisi paket'}
                            </h3>
                            <p className="text-xs text-[#5A6A85] mt-1 max-w-sm mx-auto">
                                {hasActiveFilters
                                    ? 'Pencarian dan kategori aktif menyembunyikan seluruh wilayah. Ringkas filter untuk melihat semua wilayah.'
                                    : 'Tambahkan paket atau add-on lalu tetapkan wilayahnya agar muncul sebagai kartu wilayah di sini.'}
                            </p>
                            {hasActiveFilters && (
                                <button
                                    type="button"
                                    onClick={resetCatalogFilters}
                                    className="mt-4 inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-brand-accent text-white text-xs font-semibold hover:bg-brand-accent-hover"
                                >
                                    <RotateCcw className="w-3.5 h-3.5" />
                                    Hapus filter
                                </button>
                            )}
                        </div>
                    ) : (
                        <PackageRegionCards regions={regionSummaries} basePath={basePath} />
                    )}
                </>
            )}

            <AddOnEditorModal
                isOpen={manager.isAddOnFormOpen}
                addOn={manager.editingAddOn}
                regionFilter={activeRegion?.regionValue ?? catalog.regionFilter}
                unionRegions={catalog.unionRegions}
                onClose={manager.handleCloseAddOnForm}
                onSave={manager.handleSaveAddOn}
            />

            <PackageRegionTagsModal
                isOpen={manager.isRegionTagsModalOpen}
                regions={catalog.regionTagRows}
                isSaving={catalog.isSavingRegionTags}
                onClose={() => manager.setIsRegionTagsModalOpen(false)}
                onCreate={catalog.handleCreateRegionTag}
                onRename={catalog.handleRenameRegionTag}
                onDelete={catalog.handleDeleteRegionTag}
                onApplyToAll={catalog.handleApplyRegionToAll}
            />

            {manager.packageEditMode && (
                <PackageModal
                    isOpen={true}
                    onClose={manager.handleClosePackageModal}
                    formData={manager.packageFormData}
                    setFormData={manager.setPackageFormData as React.Dispatch<React.SetStateAction<PackageFormData>>}
                    editMode={manager.packageEditMode}
                    packageCategories={catalog.availableCategories}
                    unionRegions={catalog.unionRegions}
                    isSubmitting={manager.isSavingPackage}
                    validationError={manager.packageFormError}
                    onDismissValidationError={() => manager.setPackageFormError('')}
                    onSubmit={manager.handleSubmitPackage}
                    onCoverImagesUpload={manager.handleCoverImagesUpload}
                    onRemoveCover={manager.handleRemoveCover}
                />
            )}

            {manager.copySourcePkg && (
                <DuplicatePackageModal
                    packageToCopy={manager.copySourcePkg}
                    onClose={() => manager.setCopySourcePkg(null)}
                    unionRegions={catalog.unionRegions}
                    onDuplicate={manager.handleDuplicatePackage}
                />
            )}

            {manager.copySourceAddOn && (
                <DuplicateAddOnModal
                    addOn={manager.copySourceAddOn}
                    onClose={() => manager.setCopySourceAddOn(null)}
                    regions={catalog.unionRegions}
                    onDuplicate={manager.handleDuplicateAddOn}
                />
            )}

            <SharePackageModal
                isOpen={manager.isShareModalOpen}
                onClose={() => manager.setIsShareModalOpen(false)}
                regions={catalog.regionsWithContent}
            />

            <PackageTermsModal
                isOpen={manager.isTermsModalOpen}
                onClose={() => manager.setIsTermsModalOpen(false)}
                profile={profile}
                onSaveTerms={manager.handleSavePackageTerms}
                showNotification={showNotification}
            />

            <RegionPricelistModal
                isOpen={manager.isPricelistModalOpen}
                onClose={() => manager.setIsPricelistModalOpen(false)}
                profile={profile}
                onSaveRegionPricelists={manager.handleSaveRegionPricelists}
                showNotification={showNotification}
                availableRegions={catalog.unionRegions}
            />

            <WorkflowModal
                isOpen={manager.isWorkflowModalOpen}
                onClose={() => manager.setIsWorkflowModalOpen(false)}
                profile={profile}
                onSaveWorkflows={manager.handleSaveWorkflows}
                showNotification={showNotification}
            />
        </div>
    );
};

export default Packages;
