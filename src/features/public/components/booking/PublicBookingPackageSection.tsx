import React from 'react';
import { ChevronDown, Package as PackageIcon } from 'lucide-react';
import { AddOn, Package } from '../../../../types';
import { formatCurrency } from '../../../../utils/currency';
import { PublicBookingFormState, getAdditionalPackagePrice } from '../../hooks/usePublicBookingForm';

interface PublicBookingPackageSectionProps {
    formData: PublicBookingFormState;
    setFormData: React.Dispatch<React.SetStateAction<PublicBookingFormState>>;
    filteredPackages: Package[];
    visiblePackageGroups: [string, Package[]][];
    filteredAddOns: AddOn[];
    selectedPackage: Package | undefined;
    isPackagesLoading: boolean;
    isPackagePickerOpen: boolean;
    setIsPackagePickerOpen: React.Dispatch<React.SetStateAction<boolean>>;
    isAdditionalPackagesOpen: boolean;
    setIsAdditionalPackagesOpen: React.Dispatch<React.SetStateAction<boolean>>;
    packagePickerRef: React.RefObject<HTMLDivElement>;
    packagePickerTriggerRef: React.RefObject<HTMLButtonElement>;
    onSelectPackage: (packageId: string) => void;
    onFormChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => void;
}

export const PublicBookingPackageSection: React.FC<PublicBookingPackageSectionProps> = ({
    formData,
    setFormData,
    filteredPackages,
    visiblePackageGroups,
    filteredAddOns,
    selectedPackage,
    isPackagesLoading,
    isPackagePickerOpen,
    setIsPackagePickerOpen,
    isAdditionalPackagesOpen,
    setIsAdditionalPackagesOpen,
    packagePickerRef,
    packagePickerTriggerRef,
    onSelectPackage,
    onFormChange,
}) => {
    const renderPackageDetail = () => {
        if (!selectedPackage) return null;
        const hasDurationOpts = Boolean(selectedPackage.durationOptions && selectedPackage.durationOptions.length > 0);
        const selectedOpt = hasDurationOpts
            ? (selectedPackage.durationOptions!.find(o => o.label === formData.durationSelection)
                || selectedPackage.durationOptions!.find(o => o.default)
                || selectedPackage.durationOptions![0])
            : null;
        const photographers = selectedOpt?.photographers || selectedPackage.photographers;
        const videographers = selectedOpt?.videographers || selectedPackage.videographers;
        const processingTime = selectedOpt?.processingTime || selectedPackage.processingTime;
        const digitalItems = (selectedOpt?.digitalItems?.filter(Boolean).length ? selectedOpt.digitalItems : selectedPackage.digitalItems)?.filter(Boolean) || [];
        const physicalItems = (selectedOpt?.physicalItems?.filter(p => p?.name).length ? selectedOpt.physicalItems : selectedPackage.physicalItems)?.filter(p => p?.name) || [];
        const hasAnyDetail = photographers || videographers || processingTime || digitalItems.length > 0 || physicalItems.length > 0;

        return (
            <div className="mt-3 space-y-2">
                <p className="text-xs font-semibold text-black">
                    Detail Package: {selectedPackage.name}
                    {selectedOpt && hasDurationOpts && <span className="font-normal text-neutral-700"> — {selectedOpt.label}</span>}
                </p>
                {hasAnyDetail ? (
                    <ul className="text-xs text-public-text-secondary space-y-1">
                        {photographers && <li>• {photographers}</li>}
                        {videographers && <li>• {videographers}</li>}
                        {processingTime && <li>• Waktu pengerjaan: {processingTime}</li>}
                        {digitalItems.map((item, i) => <li key={i}>• {item}</li>)}
                        {physicalItems.map((item, i) => <li key={i}>• {item.name}</li>)}
                    </ul>
                ) : (
                    <p className="text-xs text-public-text-secondary italic">Klik opsi Jam Kerja di bawah untuk melihat detail.</p>
                )}
            </div>
        );
    };

    const renderDurationOptions = () => {
        if (!selectedPackage?.durationOptions || selectedPackage.durationOptions.length === 0) return null;
        return (
            <div className="mt-2">
                <label className="text-xs font-semibold text-black">Jam Kerja</label>
                <p className="text-xs text-public-text-secondary mt-1 mb-2">Pilih durasi jam kerja </p>
                <div className="mt-2 grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {selectedPackage.durationOptions.map(opt => (
                        <label
                            key={opt.label}
                            className={`min-h-11 flex items-center justify-between border-b border-neutral-200 px-2 py-2.5 last:border-b-0 cursor-pointer transition-colors ${
                                formData.durationSelection === opt.label
                                    ? 'border-l-2 border-l-black bg-neutral-200'
                                    : 'hover:bg-neutral-50'
                            }`}
                        >
                            <span className="duration-option-label text-sm font-medium">{opt.label}</span>
                            <div className="flex items-center gap-3">
                                <span className="duration-option-price text-sm font-semibold text-black">{formatCurrency(opt.price)}</span>
                                <input
                                    type="radio"
                                    name="durationSelection"
                                    value={opt.label}
                                    checked={formData.durationSelection === opt.label}
                                    onChange={onFormChange}
                                    className="h-3 w-3 sm:h-3.5 sm:w-3.5 text-black focus:ring-neutral-900 flex-shrink-0"
                                />
                            </div>
                        </label>
                    ))}
                </div>
            </div>
        );
    };

    return (
        <>
            <fieldset className="min-w-0 space-y-3 border-0 bg-transparent p-0 shadow-none">
                <legend className="sr-only">Pilih package layanan</legend>
                <div className="mb-3 flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between sm:gap-3">
                    <div className="min-w-0">
                        <h5 className="package-picker-heading text-sm font-extrabold leading-snug text-slate-900">Pilih Package Anda</h5>
                    </div>
                    <span className="package-required-badge self-start rounded-full bg-neutral-100 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-neutral-950 sm:shrink-0">
                        Wajib dipilih
                    </span>
                </div>

                {isPackagesLoading ? (
                    <p className="rounded-xl border border-neutral-200 bg-white px-3 py-4 text-center text-sm font-medium text-slate-600">
                        Memuat package...
                    </p>
                ) : filteredPackages.length === 0 ? (
                    <p className="rounded-xl border border-amber-200 bg-amber-50 px-3 py-4 text-center text-sm font-medium text-amber-800">
                        Tidak ada package tersedia untuk wilayah ini.
                    </p>
                ) : (
                    <div
                        className="space-y-2"
                        ref={packagePickerRef}
                        onKeyDown={event => {
                            if (event.key === 'Escape') {
                                setIsPackagePickerOpen(false);
                                packagePickerTriggerRef.current?.focus();
                            }
                        }}
                    >
                        <label htmlFor="packageId" className="block text-xs font-bold text-neutral-950">
                            Package layanan
                        </label>
                        <button
                            id="packageId"
                            ref={packagePickerTriggerRef}
                            type="button"
                            aria-required="true"
                            aria-expanded={isPackagePickerOpen}
                            aria-controls="public-package-options"
                            onClick={() => setIsPackagePickerOpen(open => !open)}
                            className="flex w-full items-center gap-3 rounded-lg border border-neutral-300 bg-neutral-50 p-2.5 text-left shadow-none outline-none transition hover:bg-neutral-100 focus:border-black focus:ring-2 focus:ring-neutral-300"
                        >
                            {selectedPackage?.coverImages && selectedPackage.coverImages.length > 0 ? (
                                <img src={selectedPackage.coverImages[0]} alt="" className="h-12 w-12 shrink-0 rounded-lg object-cover" loading="lazy" decoding="async" />
                            ) : (
                                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-neutral-100 text-black">
                                    <PackageIcon className="h-5 w-5" aria-hidden="true" />
                                </span>
                            )}
                            <span className="min-w-0 flex-1">
                                <span className="package-picker-title block truncate text-sm font-bold text-slate-900">
                                    {selectedPackage?.name || 'Pilih package yang Anda inginkan'}
                                </span>
                                <span className="package-picker-subtitle block truncate text-xs font-medium text-slate-500">
                                    {selectedPackage?.category || 'Lihat pilihan package tersedia'}
                                </span>
                            </span>
                            {selectedPackage && (
                                <span className="hidden shrink-0 text-right sm:block">
                                    <span className="block text-[10px] font-semibold text-slate-500">
                                        {selectedPackage.durationOptions?.length ? 'Mulai dari' : 'Harga'}
                                    </span>
                                    <span className="package-picker-price block text-xs font-extrabold text-neutral-950">
                                        {formatCurrency(
                                            selectedPackage.durationOptions?.length
                                                ? Math.min(...selectedPackage.durationOptions.map(option => Number(option.price)))
                                                : Number(selectedPackage.price),
                                        )}
                                    </span>
                                </span>
                            )}
                            <ChevronDown className={`h-5 w-5 shrink-0 text-black transition-transform ${isPackagePickerOpen ? 'rotate-180' : ''}`} aria-hidden="true" />
                        </button>
                        {isPackagePickerOpen && (
                            <div
                                id="public-package-options"
                                role="group"
                                aria-label="Pilihan package"
                                className="space-y-2 rounded-xl border border-neutral-200 bg-neutral-50/70 p-1.5 sm:p-2"
                            >
                                {visiblePackageGroups.map(([category, categoryPackages], groupIndex) => (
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
                                                        onClick={() => {
                                                            onSelectPackage(pkg.id);
                                                            setIsPackagePickerOpen(false);
                                                        }}
                                                        className={`package-option-button grid w-full min-w-0 grid-cols-[2.5rem_minmax(0,1fr)] items-center gap-x-2 gap-y-0.5 rounded-lg border bg-white p-2 text-left shadow-sm transition hover:border-neutral-500 hover:bg-neutral-50 focus:border-neutral-900 focus:outline-none focus:ring-2 focus:ring-neutral-300 sm:flex sm:gap-3 sm:rounded-xl sm:p-2.5 ${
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
                                                            <span className="package-picker-title block text-sm font-bold text-slate-900">{pkg.name}</span>
                                                        </span>
                                                        <span className="package-picker-price-wrap col-start-2 flex w-full items-center justify-between gap-2 text-left sm:col-auto sm:block sm:w-auto sm:max-w-[7rem] sm:shrink-0 sm:whitespace-nowrap sm:text-right">
                                                            {hasDurationOptions && <span className="package-price-caption block text-[10px] font-semibold text-slate-500">Mulai dari</span>}
                                                            <span className="package-picker-price block text-[11px] font-extrabold text-neutral-950 sm:text-xs">{formatCurrency(startingPrice)}</span>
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
                <p className="mt-2 text-[11px] font-medium text-slate-600" aria-live="polite">
                    {formData.packageId
                        ? 'bisa memilih durasi.'
                        : 'Pilih salah satu package untuk melanjutkan booking.'}
                </p>
            </fieldset>

            {renderPackageDetail()}
            {renderDurationOptions()}

            {filteredPackages.length > 1 && formData.packageId && (
                <div className="mt-4 space-y-2">
                    <label className="block text-xs font-semibold text-black">Package Tambahan (Opsional)</label>
                    {!isAdditionalPackagesOpen ? (
                        <button
                            type="button"
                            onClick={() => setIsAdditionalPackagesOpen(true)}
                            className="w-full px-4 py-3 rounded-xl bg-black text-white font-semibold hover:bg-neutral-800 transition-all text-sm flex justify-center items-center gap-2"
                        >
                            Tampilkan Daftar Package Tambahan
                        </button>
                    ) : (
                        <div className="space-y-2">
                            {filteredPackages.filter(p => p.id !== formData.packageId).map(pkg => {
                                const isSelected = formData.selectedAdditionalPackageIds?.includes(pkg.id) || false;
                                const durationOptions = pkg.durationOptions || [];
                                const selectedDuration = durationOptions.find(option => option.label === formData.additionalPackageDurationSelections[pkg.id])
                                    || durationOptions.find(option => option.default)
                                    || durationOptions[0];
                                const selectedPrice = getAdditionalPackagePrice(pkg, formData.additionalPackageDurationSelections);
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
                                                <span className="block text-sm font-bold text-slate-900">{pkg.name}</span>
                                                {durationOptions.length > 1 && !isSelected && <span className="block text-[9px] font-semibold text-neutral-500">Mulai dari</span>}
                                                <span className="block text-[11px] font-extrabold text-neutral-950 sm:text-xs">
                                                    {formatCurrency(isSelected ? selectedPrice : durationOptions.length > 1 ? Math.min(...durationOptions.map(option => Number(option.price) || 0)) : pkg.price)}
                                                </span>
                                            </span>
                                            <div className="col-start-3 row-span-2 flex items-center justify-end px-1">
                                                <input
                                                    type="checkbox"
                                                    name="additionalPackages"
                                                    checked={isSelected}
                                                    onChange={event => {
                                                        const checked = event.target.checked;
                                                        setFormData(previous => {
                                                            const durationSelections = { ...(previous.additionalPackageDurationSelections || {}) };
                                                            if (checked && durationOptions.length > 0) {
                                                                durationSelections[pkg.id] = (durationOptions.find(option => option.default) || durationOptions[0]).label;
                                                            } else if (!checked) {
                                                                delete durationSelections[pkg.id];
                                                            }
                                                            return {
                                                                ...previous,
                                                                selectedAdditionalPackageIds: checked
                                                                    ? [...new Set([...(previous.selectedAdditionalPackageIds || []), pkg.id])]
                                                                    : (previous.selectedAdditionalPackageIds || []).filter(id => id !== pkg.id),
                                                                additionalPackageDurationSelections: durationSelections,
                                                            };
                                                        });
                                                    }}
                                                    className="h-4 w-4 text-black rounded focus:ring-neutral-900 flex-shrink-0 cursor-pointer pointer-events-none"
                                                />
                                            </div>
                                        </label>
                                        {isSelected && (
                                            <div className="space-y-2 rounded-lg border border-neutral-200 bg-neutral-50 p-3">
                                                <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
                                                    <p className="text-xs font-bold text-black">
                                                        Detail Package: {pkg.name}
                                                        {selectedDuration && <span className="font-normal text-neutral-600"> — {selectedDuration.label}</span>}
                                                    </p>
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
                                                ) : (
                                                    <p className="text-[11px] italic text-public-text-secondary">Rincian package belum diatur.</p>
                                                )}
                                                {durationOptions.length > 1 && (
                                                    <fieldset className="space-y-1 border-t border-neutral-200 pt-2">
                                                        <legend className="text-[11px] font-semibold text-black">Pilih jam kerja dan harga</legend>
                                                        {durationOptions.map(option => (
                                                            <label
                                                                key={option.label}
                                                                className={`flex min-h-10 cursor-pointer items-center justify-between gap-3 rounded-md border px-2.5 py-2 text-xs ${
                                                                    selectedDuration?.label === option.label
                                                                        ? 'border-neutral-900 bg-white'
                                                                        : 'border-neutral-200 bg-neutral-100 hover:bg-white'
                                                                }`}
                                                            >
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
                                                                            additionalPackageDurationSelections: {
                                                                                ...(previous.additionalPackageDurationSelections || {}),
                                                                                [pkg.id]: option.label,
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
                            <div className="flex justify-center mt-2">
                                <button type="button" onClick={() => setIsAdditionalPackagesOpen(false)} className="text-xs font-semibold text-public-text-secondary hover:underline">
                                    Tutup Daftar
                                </button>
                            </div>
                        </div>
                    )}
                </div>
            )}

            <div className="space-y-2 mt-4">
                <label className="block text-xs font-semibold text-black">Add-On Lainnya (Opsional)</label>
                <div className="space-y-1">
                    {filteredAddOns.length > 0 ? filteredAddOns.map(addon => (
                        <label
                            key={addon.id}
                            className={`flex items-center justify-between border-b border-neutral-200 px-2 py-2 last:border-b-0 cursor-pointer transition-colors ${
                                formData.selectedAddOnIds.includes(addon.id) ? 'bg-neutral-200' : 'hover:bg-neutral-50'
                            }`}
                        >
                            <span className="text-sm text-public-text-primary font-medium">{addon.name}</span>
                            <div className="flex items-center gap-2">
                                <span className="text-sm font-semibold text-black">{formatCurrency(addon.price)}</span>
                                <input
                                    type="checkbox"
                                    id={addon.id}
                                    name="addOns"
                                    checked={formData.selectedAddOnIds.includes(addon.id)}
                                    onChange={onFormChange}
                                    className="h-4 w-4 text-black rounded focus:ring-neutral-900 flex-shrink-0"
                                />
                            </div>
                        </label>
                    )) : (
                        <p className="text-xs text-public-text-secondary">Tidak ada add-on untuk wilayah ini.</p>
                    )}
                </div>
            </div>
        </>
    );
};
