import React from 'react';
import { ChevronDown, Package as PackageIcon } from 'lucide-react';
import { Package } from '../../../../types';
import { ClientFormData, formatCurrency } from '../../utils/clientHelpers';
import { clientFormInputClass, clientFormLabelClass } from './ClientFormInfoSection';

interface PackageDetailSummary {
    pkg: Package;
    selectedOpt: NonNullable<Package['durationOptions']>[number] | null;
    hasDurationOptions: boolean;
    photographers?: string;
    videographers?: string;
    processingTime?: string;
    digitalItems: string[];
    physicalItems: { name: string }[];
    hasAnyDetail: boolean;
}

interface ClientFormPackagePickerProps {
    formData: ClientFormData;
    setFormData: React.Dispatch<React.SetStateAction<ClientFormData>>;
    handleFormChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => void;
    availableRegions: string[];
    selectedRegion: string | null;
    onSelectRegion: (region: string | null) => void;
    visiblePackages: Package[];
    packageGroups: [string, Package[]][];
    selectedPackage: Package | null;
    packageDetail: PackageDetailSummary | null;
    isPackagePickerOpen: boolean;
    setIsPackagePickerOpen: React.Dispatch<React.SetStateAction<boolean>>;
    onPackageSelect: (packageId: string) => void;
}

