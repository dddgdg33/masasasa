import React from 'react';
import { ChevronDown, ChevronUp, Copy, GripVertical, Pencil, Share2, Trash2 } from 'lucide-react';
import { AddOn, Package } from '../../../types';
import { formatCurrency } from '../../../utils/currency';
import { CatalogEntry, titleCasePackageLabel } from '../hooks/usePackagesCatalog';

interface PackageCatalogTableProps {
    catalogEntries: CatalogEntry[];
    filteredPackages: Package[];
    filteredAddOns: AddOn[];
    packageIndexById: Map<string, number>;
    addOnIndexById: Map<string, number>;
    unionRegions: { value: string; label: string }[];
    onMovePackage: (pkgId: string, direction: 'up' | 'down', groupItems: Package[]) => void;
    onMoveAddOn: (addOnId: string, direction: 'up' | 'down', groupItems: AddOn[]) => void;
    onEditPackage: (pkg: Package) => void;
    onDuplicatePackage: (pkg: Package) => void;
    onSharePackage: (pkg: Package) => void;
    onDeletePackage: (pkgId: string) => void;
    onEditAddOn: (addOn: AddOn) => void;
    onDuplicateAddOn: (addOn: AddOn) => void;
    onDeleteAddOn: (addOnId: string) => void;
}

