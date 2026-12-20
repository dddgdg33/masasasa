import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AddOn, Package, Profile, Region } from '../../../types';
import { updatePackage } from '../../../services/packages';
import { updateAddOn } from '../../../services/addOns';
import { upsertProfile } from '../../../services/profile';
import { buildPackageRegionOptions } from '../../../utils/packageRegions';

export type CatalogEntry = { kind: 'package'; pkg: Package } | { kind: 'addon'; addOn: AddOn };

export interface CatalogRegionGroup<T> {
    regionKey: string;
    label: string;
    items: T[];
}

export interface CatalogStats {
    totalPackages: number;
    totalAddOns: number;
    totalCategories: number;
    minPrice: number;
    maxPrice: number;
}

export const titleCasePackageLabel = (value: string): string =>
    value ? value.replace(/[-_]+/g, ' ').replace(/\b\w/g, char => char.toUpperCase()) : '';

const sortByOrder = <T extends { id: string; name?: string }>(items: T[], order: string[]): T[] => {
    if (!order || order.length === 0) return items;
    const orderMap = new Map(order.map((id, idx) => [id, idx]));
    return [...items].sort((a, b) => {
        const idxA = orderMap.has(a.id) ? orderMap.get(a.id)! : Infinity;
        const idxB = orderMap.has(b.id) ? orderMap.get(b.id)! : Infinity;
        if (idxA === Infinity && idxB === Infinity) {
            return (a.name || a.id).localeCompare(b.name || b.id);
        }
        return idxA - idxB;
    });
};

interface UsePackagesCatalogParams {
    packages: Package[];
    setPackages: React.Dispatch<React.SetStateAction<Package[]>>;
    addOns: AddOn[];
    setAddOns: React.Dispatch<React.SetStateAction<AddOn[]>>;
    profile: Profile;
    setProfile: React.Dispatch<React.SetStateAction<Profile>>;
    showNotification: (message: string) => void;
}