export const ClientFormPackagePicker: React.FC<ClientFormPackagePickerProps> = ({
    formData,
    setFormData,
    handleFormChange,
    availableRegions,
    selectedRegion,
    onSelectRegion,
    visiblePackages,
    packageGroups,
    selectedPackage,
    packageDetail,
    isPackagePickerOpen,
    setIsPackagePickerOpen,
    onPackageSelect,
}) => (
    <>
        {availableRegions.length > 0 && (
            <div className="space-y-2">
                <label htmlFor="regionSelector" className={clientFormLabelClass}>Pilih Daerah</label>
                <select
                    id="regionSelector"
                    value={selectedRegion || ''}
                    onChange={(e) => {
                        onSelectRegion(e.target.value || null);
                        setFormData(prev => ({ ...prev, packageId: '', selectedAddOnIds: [] }));
                    }}
                    className={clientFormInputClass}
                >
                    <option value="">Semua Daerah</option>
                    {availableRegions.map(region => (
                        <option key={region} value={region}>{region}</option>
                    ))}
                </select>
            </div>
        )}

        <fieldset className="min-w-0 space-y-3 border-0 bg-transparent p-0 shadow-none">
            <legend className="sr-only">Pilih package layanan</legend>
            <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between sm:gap-3">
                <h5 className="text-sm font-extrabold leading-snug text-slate-900">Pilih Package</h5>
                <span className="self-start rounded-full bg-neutral-100 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-neutral-950 sm:shrink-0">
                    Wajib dipilih
                </span>
            </div>

            {visiblePackages.length === 0 ? (
                <p className="rounded-xl border border-amber-200 bg-amber-50 px-3 py-4 text-center text-sm font-medium text-amber-800">
                    Tidak ada package tersedia untuk wilayah ini.
                </p>
            ) : (
                <div className="space-y-2">
                    <label htmlFor="packageId" className="block text-xs font-bold text-neutral-950">Package layanan</label>
                    <button
                        id="packageId"
                        type="button"
                        aria-required="true"
                        aria-expanded={isPackagePickerOpen}
                        onClick={() => setIsPackagePickerOpen(open => !open)}
                        className="flex w-full items-center gap-3 rounded-lg border border-neutral-300 bg-neutral-50 p-2.5 text-left outline-none transition hover:bg-neutral-100 focus:border-black focus:ring-2 focus:ring-neutral-300"
                    >
                        {selectedPackage?.coverImages && selectedPackage.coverImages.length > 0 ? (
                            <img src={selectedPackage.coverImages[0]} alt="" className="h-12 w-12 shrink-0 rounded-lg object-cover" loading="lazy" decoding="async" />
                        ) : (
                            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-neutral-100 text-black">
                                <PackageIcon className="h-5 w-5" aria-hidden="true" />
                            </span>
                        )}
                        <span className="min-w-0 flex-1">
                            <span className="block truncate text-sm font-bold text-slate-900">
                                {selectedPackage?.name || 'Pilih package yang Anda inginkan'}
                            </span>
                            <span className="block truncate text-xs font-medium text-slate-500">
                                {selectedPackage?.category || 'Lihat pilihan package tersedia'}
                            </span>
                        </span>
                        {selectedPackage && (
                            <span className="hidden shrink-0 text-right sm:block">
                                <span className="block text-[10px] font-semibold text-slate-500">
                                    {selectedPackage.durationOptions?.length ? 'Mulai dari' : 'Harga'}
                                </span>
                                <span className="block text-xs font-extrabold text-neutral-950">
                                    {formatCurrency(selectedPackage.durationOptions?.length
                                        ? Math.min(...selectedPackage.durationOptions.map(option => Number(option.price)))
                                        : Number(selectedPackage.price))}
                                </span>
                            </span>
                        )}
                        <ChevronDown className={`h-5 w-5 shrink-0 text-black transition-transform ${isPackagePickerOpen ? 'rotate-180' : ''}`} aria-hidden="true" />
                    </button>

                    {isPackagePickerOpen && (
                        <div className="max-h-72 space-y-2 overflow-y-auto rounded-xl border border-neutral-200 bg-neutral-50/70 p-1.5 sm:p-2" role="group" aria-label="Pilihan package">
                            {packageGroups.map(([category, categoryPackages], groupIndex) => (
                                <div key={category}>
                                    {groupIndex > 0 && <div className="my-2.5 border-t border-neutral-300" aria-hidden="true" />}
                                    <p className="px-1 pb-1.5 pt-1 text-[10px] font-bold uppercase tracking-wide text-neutral-950">{category}</p>
                                    <div className="grid grid-cols-1 gap-2">
                                        {categoryPackages.map(pkg => {
                                            const hasDurationOptions = !!pkg.durationOptions?.length;
                                            const startingPrice = hasDurationOptions
                                                ? Math.min(...pkg.durationOptions!.map(option => Number(option.price)))
                                                : Number(pkg.price);
                                            return (
                                                <button
                                                    key={pkg.id}
                                                    type="button"
                                                    aria-pressed={formData.packageId === pkg.id}
                                                    onClick={() => onPackageSelect(pkg.id)}
                                                    className={`grid w-full min-w-0 grid-cols-[2.5rem_minmax(0,1fr)] items-center gap-x-2 gap-y-0.5 rounded-lg border bg-white p-2 text-left shadow-sm transition hover:border-neutral-500 hover:bg-neutral-50 focus:border-neutral-900 focus:outline-none focus:ring-2 focus:ring-neutral-300 sm:flex sm:gap-3 sm:rounded-xl sm:p-2.5 ${
                                                        formData.packageId === pkg.id ? 'border-neutral-900 ring-1 ring-neutral-300' : 'border-neutral-200'
                                                    }`}
                                                >
                                                    {pkg.coverImages && pkg.coverImages.length > 0 ? (
                                                        <img src={pkg.coverImages[0]} alt="" className="row-span-2 h-10 w-10 shrink-0 rounded-lg object-cover sm:row-span-1 sm:h-12 sm:w-12" loading="lazy" decoding="async" />
                                                    ) : (
                                                        <span className="row-span-2 flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-neutral-100 text-black sm:row-span-1 sm:h-12 sm:w-12">
                                                            <PackageIcon className="h-5 w-5" aria-hidden="true" />
                                                        </span>
                                                    )}
                                                    <span className="min-w-0 flex-1">
                                                        <span className="block text-sm font-bold text-slate-900">{pkg.name}</span>
                                                        {pkg.region && <span className="block text-[11px] font-medium text-slate-500">{pkg.region}</span>}
                                                    </span>
                                                    <span className="col-start-2 flex w-full items-center justify-between gap-2 text-left sm:col-auto sm:block sm:w-auto sm:max-w-[7rem] sm:shrink-0 sm:whitespace-nowrap sm:text-right">
                                                        {hasDurationOptions && <span className="block text-[10px] font-semibold text-slate-500">Mulai dari</span>}
                                                        <span className="block text-[11px] font-extrabold text-neutral-950 sm:text-xs">{formatCurrency(startingPrice)}</span>
                                                    </span>
                                                </button>
                                            );
                                        })}
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            )}
        </fieldset>

        {packageDetail && (
            <div className="space-y-2 rounded-xl border border-public-border bg-white p-3">
                <p className="text-xs font-semibold text-black">
                    Detail Package: {packageDetail.pkg.name}
                    {packageDetail.selectedOpt && packageDetail.hasDurationOptions && (
                        <span className="font-normal text-neutral-700"> — {packageDetail.selectedOpt.label}</span>
                    )}
                </p>
                {packageDetail.hasAnyDetail ? (
                    <ul className="space-y-1 text-xs text-public-text-secondary">
                        {packageDetail.photographers && <li>• {packageDetail.photographers}</li>}
                        {packageDetail.videographers && <li>• {packageDetail.videographers}</li>}
                        {packageDetail.processingTime && <li>• Waktu pengerjaan: {packageDetail.processingTime}</li>}
                        {packageDetail.digitalItems.map((item, i) => <li key={`digital-${i}`}>• {item}</li>)}
                        {packageDetail.physicalItems.map((item, i) => <li key={`physical-${i}`}>• {item.name}</li>)}
                    </ul>
                ) : (
                    <p className="text-xs italic text-public-text-secondary">Belum ada rincian untuk package ini.</p>
                )}
            </div>
        )}

        {selectedPackage?.durationOptions && selectedPackage.durationOptions.length > 0 && (
            <div className="space-y-2">
                <label className="block text-xs font-semibold text-black">Jam Kerja</label>
                <p className="text-xs text-public-text-secondary">Pilih durasi jam kerja.</p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {selectedPackage.durationOptions.map(opt => (
                        <label
                            key={opt.label}
                            className={`min-h-11 flex items-center justify-between border-b border-neutral-200 px-2 py-2.5 last:border-b-0 cursor-pointer transition-colors ${
                                formData.durationSelection === opt.label ? 'border-l-2 border-l-black bg-neutral-200' : 'hover:bg-neutral-50'
                            }`}
                        >
                            <span className="text-sm font-medium">{opt.label}</span>
                            <div className="flex items-center gap-3">
                                <span className="text-sm font-semibold text-black">{formatCurrency(opt.price)}</span>
                                <input
                                    type="radio"
                                    name="durationSelection"
                                    value={opt.label}
                                    checked={formData.durationSelection === opt.label}
                                    onChange={handleFormChange}
                                    className="h-3.5 w-3.5 text-black focus:ring-neutral-900 flex-shrink-0"
                                />
                            </div>
                        </label>
                    ))}
                </div>
            </div>
        )}

        {visiblePackages.length > 1 && formData.packageId && (
            <div className="space-y-2">
                <label className="block text-xs font-semibold text-black">Package Tambahan (Opsional)</label>
                <div className="space-y-2">
                    {visiblePackages.filter(p => p.id !== formData.packageId).map(pkg => {
                        const isSelected = formData.selectedAdditionalPackageIds?.includes(pkg.id) || false;
                        const durationOptions = pkg.durationOptions || [];
                        const selectedDuration = durationOptions.find(option => option.label === formData.selectedAdditionalPackageDurationSelections?.[pkg.id])
                            || durationOptions.find(option => option.default)
                            || durationOptions[0];
                        const selectedPrice = formData.selectedAdditionalPackagePriceOverrides?.[pkg.id] ?? selectedDuration?.price ?? pkg.price;
                        const photographers = selectedDuration?.photographers || pkg.photographers;
                        const videographers = selectedDuration?.videographers || pkg.videographers;
                        const processingTime = selectedDuration?.processingTime || pkg.processingTime;
                        const digitalItems = (selectedDuration?.digitalItems?.filter(Boolean).length ? selectedDuration.digitalItems : pkg.digitalItems)?.filter(Boolean) || [];
                        const physicalItems = (selectedDuration?.physicalItems?.filter(item => item?.name).length ? selectedDuration.physicalItems : pkg.physicalItems)?.filter(item => item?.name) || [];
                        const hasDetails = photographers || videographers || processingTime || digitalItems.length > 0 || physicalItems.length > 0;

                        return (
                            <React.Fragment key={pkg.id}>
                                <label className={`grid w-full min-w-0 grid-cols-[2.5rem_minmax(0,1fr)_auto] items-center gap-x-2 gap-y-0.5 rounded-lg border bg-white p-2 text-left shadow-sm transition hover:border-neutral-500 hover:bg-neutral-50 cursor-pointer sm:gap-3 sm:rounded-xl sm:p-2.5 ${isSelected ? 'border-neutral-900 ring-1 ring-neutral-300' : 'border-neutral-200'}`}>
                                    {pkg.coverImages && pkg.coverImages.length > 0 ? (
                                        <img src={pkg.coverImages[0]} alt="" className="row-span-2 h-10 w-10 shrink-0 rounded-lg object-cover sm:row-span-1 sm:h-12 sm:w-12" loading="lazy" decoding="async" />
                                    ) : (
                                        <span className="row-span-2 flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-neutral-100 text-black sm:row-span-1 sm:h-12 sm:w-12">
                                            <PackageIcon className="h-5 w-5" aria-hidden="true" />
                                        </span>
                                    )}
                                    <span className="min-w-0 flex-1">
                                        <span className="block text-sm font-bold text-slate-900">{pkg.name}{pkg.region ? ` (${pkg.region})` : ''}</span>
                                        {durationOptions.length > 1 && !isSelected && <span className="block text-[9px] font-semibold text-neutral-500">Mulai dari</span>}
                                        <span className="block text-[11px] font-extrabold text-neutral-950 sm:text-xs">{formatCurrency(isSelected ? selectedPrice : durationOptions.length > 1 ? Math.min(...durationOptions.map(option => Number(option.price) || 0)) : pkg.price)}</span>
                                    </span>
                                    <div className="col-start-3 row-span-2 flex items-center justify-end px-1">
                                        <input
                                            type="checkbox"
                                            id={`addpkg-${pkg.id}`}
                                            name="additionalPackages"
                                            checked={isSelected}
                                            onChange={event => {
                                                const checked = event.target.checked;
                                                setFormData(previous => {
                                                    const durationSelections = { ...(previous.selectedAdditionalPackageDurationSelections || {}) };
                                                    const priceOverrides = { ...(previous.selectedAdditionalPackagePriceOverrides || {}) };
                                                    const option = durationOptions.find(item => item.default) || durationOptions[0];
                                                    if (checked && option) {
                                                        durationSelections[pkg.id] = option.label;
                                                        priceOverrides[pkg.id] = Number(option.price);
                                                    } else if (!checked) {
                                                        delete durationSelections[pkg.id];
                                                        delete priceOverrides[pkg.id];
                                                    }
                                                    return {
                                                        ...previous,
                                                        selectedAdditionalPackageIds: checked
                                                            ? [...new Set([...(previous.selectedAdditionalPackageIds || []), pkg.id])]
                                                            : (previous.selectedAdditionalPackageIds || []).filter(id => id !== pkg.id),
                                                        selectedAdditionalPackageDurationSelections: durationSelections,
                                                        selectedAdditionalPackagePriceOverrides: priceOverrides,
                                                    };
                                                });
                                            }}
                                            className="h-4 w-4 text-black rounded focus:ring-neutral-900 flex-shrink-0 cursor-pointer"
                                        />
                                    </div>
                                </label>
                                {isSelected && (
                                    <div className="space-y-2 rounded-lg border border-neutral-200 bg-neutral-50 p-3">
                                        <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
                                            <p className="text-xs font-bold text-black">Detail Package: {pkg.name}{selectedDuration && <span className="font-normal text-neutral-600"> — {selectedDuration.label}</span>}</p>
                                            <p className="text-xs font-extrabold text-black">{formatCurrency(selectedPrice)}</p>
                                        </div>
                                        {hasDetails ? (
                                            <ul className="space-y-1 text-[11px] text-public-text-secondary">
                                                {photographers && <li>• {photographers}</li>}
                                                {videographers && <li>• {videographers}</li>}
                                                {processingTime && <li>• Waktu pengerjaan: {processingTime}</li>}
                                                {digitalItems.map((item, index) => <li key={`digital-${index}`}>• {item}</li>)}
                                                {physicalItems.map((item, index) => <li key={`physical-${index}`}>• {item.name}</li>)}
                                            </ul>
                                        ) : <p className="text-[11px] italic text-public-text-secondary">Rincian package belum diatur.</p>}
                                        {durationOptions.length > 1 && (
                                            <fieldset className="space-y-1 border-t border-neutral-200 pt-2">
                                                <legend className="text-[11px] font-semibold text-black">Pilih jam kerja dan harga</legend>
                                                {durationOptions.map(option => (
                                                    <label key={option.label} className={`flex min-h-10 cursor-pointer items-center justify-between gap-3 rounded-md border px-2.5 py-2 text-xs ${selectedDuration?.label === option.label ? 'border-neutral-900 bg-white' : 'border-neutral-200 bg-neutral-100 hover:bg-white'}`}>
                                                        <span>{option.label}</span>
                                                        <span className="flex shrink-0 items-center gap-2.5">
                                                            <span className="font-bold text-black">{formatCurrency(option.price)}</span>
                                                            <input
                                                                type="radio"
                                                                name={`additionalPackageDuration-${pkg.id}`}
                                                                value={option.label}
                                                                checked={selectedDuration?.label === option.label}
                                                                onChange={() => setFormData(previous => ({
                                                                    ...previous,
                                                                    selectedAdditionalPackageDurationSelections: {
                                                                        ...(previous.selectedAdditionalPackageDurationSelections || {}),
                                                                        [pkg.id]: option.label,
                                                                    },
                                                                    selectedAdditionalPackagePriceOverrides: {
                                                                        ...(previous.selectedAdditionalPackagePriceOverrides || {}),
                                                                        [pkg.id]: Number(option.price),
                                                                    },
                                                                }))}
                                                                className="h-3.5 w-3.5 accent-black"
                                                            />
                                                        </span>
                                                    </label>
                                                ))}
                                            </fieldset>
                                        )}
                                    </div>
                                )}
                            </React.Fragment>
                        );
                    })}
                </div>
            </div>
        )}
    </>
);