export const PackageCatalogTable: React.FC<PackageCatalogTableProps> = ({
    catalogEntries,
    filteredPackages,
    filteredAddOns,
    packageIndexById,
    addOnIndexById,
    unionRegions,
    onMovePackage,
    onMoveAddOn,
    onEditPackage,
    onDuplicatePackage,
    onSharePackage,
    onDeletePackage,
    onEditAddOn,
    onDuplicateAddOn,
    onDeleteAddOn,
}) => (
    <div className="overflow-x-auto rounded-2xl border border-[#EAEFF4] bg-white shadow-[0_4px_16px_rgba(0,0,0,0.03)]">
        <table className="w-full min-w-[760px] text-left text-xs">
            <thead className="bg-[#F4F6F9] text-[10px] uppercase tracking-wider text-[#5A6A85]">
                <tr>
                    <th className="px-3 py-3 w-28 text-center">{'Urutan'}</th>
                    <th className="px-4 py-3">{'Nama'}</th>
                    <th className="px-4 py-3">{'Jenis'}</th>
                    <th className="px-4 py-3">{'Kategori'}</th>
                    <th className="px-4 py-3">{'Wilayah'}</th>
                    <th className="px-4 py-3 text-right">{'Harga'}</th>
                    <th className="px-4 py-3 text-right">{'Aksi'}</th>
                </tr>
            </thead>
            <tbody className="divide-y divide-[#EAEFF4]">
                {catalogEntries.map(item => {
                    const isPackage = item.kind === 'package';
                    const name = isPackage ? item.pkg.name : item.addOn.name;
                    const region = isPackage ? item.pkg.region : item.addOn.region;
                    const price = isPackage ? item.pkg.price : item.addOn.price;
                    return (
                        <tr key={`${item.kind}-${isPackage ? item.pkg.id : item.addOn.id}`} className="hover:bg-[#F8FAFC]">
                            <td className="px-3 py-3 text-center">
                                <div className="inline-flex items-center gap-1 bg-[#F4F6F9] px-2 py-1 rounded-lg border border-[#EAEFF4]">
                                    {isPackage ? (
                                        (() => {
                                            const pkgIdx = packageIndexById.get(item.pkg.id) ?? -1;
                                            return (
                                                <>
                                                    <span className="text-[10px] font-bold text-[#5A6A85] w-5 text-center">#{pkgIdx + 1}</span>
                                                    <span title="Gunakan tombol naik/turun untuk mengubah urutan">
                                                        <GripVertical className="w-3.5 h-3.5 text-[#5A6A85]" aria-hidden="true" />
                                                    </span>
                                                    <button
                                                        type="button"
                                                        onClick={() => onMovePackage(item.pkg.id, 'up', filteredPackages)}
                                                        disabled={pkgIdx <= 0}
                                                        className="p-1 rounded text-[#5A6A85] hover:text-brand-accent disabled:opacity-25 disabled:cursor-not-allowed"
                                                        title="Pindah ke Atas" aria-label="Pindah ke Atas"
                                                    >
                                                        <ChevronUp className="w-3.5 h-3.5" />
                                                    </button>
                                                    <button
                                                        type="button"
                                                        onClick={() => onMovePackage(item.pkg.id, 'down', filteredPackages)}
                                                        disabled={pkgIdx === -1 || pkgIdx >= filteredPackages.length - 1}
                                                        className="p-1 rounded text-[#5A6A85] hover:text-brand-accent disabled:opacity-25 disabled:cursor-not-allowed"
                                                        title="Pindah ke Bawah" aria-label="Pindah ke Bawah"
                                                    >
                                                        <ChevronDown className="w-3.5 h-3.5" />
                                                    </button>
                                                </>
                                            );
                                        })()
                                    ) : (
                                        (() => {
                                            const addOnIdx = addOnIndexById.get(item.addOn.id) ?? -1;
                                            return (
                                                <>
                                                    <span className="text-[10px] font-bold text-[#5A6A85] w-5 text-center">#{addOnIdx + 1}</span>
                                                    <span title="Gunakan tombol naik/turun untuk mengubah urutan">
                                                        <GripVertical className="w-3.5 h-3.5 text-[#5A6A85]" aria-hidden="true" />
                                                    </span>
                                                    <button
                                                        type="button"
                                                        onClick={() => onMoveAddOn(item.addOn.id, 'up', filteredAddOns)}
                                                        disabled={addOnIdx <= 0}
                                                        className="p-1 rounded text-[#5A6A85] hover:text-cyan-600 disabled:opacity-25 disabled:cursor-not-allowed"
                                                        title="Pindah ke Atas" aria-label="Pindah ke Atas"
                                                    >
                                                        <ChevronUp className="w-3.5 h-3.5" />
                                                    </button>
                                                    <button
                                                        type="button"
                                                        onClick={() => onMoveAddOn(item.addOn.id, 'down', filteredAddOns)}
                                                        disabled={addOnIdx === -1 || addOnIdx >= filteredAddOns.length - 1}
                                                        className="p-1 rounded text-[#5A6A85] hover:text-cyan-600 disabled:opacity-25 disabled:cursor-not-allowed"
                                                        title="Pindah ke Bawah" aria-label="Pindah ke Bawah"
                                                    >
                                                        <ChevronDown className="w-3.5 h-3.5" />
                                                    </button>
                                                </>
                                            );
                                        })()
                                    )}
                                </div>
                            </td>
                            <td className="px-4 py-3 font-semibold text-[#2A3547]">{name}</td>
                            <td className="px-4 py-3 text-[#5A6A85]">{isPackage ? 'Paket' : 'Add-On'}</td>
                            <td className="px-4 py-3 text-[#5A6A85]">{isPackage ? item.pkg.category || 'Umum' : '-'}</td>
                            <td className="px-4 py-3 text-[#5A6A85]">
                                {region
                                    ? unionRegions.find(option => option.value.toLowerCase() === region.toLowerCase())?.label || titleCasePackageLabel(region)
                                    : 'Semua Wilayah'}
                            </td>
                            <td className="px-4 py-3 text-right font-semibold text-[#2A3547]">{formatCurrency(price)}</td>
                            <td className="px-4 py-3">
                                <div className="flex justify-end gap-1">
                                    {isPackage ? (
                                        <>
                                            <button type="button" onClick={() => onEditPackage(item.pkg)} className="p-2 rounded-lg text-[#5A6A85] hover:bg-brand-accent/10 hover:text-brand-accent" title="Edit Paket" aria-label="Edit Paket"><Pencil className="w-4 h-4" /></button>
                                            <button type="button" onClick={() => onDuplicatePackage(item.pkg)} className="p-2 rounded-lg text-[#5A6A85] hover:bg-brand-accent/10 hover:text-brand-accent" title="Duplikat Paket" aria-label="Duplikat Paket"><Copy className="w-4 h-4" /></button>
                                            <button type="button" onClick={() => onSharePackage(item.pkg)} className="p-2 rounded-lg text-[#5A6A85] hover:bg-brand-accent/10 hover:text-brand-accent" title="Bagikan Paket" aria-label="Bagikan Paket"><Share2 className="w-4 h-4" /></button>
                                            <button type="button" onClick={() => onDeletePackage(item.pkg.id)} className="p-2 rounded-lg text-[#5A6A85] hover:bg-red-600/10 hover:text-red-600" title="Hapus Paket" aria-label="Hapus Paket"><Trash2 className="w-4 h-4" /></button>
                                        </>
                                    ) : (
                                        <>
                                            <button type="button" onClick={() => onEditAddOn(item.addOn)} className="p-2 rounded-lg text-[#5A6A85] hover:bg-brand-accent/10 hover:text-brand-accent" title="Edit Add-On" aria-label="Edit Add-On"><Pencil className="w-4 h-4" /></button>
                                            <button type="button" onClick={() => onDuplicateAddOn(item.addOn)} className="p-2 rounded-lg text-[#5A6A85] hover:bg-brand-accent/10 hover:text-brand-accent" title="Duplikat Add-On" aria-label="Duplikat Add-On"><Copy className="w-4 h-4" /></button>
                                            <button type="button" onClick={() => onDeleteAddOn(item.addOn.id)} className="p-2 rounded-lg text-[#5A6A85] hover:bg-red-600/10 hover:text-red-600" title="Hapus Add-On" aria-label="Hapus Add-On"><Trash2 className="w-4 h-4" /></button>
                                        </>
                                    )}
                                </div>
                            </td>
                        </tr>
                    );
                })}
            </tbody>
        </table>
    </div>
);
