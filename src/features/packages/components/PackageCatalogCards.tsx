import React from 'react';
import { MapPin, Package as PackageIcon, PackagePlus } from 'lucide-react';
import { AddOn, Package } from '../../../types';
import { CatalogRegionGroup } from '../hooks/usePackagesCatalog';
import { CatalogAddOnCard } from './CatalogAddOnCard';
import { PackageCard } from './PackageCard';

interface PackageCatalogCardsProps {
    packageGroups: CatalogRegionGroup<Package>[];
    addOnGroups: CatalogRegionGroup<AddOn>[];
    filteredPackageCount: number;
    filteredAddOnCount: number;
    onEditPackage: (pkg: Package) => void;
    onDuplicatePackage: (pkg: Package) => void;
    onSharePackage: (pkg: Package) => void;
    onDeletePackage: (pkgId: string) => void;
    onMovePackage: (pkgId: string, direction: 'up' | 'down', groupItems: Package[]) => void;
    onEditAddOn: (addOn: AddOn) => void;
    onDuplicateAddOn: (addOn: AddOn) => void;
    onDeleteAddOn: (addOnId: string) => void;
    onMoveAddOn: (addOnId: string, direction: 'up' | 'down', groupItems: AddOn[]) => void;
    onCatalogDrop: (kind: 'package' | 'addOn', sourceId: string, targetId: string, groupItems: (Package | AddOn)[]) => void;
}

export const PackageCatalogCards: React.FC<PackageCatalogCardsProps> = ({
    packageGroups,
    addOnGroups,
    filteredPackageCount,
    filteredAddOnCount,
    onEditPackage,
    onDuplicatePackage,
    onSharePackage,
    onDeletePackage,
    onMovePackage,
    onEditAddOn,
    onDuplicateAddOn,
    onDeleteAddOn,
    onMoveAddOn,
    onCatalogDrop,
}) => {
    const hasPackages = packageGroups.length > 0;
    const hasAddOns = addOnGroups.length > 0;
    // Add-on diletakkan di kolom samping saat paket & add-on sama-sama ada.
    const sideBySide = hasPackages && hasAddOns;

    const packageGridClass = sideBySide
        ? 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4 gap-2.5 sm:gap-3 items-stretch'
        : 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4 gap-2.5 sm:gap-3 items-stretch';

    const addOnGridClass = sideBySide
        ? 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-2.5'
        : 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4 gap-2.5 sm:gap-3 items-stretch';

    return (
        <div className={sideBySide
            ? 'grid grid-cols-1 items-start gap-4 lg:grid-cols-[minmax(0,1fr)_300px] xl:grid-cols-[minmax(0,1fr)_340px]'
            : 'space-y-4'}
        >
            {hasPackages && (
                <section className="min-w-0 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#EAEFF4] pb-2">
                        <div className="flex items-center gap-2">
                            <PackageIcon className="w-4 h-4 text-brand-accent" />
                            <h3 className="font-bold text-sm sm:text-base text-[#2A3547]">Paket</h3>
                            <span className="rounded-full bg-[#F4F6F9] border border-[#EAEFF4] px-2 py-0.5 text-[10px] font-semibold text-[#5A6A85]">
                                {filteredPackageCount} item
                            </span>
                        </div>
                    </div>
                    <div className="space-y-4">
                        {packageGroups.map(group => (
                            <div key={group.regionKey || 'unassigned'} className="space-y-3">
                                <div className="flex flex-wrap items-center justify-between gap-2">
                                    <div className="flex items-center gap-2">
                                        <MapPin className="w-4 h-4 text-brand-accent" />
                                        <h4 className="font-semibold text-xs sm:text-sm text-[#2A3547]">{group.label}</h4>
                                    </div>
                                    <span className="text-[10px] sm:text-xs text-[#5A6A85]">{group.items.length} paket</span>
                                </div>
                                <div className={packageGridClass}>
                                    {group.items.map((pkg, idx) => (
                                        <PackageCard
                                            key={`package-${pkg.id}`}
                                            pkg={pkg}
                                            onEdit={onEditPackage}
                                            onDuplicate={onDuplicatePackage}
                                            onShare={onSharePackage}
                                            onDelete={onDeletePackage}
                                            onMoveUp={() => onMovePackage(pkg.id, 'up', group.items)}
                                            onMoveDown={() => onMovePackage(pkg.id, 'down', group.items)}
                                            canMoveUp={idx > 0}
                                            canMoveDown={idx < group.items.length - 1}
                                            orderIndex={idx}
                                            draggable
                                            onDragStart={(event) => {
                                                event.dataTransfer.effectAllowed = 'move';
                                                event.dataTransfer.setData('text/plain', pkg.id);
                                            }}
                                            onDragOver={(event) => {
                                                event.preventDefault();
                                                event.dataTransfer.dropEffect = 'move';
                                            }}
                                            onDrop={(event) => {
                                                event.preventDefault();
                                                onCatalogDrop('package', event.dataTransfer.getData('text/plain'), pkg.id, group.items);
                                            }}
                                        />
                                    ))}
                                </div>
                            </div>
                        ))}
                    </div>
                </section>
            )}

            {hasAddOns && (
                <section className={sideBySide ? 'min-w-0 space-y-3' : 'space-y-3'}>
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#EAEFF4] pb-2">
                        <div className="flex items-center gap-2">
                            <PackagePlus className="w-4 h-4 text-cyan-600" />
                            <h3 className="font-bold text-sm sm:text-base text-[#2A3547]">Add-On</h3>
                            <span className="rounded-full bg-[#F4F6F9] border border-[#EAEFF4] px-2 py-0.5 text-[10px] font-semibold text-[#5A6A85]">
                                {filteredAddOnCount} item
                            </span>
                        </div>
                    </div>
                    <div className="space-y-4">
                        {addOnGroups.map(group => (
                            <div key={group.regionKey || 'unassigned'} className="space-y-3">
                                <div className="flex flex-wrap items-center justify-between gap-2">
                                    <div className="flex items-center gap-2">
                                        <MapPin className="w-4 h-4 text-cyan-600" />
                                        <h4 className="font-semibold text-xs sm:text-sm text-[#2A3547]">{group.label}</h4>
                                    </div>
                                    <span className="text-[10px] sm:text-xs text-[#5A6A85]">{group.items.length} add-on</span>
                                </div>
                                <div className={addOnGridClass}>
                                    {group.items.map((addOn, idx) => (
                                        <CatalogAddOnCard
                                            key={`addon-${addOn.id}`}
                                            addOn={addOn}
                                            onEdit={onEditAddOn}
                                            onDuplicate={onDuplicateAddOn}
                                            onDelete={onDeleteAddOn}
                                            onMoveUp={() => onMoveAddOn(addOn.id, 'up', group.items)}
                                            onMoveDown={() => onMoveAddOn(addOn.id, 'down', group.items)}
                                            canMoveUp={idx > 0}
                                            canMoveDown={idx < group.items.length - 1}
                                            orderIndex={idx}
                                            draggable
                                            onDragStart={(event) => {
                                                event.dataTransfer.effectAllowed = 'move';
                                                event.dataTransfer.setData('text/plain', addOn.id);
                                            }}
                                            onDragOver={(event) => {
                                                event.preventDefault();
                                                event.dataTransfer.dropEffect = 'move';
                                            }}
                                            onDrop={(event) => {
                                                event.preventDefault();
                                                onCatalogDrop('addOn', event.dataTransfer.getData('text/plain'), addOn.id, group.items);
                                            }}
                                        />
                                    ))}
                                </div>
                            </div>
                        ))}
                    </div>
                </section>
            )}
        </div>
    );
};