export function usePackagesCatalog({
    packages,
    setPackages,
    addOns,
    setAddOns,
    profile,
    setProfile,
    showNotification,
}: UsePackagesCatalogParams) {
    const [searchTerm, setSearchTerm] = useState('');
    const [regionFilter, setRegionFilter] = useState<string>('');
    const [categoryFilter, setCategoryFilter] = useState<string>('');
    const [isSavingRegionTags, setIsSavingRegionTags] = useState(false);

    const [packageOrder, setPackageOrder] = useState<string[]>(() => profile.publicPageConfig?.packageOrder || []);
    const [addOnOrder, setAddOnOrder] = useState<string[]>(() => profile.publicPageConfig?.addOnOrder || []);
    const packageOrderRef = useRef(packageOrder);
    const addOnOrderRef = useRef(addOnOrder);
    const packageOrderDirty = useRef(false);
    const addOnOrderDirty = useRef(false);
    const profileRef = useRef(profile);
    profileRef.current = profile;
    const catalogOrderSaveState = useRef({ isSaving: false, pending: false });

    const persistCatalogOrder = () => {
        catalogOrderSaveState.current.pending = true;
        if (catalogOrderSaveState.current.isSaving) return;

        catalogOrderSaveState.current.isSaving = true;
        void (async () => {
            let didSave = false;
            try {
                while (catalogOrderSaveState.current.pending) {
                    catalogOrderSaveState.current.pending = false;
                    const packageOrderToSave = [...packageOrderRef.current];
                    const addOnOrderToSave = [...addOnOrderRef.current];
                    const currentProfile = profileRef.current;

                    await upsertProfile({
                        id: currentProfile.id,
                        publicPageConfig: {
                            ...currentProfile.publicPageConfig,
                            packageOrder: packageOrderToSave,
                            addOnOrder: addOnOrderToSave,
                        },
                    });
                    didSave = true;

                    if (
                        packageOrderToSave.join('\0') !== packageOrderRef.current.join('\0') ||
                        addOnOrderToSave.join('\0') !== addOnOrderRef.current.join('\0')
                    ) {
                        catalogOrderSaveState.current.pending = true;
                    }
                }
                if (didSave) showNotification('Urutan katalog berhasil diperbarui.');
            } catch (error) {
                console.error('[Packages.order] Failed to save catalog order:', error);
                catalogOrderSaveState.current.pending = false;
                showNotification('Gagal menyimpan urutan. Posisi tetap tampil, tetapi belum tersimpan ke server.');
            } finally {
                catalogOrderSaveState.current.isSaving = false;
            }
        })();
    };

    const existingRegions = useMemo(() => {
        const set = new Set<string>();
        for (const p of packages) {
            if (p.region && String(p.region).trim() !== '') set.add(String(p.region));
        }
        for (const addOn of addOns) {
            if (addOn.region && String(addOn.region).trim() !== '') set.add(String(addOn.region));
        }
        return Array.from(set).sort((a, b) => a.localeCompare(b));
    }, [packages, addOns]);

    const unionRegions = useMemo(
        () => buildPackageRegionOptions(existingRegions, profile.publicPageConfig?.packageRegions),
        [existingRegions, profile.publicPageConfig?.packageRegions],
    );

    useEffect(() => {
        if (!regionFilter) return;
        if (unionRegions.some(region => region.value.toLowerCase() === regionFilter.toLowerCase())) return;
        setRegionFilter('');
    }, [regionFilter, unionRegions]);

    const regionTagRows = useMemo(() => unionRegions.map(region => ({
        ...region,
        packageCount: packages.filter(item => item.region?.trim().toLowerCase() === region.value.toLowerCase()).length,
        addOnCount: addOns.filter(item => item.region?.trim().toLowerCase() === region.value.toLowerCase()).length,
    })), [unionRegions, packages, addOns]);

    // Wilayah yang hanya ditampilkan pada baris filter bila benar-benar punya paket/add-on.
    const regionsWithContent = useMemo(
        () => regionTagRows
            .filter(row => row.packageCount > 0 || row.addOnCount > 0)
            .map(({ value, label }) => ({ value, label })),
        [regionTagRows],
    );

    const persistPackageRegionTags = async (regions: string[]) => {
        const updatedProfile = await upsertProfile({
            id: profile.id,
            publicPageConfig: {
                ...profile.publicPageConfig,
                packageRegions: regions,
            },
        });
        setProfile(updatedProfile);
    };

    const updateRegionAssignments = async (
        sourceRegion: string | null,
        targetRegion: string | null,
        applyToAll = false,
    ) => {
        const normalizedSource = sourceRegion?.toLowerCase();
        const normalizedTarget = targetRegion?.toLowerCase();
        const shouldUpdate = (region?: string) => applyToAll
            ? region?.trim().toLowerCase() !== normalizedTarget
            : region?.trim().toLowerCase() === normalizedSource;
        const packageTargets = packages.filter(item => shouldUpdate(item.region));
        const addOnTargets = addOns.filter(item => shouldUpdate(item.region));
        const targetValue = targetRegion as unknown as Region;
        const [packageResults, addOnResults] = await Promise.all([
            Promise.allSettled(packageTargets.map(item => updatePackage(item.id, { region: targetValue }))),
            Promise.allSettled(addOnTargets.map(item => updateAddOn(item.id, { region: targetValue }))),
        ]);

        const updatedPackageIds = new Set(packageTargets.filter((_, index) => packageResults[index].status === 'fulfilled').map(item => item.id));
        const updatedAddOnIds = new Set(addOnTargets.filter((_, index) => addOnResults[index].status === 'fulfilled').map(item => item.id));
        setPackages(previous => previous.map(item => updatedPackageIds.has(item.id) ? { ...item, region: targetRegion || undefined } : item));
        setAddOns(previous => previous.map(item => updatedAddOnIds.has(item.id) ? { ...item, region: targetRegion || undefined } : item));

        return {
            updatedCount: updatedPackageIds.size + updatedAddOnIds.size,
            failedCount: packageResults.filter(result => result.status === 'rejected').length
                + addOnResults.filter(result => result.status === 'rejected').length,
        };
    };

    const handleCreateRegionTag = async (value: string) => {
        if (unionRegions.some(region => region.value.toLowerCase() === value.toLowerCase())) {
            throw new Error('Tag wilayah tersebut sudah ada.');
        }
        setIsSavingRegionTags(true);
        try {
            const current = profile.publicPageConfig?.packageRegions ?? unionRegions.map(region => region.value);
            await persistPackageRegionTags([...current, value]);
            showNotification(`Tag “${titleCasePackageLabel(value)}” berhasil ditambahkan.`);
        } catch (error) {
            throw new Error(`Gagal menyimpan tag wilayah. ${error instanceof Error ? error.message : ''}`);
        } finally {
            setIsSavingRegionTags(false);
        }
    };

    const handleRenameRegionTag = async (currentValue: string, nextValue: string) => {
        if (unionRegions.some(region => region.value.toLowerCase() === nextValue.toLowerCase() && region.value.toLowerCase() !== currentValue.toLowerCase())) {
            throw new Error('Nama tag sudah dipakai. Pilih nama lain.');
        }
        if (currentValue.toLowerCase() === nextValue.toLowerCase()) return;
        setIsSavingRegionTags(true);
        try {
            const current = profile.publicPageConfig?.packageRegions ?? unionRegions.map(region => region.value);
            const next = current.map(value => value.toLowerCase() === currentValue.toLowerCase() ? nextValue : value);
            if (!next.some(value => value.toLowerCase() === nextValue.toLowerCase())) next.push(nextValue);
            await persistPackageRegionTags(next);
            const result = await updateRegionAssignments(currentValue, nextValue);
            if (result.failedCount) {
                throw new Error(`${result.updatedCount} item berhasil diperbarui, ${result.failedCount} item gagal. Tag lama tetap terlihat untuk item yang belum berhasil.`);
            }
            setRegionFilter(value => value.toLowerCase() === currentValue.toLowerCase() ? nextValue : value);
            showNotification(`Tag “${titleCasePackageLabel(currentValue)}” diperbarui menjadi “${titleCasePackageLabel(nextValue)}” pada semua paket dan Add-On terkait.`);
        } catch (error) {
            throw new Error(`Gagal memperbarui tag wilayah. ${error instanceof Error ? error.message : ''}`);
        } finally {
            setIsSavingRegionTags(false);
        }
    };

    const handleDeleteRegionTag = async (value: string) => {
        setIsSavingRegionTags(true);
        try {
            const current = profile.publicPageConfig?.packageRegions ?? unionRegions.map(region => region.value);
            await persistPackageRegionTags(current.filter(region => region.toLowerCase() !== value.toLowerCase()));
            const result = await updateRegionAssignments(value, null);
            if (result.failedCount) {
                throw new Error(`${result.updatedCount} item sudah dilepas dari tag, tetapi ${result.failedCount} item gagal diperbarui. Tag tetap tampil selama masih dipakai item tersebut.`);
            }
            if (regionFilter.toLowerCase() === value.toLowerCase()) {
                setRegionFilter('');
            }
            showNotification(`Tag “${titleCasePackageLabel(value)}” dihapus. Paket dan Add-On tetap tersimpan tanpa tag wilayah.`);
        } catch (error) {
            throw new Error(`Gagal menghapus tag wilayah. ${error instanceof Error ? error.message : ''}`);
        } finally {
            setIsSavingRegionTags(false);
        }
    };

    const handleApplyRegionToAll = async (value: string) => {
        setIsSavingRegionTags(true);
        try {
            const result = await updateRegionAssignments(null, value, true);
            if (result.failedCount) {
                throw new Error(`${result.updatedCount} item berhasil diperbarui, ${result.failedCount} item gagal.`);
            }
            setRegionFilter(value);
            showNotification(`Tag “${titleCasePackageLabel(value)}” diterapkan ke semua paket dan Add-On.`);
        } finally {
            setIsSavingRegionTags(false);
        }
    };

    const availableCategories = useMemo(() => {
        const cats = new Set<string>(profile.packageCategories || []);
        packages.forEach(p => {
            if (p.category) cats.add(p.category);
        });
        return Array.from(cats).filter(Boolean).sort();
    }, [packages, profile.packageCategories]);

    useEffect(() => {
        const savedPackageOrder = profile.publicPageConfig?.packageOrder || [];
        if (savedPackageOrder.join('\0') === packageOrderRef.current.join('\0')) return;
        if (packageOrderDirty.current || catalogOrderSaveState.current.isSaving || catalogOrderSaveState.current.pending) return;
        packageOrderRef.current = savedPackageOrder;
        setPackageOrder(savedPackageOrder);
    }, [profile.publicPageConfig?.packageOrder]);

    useEffect(() => {
        const savedAddOnOrder = profile.publicPageConfig?.addOnOrder || [];
        if (savedAddOnOrder.join('\0') === addOnOrderRef.current.join('\0')) return;
        if (addOnOrderDirty.current || catalogOrderSaveState.current.isSaving || catalogOrderSaveState.current.pending) return;
        addOnOrderRef.current = savedAddOnOrder;
        setAddOnOrder(savedAddOnOrder);
    }, [profile.publicPageConfig?.addOnOrder]);

    const appendToOrder = (kind: 'package' | 'addOn', id: string) => {
        const orderRef = kind === 'package' ? packageOrderRef : addOnOrderRef;
        const items = kind === 'package' ? packages : addOns;
        const nextOrder = [...orderRef.current];
        items.forEach(item => {
            if (!nextOrder.includes(item.id)) nextOrder.push(item.id);
        });
        if (!nextOrder.includes(id)) nextOrder.push(id);
        orderRef.current = nextOrder;
        if (kind === 'package') {
            packageOrderDirty.current = true;
            setPackageOrder(nextOrder);
        } else {
            addOnOrderDirty.current = true;
            setAddOnOrder(nextOrder);
        }
        setProfile(prev => ({
            ...prev,
            publicPageConfig: {
                ...prev.publicPageConfig,
                packageOrder: kind === 'package' ? nextOrder : packageOrderRef.current,
                addOnOrder: kind === 'addOn' ? nextOrder : addOnOrderRef.current,
            },
        }));
        persistCatalogOrder();
    };

    const removeFromOrder = (kind: 'package' | 'addOn', id: string) => {
        const orderRef = kind === 'package' ? packageOrderRef : addOnOrderRef;
        const nextOrder = orderRef.current.filter(itemId => itemId !== id);
        orderRef.current = nextOrder;
        if (kind === 'package') {
            packageOrderDirty.current = true;
            setPackageOrder(nextOrder);
        } else {
            addOnOrderDirty.current = true;
            setAddOnOrder(nextOrder);
        }
        setProfile(prev => ({
            ...prev,
            publicPageConfig: {
                ...prev.publicPageConfig,
                packageOrder: kind === 'package' ? nextOrder : packageOrderRef.current,
                addOnOrder: kind === 'addOn' ? nextOrder : addOnOrderRef.current,
            },
        }));
        persistCatalogOrder();
    };

    const handleMovePackage = (pkgId: string, direction: 'up' | 'down', groupItems?: Package[]) => {
        const currentIds = packages.map(p => p.id);
        let order = [...packageOrderRef.current];
        currentIds.forEach(id => { if (!order.includes(id)) order.push(id); });
        order = order.filter(id => currentIds.includes(id));

        const items = groupItems && groupItems.length > 0 ? groupItems : packages;
        const itemsInOrder = [...items].sort((a, b) => order.indexOf(a.id) - order.indexOf(b.id));
        const currentItemIdx = itemsInOrder.findIndex(p => p.id === pkgId);
        if (currentItemIdx === -1) return;

        const targetItemIdx = direction === 'up' ? currentItemIdx - 1 : currentItemIdx + 1;
        if (targetItemIdx < 0 || targetItemIdx >= itemsInOrder.length) return;

        const targetPkg = itemsInOrder[targetItemIdx];
        const idxA = order.indexOf(pkgId);
        const idxB = order.indexOf(targetPkg.id);
        if (idxA === -1 || idxB === -1) return;

        [order[idxA], order[idxB]] = [order[idxB], order[idxA]];
        packageOrderRef.current = order;
        packageOrderDirty.current = true;
        setPackageOrder(order);
        setProfile(prev => ({
            ...prev,
            publicPageConfig: {
                ...prev.publicPageConfig,
                packageOrder: order,
                addOnOrder: addOnOrderRef.current,
            },
        }));
        persistCatalogOrder();
    };

    const handleMoveAddOn = (addOnId: string, direction: 'up' | 'down', groupItems?: AddOn[]) => {
        const currentIds = addOns.map(a => a.id);
        let order = [...addOnOrderRef.current];
        currentIds.forEach(id => { if (!order.includes(id)) order.push(id); });
        order = order.filter(id => currentIds.includes(id));

        const items = groupItems && groupItems.length > 0 ? groupItems : addOns;
        const itemsInOrder = [...items].sort((a, b) => order.indexOf(a.id) - order.indexOf(b.id));
        const currentItemIdx = itemsInOrder.findIndex(a => a.id === addOnId);
        if (currentItemIdx === -1) return;

        const targetItemIdx = direction === 'up' ? currentItemIdx - 1 : currentItemIdx + 1;
        if (targetItemIdx < 0 || targetItemIdx >= itemsInOrder.length) return;

        const targetAddOn = itemsInOrder[targetItemIdx];
        const idxA = order.indexOf(addOnId);
        const idxB = order.indexOf(targetAddOn.id);
        if (idxA === -1 || idxB === -1) return;

        [order[idxA], order[idxB]] = [order[idxB], order[idxA]];
        addOnOrderRef.current = order;
        addOnOrderDirty.current = true;
        setAddOnOrder(order);
        setProfile(prev => ({
            ...prev,
            publicPageConfig: {
                ...prev.publicPageConfig,
                packageOrder: packageOrderRef.current,
                addOnOrder: order,
            },
        }));
        persistCatalogOrder();
    };

    const handleCatalogDrop = (kind: 'package' | 'addOn', sourceId: string, targetId: string, groupItems: (Package | AddOn)[]) => {
        if (!sourceId || sourceId === targetId) return;
        const ids = groupItems.map(item => item.id);
        const from = ids.indexOf(sourceId);
        const to = ids.indexOf(targetId);
        if (from < 0 || to < 0) return;
        const move = kind === 'package' ? handleMovePackage : handleMoveAddOn;
        const direction = from < to ? 'down' : 'up';
        for (let i = from; direction === 'down' ? i < to : i > to; direction === 'down' ? i++ : i--) {
            move(sourceId, direction, groupItems as never);
        }
    };

    const filteredPackages = useMemo(() => {
        const filtered = packages.filter(pkg => {
            const matchesSearch =
                pkg.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                (pkg.category && pkg.category.toLowerCase().includes(searchTerm.toLowerCase())) ||
                (pkg.photographers && pkg.photographers.toLowerCase().includes(searchTerm.toLowerCase())) ||
                (pkg.digitalItems && pkg.digitalItems.some(d => d.toLowerCase().includes(searchTerm.toLowerCase())));

            const matchesRegion = !regionFilter || (pkg.region && pkg.region.toLowerCase() === regionFilter.toLowerCase());
            const matchesCategory = !categoryFilter || pkg.category === categoryFilter;

            return matchesSearch && matchesRegion && matchesCategory;
        });
        return sortByOrder(filtered, packageOrder);
    }, [packages, searchTerm, regionFilter, categoryFilter, packageOrder]);

    const filteredAddOns = useMemo(() => {
        const filtered = addOns.filter(addOn => {
            const matchesSearch = addOn.name.toLowerCase().includes(searchTerm.toLowerCase());
            const matchesRegion = !regionFilter || (addOn.region && addOn.region.toLowerCase() === regionFilter.toLowerCase());
            return matchesSearch && matchesRegion;
        });
        return sortByOrder(filtered, addOnOrder);
    }, [addOns, searchTerm, regionFilter, addOnOrder]);

    const packageIndexById = useMemo(
        () => new Map(filteredPackages.map((pkg, index) => [pkg.id, index])),
        [filteredPackages],
    );
    const addOnIndexById = useMemo(
        () => new Map(filteredAddOns.map((addOn, index) => [addOn.id, index])),
        [filteredAddOns],
    );

    const catalogEntries = useMemo<CatalogEntry[]>(() => [
        ...filteredPackages.map(pkg => ({ kind: 'package' as const, pkg })),
        ...filteredAddOns.map(addOn => ({ kind: 'addon' as const, addOn })),
    ], [filteredPackages, filteredAddOns]);

    const packageGroups = useMemo<CatalogRegionGroup<Package>[]>(() => {
        const groups = new Map<string, Package[]>();
        filteredPackages.forEach(pkg => {
            const key = (pkg.region || '').trim().toLowerCase();
            groups.set(key, [...(groups.get(key) || []), pkg]);
        });

        return Array.from(groups.entries())
            .map(([regionKey, items]) => ({
                regionKey,
                label: regionKey
                    ? unionRegions.find(region => region.value.toLowerCase() === regionKey)?.label || titleCasePackageLabel(regionKey)
                    : 'Semua Wilayah',
                items,
            }))
            .sort((a, b) => {
                if (!a.regionKey) return 1;
                if (!b.regionKey) return -1;
                return a.label.localeCompare(b.label);
            });
    }, [filteredPackages, unionRegions]);

    const addOnGroups = useMemo<CatalogRegionGroup<AddOn>[]>(() => {
        const groups = new Map<string, AddOn[]>();
        filteredAddOns.forEach(addOn => {
            const key = (addOn.region || '').trim().toLowerCase();
            groups.set(key, [...(groups.get(key) || []), addOn]);
        });

        return Array.from(groups.entries())
            .map(([regionKey, items]) => ({
                regionKey,
                label: regionKey
                    ? unionRegions.find(region => region.value.toLowerCase() === regionKey)?.label || titleCasePackageLabel(regionKey)
                    : 'Semua Wilayah',
                items,
            }))
            .sort((a, b) => {
                if (!a.regionKey) return 1;
                if (!b.regionKey) return -1;
                return a.label.localeCompare(b.label);
            });
    }, [filteredAddOns, unionRegions]);

    const stats = useMemo<CatalogStats>(() => {
        const categories = new Set(packages.map(pkg => pkg.category || 'Tanpa Kategori'));
        const allPrices = packages.flatMap(p =>
            p.durationOptions && p.durationOptions.length > 0
                ? p.durationOptions.map(o => o.price)
                : [p.price],
        ).filter(price => price > 0);

        return {
            totalPackages: packages.length,
            totalAddOns: addOns.length,
            totalCategories: categories.size,
            minPrice: allPrices.length > 0 ? Math.min(...allPrices) : 0,
            maxPrice: allPrices.length > 0 ? Math.max(...allPrices) : 0,
        };
    }, [packages, addOns]);

    return {
        searchTerm,
        setSearchTerm,
        regionFilter,
        setRegionFilter,
        categoryFilter,
        setCategoryFilter,
        unionRegions,
        regionsWithContent,
        regionTagRows,
        isSavingRegionTags,
        availableCategories,
        filteredPackages,
        filteredAddOns,
        packageIndexById,
        addOnIndexById,
        catalogEntries,
        packageGroups,
        addOnGroups,
        stats,
        appendToOrder,
        removeFromOrder,
        handleMovePackage,
        handleMoveAddOn,
        handleCatalogDrop,
        handleCreateRegionTag,
        handleRenameRegionTag,
        handleDeleteRegionTag,
        handleApplyRegionToAll,
    };
}
