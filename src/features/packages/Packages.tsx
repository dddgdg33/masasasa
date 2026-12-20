import React from 'react';
import {
    Package,
    AddOn,
    Project,
    Profile,
    NavigationAction,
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
import { PackageCatalogCards } from './components/PackageCatalogCards';
import { PackageCatalogTable } from './components/PackageCatalogTable';
import { PackageFormData, usePackagesManager } from './hooks/usePackagesManager';
import { Package as PackageIcon, RotateCcw } from 'lucide-react';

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
    const hasActiveFilters = Boolean(
        catalog.searchTerm.trim() || catalog.categoryFilter || catalog.regionFilter,
    );
    const resetCatalogFilters = () => {
        catalog.setSearchTerm('');
        catalog.setCategoryFilter('');
        catalog.setRegionFilter('');
    };

    return (
        <div className="space-y-3 sm:space-y-4 pb-8">
            <PackageCatalogHeader
                stats={catalog.stats}
                searchTerm={catalog.searchTerm}
                onSearchTermChange={catalog.setSearchTerm}
                categoryFilter={catalog.categoryFilter}
                onCategoryFilterChange={catalog.setCategoryFilter}
                availableCategories={catalog.availableCategories}
                viewMode={manager.viewMode}
                onViewModeChange={manager.setViewMode}
                regionFilter={catalog.regionFilter}
                onRegionFilterChange={catalog.setRegionFilter}
                activeRegions={catalog.regionsWithContent}
                catalogItemCount={catalog.catalogEntries.length}
                onOpenShareModal={() => manager.setIsShareModalOpen(true)}
                onOpenTermsModal={() => manager.setIsTermsModalOpen(true)}
                onOpenPricelistModal={() => manager.setIsPricelistModalOpen(true)}
                onOpenWorkflowModal={() => manager.setIsWorkflowModalOpen(true)}
                onOpenRegionTagsModal={() => manager.setIsRegionTagsModalOpen(true)}
                onOpenCreatePackage={manager.handleOpenCreatePackage}
                onOpenCreateAddOn={manager.handleOpenCreateAddOn}
            />

            {catalog.catalogEntries.length === 0 ? (
                <div className="py-8 sm:py-10 text-center bg-white rounded-2xl border border-[#EAEFF4] p-6 sm:p-8">
                    <div className="w-12 h-12 rounded-2xl grad-brand text-white flex items-center justify-center mx-auto mb-3"><PackageIcon className="w-6 h-6" /></div>
                    <h3 className="font-bold text-base text-[#2A3547]">Tidak ada item ditemukan</h3>
                    <p className="text-xs text-[#5A6A85] mt-1 max-w-sm mx-auto">
                        {hasActiveFilters
                            ? 'Filter yang aktif menyembunyikan paket dan add-on. Ringkas filter untuk melihat semua item.'
                            : 'Belum ada paket atau add-on. Gunakan tombol Tambah Paket atau Tambah Add-On di bagian atas.'}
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
            ) : manager.viewMode === 'cards' ? (
                <PackageCatalogCards
                    packageGroups={catalog.packageGroups}
                    addOnGroups={catalog.addOnGroups}
                    filteredPackageCount={catalog.filteredPackages.length}
                    filteredAddOnCount={catalog.filteredAddOns.length}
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
                    catalogEntries={catalog.catalogEntries}
                    filteredPackages={catalog.filteredPackages}
                    filteredAddOns={catalog.filteredAddOns}
                    packageIndexById={catalog.packageIndexById}
                    addOnIndexById={catalog.addOnIndexById}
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

            <AddOnEditorModal
                isOpen={manager.isAddOnFormOpen}
                addOn={manager.editingAddOn}
                regionFilter={catalog.regionFilter}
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
                unionRegions={catalog.unionRegions}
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
