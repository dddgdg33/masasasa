import React from 'react';
import { AddOn, Package, Profile } from '../../../../types';
import { CheckIcon } from '../../../../constants';
import Modal from '../../../../shared/ui/Modal';
import RupiahInput from '../../../../shared/form/RupiahInput';
import { formatCurrency } from '../../../../utils/currency';
import { OptionalPackageSelection, PublicPackagesFormData } from '../../hooks/usePublicPackagesBooking';

const UploadIcon = (props: React.SVGProps<SVGSVGElement>) => (
    <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
        <polyline points="17 8 12 3 7 8" />
        <line x1="12" y1="3" x2="12" y2="15" />
    </svg>
);

const NOTE_ITEM_PATTERN = /^(note|catatan)\b/i;

const isNoteItem = (text: string) => NOTE_ITEM_PATTERN.test(text.trim());

interface PublicPackageBookingModalProps {
    isOpen: boolean;
    selectedPackage: Package | null;
    isSubmitted: boolean;
    isSubmitting: boolean;
    whatsappUrl: string;
    formData: PublicPackagesFormData;
    setFormData: React.Dispatch<React.SetStateAction<PublicPackagesFormData>>;
    optionalPackages: OptionalPackageSelection[];
    setOptionalPackages: React.Dispatch<React.SetStateAction<OptionalPackageSelection[]>>;
    visiblePackages: Package[];
    visibleAddOns: AddOn[];
    selectedRegion: string | null;
    promoFeedback: { type: string; message: string };
    discountAmount: number;
    discountText: string;
    totalProject: number;
    suggestedDp: number;
    userProfile: Profile;
    paymentProof: File | null;
    paymentProofPreviewUrl: string | null;
    onClose: () => void;
    onFormChange: (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => void;
    onFileChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
    onPaymentProofDrop: (e: React.DragEvent<HTMLDivElement>) => void;
    onSubmit: (e: React.FormEvent) => Promise<void>;
}

export const PublicPackageBookingModal: React.FC<PublicPackageBookingModalProps> = ({
    isOpen,
    selectedPackage,
    isSubmitted,
    isSubmitting,
    whatsappUrl,
    formData,
    setFormData,
    optionalPackages,
    setOptionalPackages,
    visiblePackages,
    visibleAddOns,
    selectedRegion,
    promoFeedback,
    discountAmount,
    discountText,
    totalProject,
    suggestedDp,
    userProfile,
    paymentProof,
    paymentProofPreviewUrl,
    onClose,
    onFormChange,
    onFileChange,
    onPaymentProofDrop,
    onSubmit,
}) => (
    <Modal isOpen={isOpen} onClose={onClose} title={`Booking: ${selectedPackage?.name}`} size="5xl">
        {isSubmitted ? (
            <div className="p-4 sm:p-8">
                <div className="mx-auto max-w-md rounded-[28px] border border-brand-border/80 bg-gradient-to-br from-brand-surface via-white to-brand-bg/70 p-5 shadow-[0_18px_40px_-20px_rgba(15,23,42,0.35)] sm:p-7">
                    <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full grad-green text-white shadow-inner shadow-green-200/80">
                        <svg viewBox="0 0 24 24" fill="none" className="h-8 w-8" aria-hidden="true">
                            <path d="M5 12.5 9.2 16.7 19 6.8" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                    </div>

                    <div className="mt-5 text-center">
                        <h3 className="text-2xl font-semibold tracking-tight text-brand-text-light sm:text-3xl">Terima Kasih!</h3>
                        <p className="mt-3 text-sm leading-relaxed text-brand-text-secondary sm:text-base">
                            Formulir booking Anda telah kami terima. Tim kami akan segera menghubungi Anda untuk konfirmasi.
                        </p>
                    </div>

                    <div className="mt-7 space-y-3">
                        <a
                            href={whatsappUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="button-primary w-full justify-center"
                        >
                            Konfirmasi via WhatsApp
                        </a>
                        <button
                            type="button"
                            onClick={onClose}
                            className="button-secondary w-full justify-center"
                        >
                            Tutup
                        </button>
                    </div>
                </div>
            </div>
        ) : (
            <form id="package-booking-form" onSubmit={onSubmit} className="space-y-8 p-2 sm:p-4 form-compact form-compact--ios-scale">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
                    {/* Column 1: Client Info & Main Package */}
                    <div className="space-y-6 bg-brand-surface/60 p-6 rounded-3xl border border-brand-border/80 shadow-sm booking-form-section">
                        <div className="space-y-1">
                            <h4 className="text-base font-semibold text-brand-text-light flex items-center gap-2">
                                <span className="w-2 h-2 rounded-full bg-brand-accent" />
                                Informasi Anda & Acara Pernikahan
                            </h4>
                            <p className="text-xs text-brand-text-secondary">Lengkapi data diri dan detail acara Anda.</p>
                        </div>
                        <div className="space-y-4">
                            <div className="input-group">
                                <input type="text" id="clientName" name="clientName" value={formData.clientName} onChange={onFormChange} className="input-field" placeholder="Contoh: Andi & Sinta" required />
                                <label htmlFor="clientName" className="input-label">Nama Pengantin</label>
                            </div>
                            <div className="input-group">
                                <input type="tel" id="phone" name="phone" value={formData.phone} onChange={onFormChange} className="input-field" placeholder="Contoh: 0812 3456 7890" required />
                                <label htmlFor="phone" className="input-label">Nomor WhatsApp</label>
                            </div>
                            <div className="input-group">
                                <input type="date" id="date" name="date" value={formData.date} onChange={onFormChange} className="input-field" placeholder=" " />
                                <label htmlFor="date" className="input-label">Tanggal Acara Pernikahan (Opsional)</label>
                                {!formData.date && <p className="text-[10px] text-brand-text-secondary mt-1">Kosongkan jika tanggal acara belum ditentukan.</p>}
                                {formData.date && (
                                    <button type="button" onClick={() => setFormData(prev => ({ ...prev, date: '' }))} className="mt-1 text-xs font-semibold text-brand-accent hover:underline">
                                        Kosongkan tanggal
                                    </button>
                                )}
                            </div>
                            <div className="input-group">
                                <input type="text" id="location" name="location" value={formData.location} onChange={onFormChange} className="input-field" placeholder="Contoh: Kota / nama gedung" />
                                <label htmlFor="location" className="input-label">Alamat Acara Pernikahan</label>
                            </div>
                        </div>

                        <div className="pt-4 border-t border-brand-border space-y-4">
                            <div className="space-y-1">
                                <h4 className="text-base font-semibold text-brand-text-light flex items-center gap-2">
                                    <span className="w-2 h-2 rounded-full bg-brand-accent" />
                                    Pilihan Package & Durasi
                                </h4>
                                <p className="text-xs text-brand-text-secondary">Detail paket utama yang dipilih.</p>
                            </div>

                            {selectedPackage && (() => {
                                const pkg = selectedPackage;
                                const hasDurationOpts = pkg.durationOptions && pkg.durationOptions.length > 0;
                                const selectedOpt = hasDurationOpts
                                    ? (pkg.durationOptions!.find(o => o.label === formData.durationSelection) || pkg.durationOptions!.find(o => o.default) || pkg.durationOptions![0])
                                    : null;
                                const photographers = selectedOpt?.photographers || pkg.photographers;
                                const videographers = selectedOpt?.videographers || pkg.videographers;
                                const processingTime = selectedOpt?.processingTime || pkg.processingTime;
                                const digitalItems = (selectedOpt?.digitalItems?.filter(Boolean).length ? selectedOpt.digitalItems : pkg.digitalItems)?.filter(Boolean) || [];
                                const physicalItems = (selectedOpt?.physicalItems?.filter((p: { name?: string }) => p?.name).length ? selectedOpt.physicalItems : pkg.physicalItems)?.filter((p: { name?: string }) => p?.name) || [];
                                const hasAnyDetail = photographers || videographers || processingTime || digitalItems.length > 0 || physicalItems.length > 0;
                                return (
                                    <div className="p-4 border border-brand-border bg-brand-bg/50 rounded-2xl space-y-2.5">
                                        <p className="text-xs font-semibold text-brand-accent flex items-center justify-between">
                                            <span>{pkg.name}</span>
                                            {selectedOpt && hasDurationOpts && <span className="font-normal text-brand-text-secondary">({selectedOpt.label})</span>}
                                        </p>
                                        {hasAnyDetail ? (
                                            <ul className="text-xs text-brand-text-secondary space-y-1.5 pl-2">
                                                {photographers && <li className="flex items-center gap-2"><CheckIcon className="w-3.5 h-3.5 text-brand-accent shrink-0" /><span>{photographers}</span></li>}
                                                {videographers && <li className="flex items-center gap-2"><CheckIcon className="w-3.5 h-3.5 text-brand-accent shrink-0" /><span>{videographers}</span></li>}
                                                {processingTime && <li className="flex items-center gap-2"><CheckIcon className="w-3.5 h-3.5 text-brand-accent shrink-0" /><span>Pengerjaan: {processingTime}</span></li>}
                                                {digitalItems.map((item: string, i: number) => (
                                                    isNoteItem(item) ? (
                                                        <li key={i} className="border-t border-brand-border pt-2 font-semibold text-brand-text-light">{item}</li>
                                                    ) : (
                                                        <li key={i} className="flex items-center gap-2"><CheckIcon className="w-3.5 h-3.5 text-brand-accent shrink-0" /><span>{item}</span></li>
                                                    )
                                                ))}
                                                {physicalItems.map((item: { name: string }, i: number) => (
                                                    isNoteItem(item.name) ? (
                                                        <li key={i} className="border-t border-brand-border pt-2 font-semibold text-brand-text-light">{item.name}</li>
                                                    ) : (
                                                        <li key={i} className="flex items-center gap-2"><CheckIcon className="w-3.5 h-3.5 text-brand-accent shrink-0" /><span>{item.name}</span></li>
                                                    )
                                                ))}
                                            </ul>
                                        ) : (
                                            <p className="text-xs text-brand-text-secondary italic">Pilih opsi Jam Kerja untuk melihat detail.</p>
                                        )}
                                    </div>
                                );
                            })()}

                            {selectedPackage?.durationOptions && selectedPackage.durationOptions.length > 0 && (
                                <div className="space-y-2">
                                    <label className="text-xs font-semibold text-brand-text-light">Jam Kerja / Durasi</label>
                                    <div className="package-duration-row flex flex-nowrap gap-2 overflow-x-auto pb-2">
                                        {selectedPackage.durationOptions.map(opt => {
                                            const isSelected = formData.durationSelection === opt.label;
                                            return (
                                                <label
                                                    key={opt.label}
                                                    className={`package-duration-card flex min-w-[150px] cursor-pointer flex-col justify-between gap-2 rounded-2xl border-2 p-3 transition-all shrink-0 ${isSelected ? 'border-brand-accent bg-brand-accent text-white shadow-sm' : 'border-brand-border bg-brand-surface hover:border-brand-accent/50'}`}
                                                >
                                                    <span className={`flex items-center justify-between gap-2 text-xs font-semibold ${isSelected ? 'text-white' : 'text-brand-text-primary'}`}>
                                                        {opt.label}
                                                        {opt.default && (
                                                            <span className={`rounded-full px-2 py-0.5 text-[9px] font-semibold uppercase ${isSelected ? 'bg-white/20 text-white' : 'bg-brand-accent/10 text-brand-accent'}`}>
                                                                Default
                                                            </span>
                                                        )}
                                                    </span>
                                                    <span className={`flex items-center justify-between gap-2 pt-2 border-t ${isSelected ? 'border-white/40' : 'border-brand-border/60'}`}>
                                                        <span className={`package-duration-price-value text-[10px] font-semibold ${isSelected ? 'text-white' : 'text-brand-text-secondary'}`}>
                                                            {formatCurrency(opt.price)}
                                                        </span>
                                                        <input type="radio" name="durationSelection" value={opt.label} checked={isSelected} onChange={onFormChange} className={`h-4 w-4 ${isSelected ? 'accent-white' : 'accent-brand-accent'}`} />
                                                    </span>
                                                </label>
                                            );
                                        })}
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Column 2: Optional Packages, Add-ons, Promo, Payment */}
                    <div className="space-y-4 md:space-y-6 booking-form-section">
                        {visiblePackages.filter(p => p.id !== selectedPackage?.id).length > 0 && (
                            <div className="space-y-3">
                                <h4 className="flex items-center gap-2 text-xs font-semibold text-brand-text-light">
                                    <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-brand-accent md:hidden" />
                                    Paket Tambahan (Opsional)
                                </h4>
                                <div className="space-y-2.5 max-h-[600px] overflow-y-auto pr-1">
                                    {visiblePackages
                                        .filter(p => p.id !== selectedPackage?.id)
                                        .map(pkg => {
                                            const isSelected = optionalPackages.some(op => op.id === pkg.id);
                                            const selectedOptional = optionalPackages.find(op => op.id === pkg.id);
                                            const hasDurationOpts = pkg.durationOptions && pkg.durationOptions.length > 0;
                                            const selectedOpt = hasDurationOpts
                                                ? (pkg.durationOptions!.find(o => o.label === selectedOptional?.selectedDuration) || pkg.durationOptions!.find(o => o.default) || pkg.durationOptions![0])
                                                : null;
                                            const photographers = selectedOpt?.photographers || pkg.photographers;
                                            const videographers = selectedOpt?.videographers || pkg.videographers;
                                            const processingTime = selectedOpt?.processingTime || pkg.processingTime;
                                            const digitalItems = (selectedOpt?.digitalItems?.filter(Boolean).length ? selectedOpt.digitalItems : pkg.digitalItems)?.filter(Boolean) || [];
                                            const physicalItems = (selectedOpt?.physicalItems?.filter((p: { name?: string }) => p?.name).length ? selectedOpt.physicalItems : pkg.physicalItems)?.filter((p: { name?: string }) => p?.name) || [];
                                            const hasAnyDetail = photographers || videographers || processingTime || digitalItems.length > 0 || physicalItems.length > 0;
                                            return (
                                                <div key={pkg.id} className="p-3.5 border border-brand-border bg-brand-bg/40 rounded-2xl space-y-2.5 text-xs">
                                                    <div className="flex items-center justify-between gap-3">
                                                        <label className="flex items-center gap-2.5 cursor-pointer flex-1">
                                                            <input
                                                                type="checkbox"
                                                                checked={isSelected}
                                                                onChange={(e) => {
                                                                    if (e.target.checked) {
                                                                        const defaultDuration = pkg.durationOptions && pkg.durationOptions.length > 0
                                                                            ? (pkg.durationOptions.find(o => o.default) || pkg.durationOptions[0])
                                                                            : undefined;
                                                                        setOptionalPackages([...optionalPackages, {
                                                                            id: pkg.id,
                                                                            name: pkg.name,
                                                                            price: defaultDuration?.price ?? pkg.price,
                                                                            selectedDuration: defaultDuration?.label,
                                                                        }]);
                                                                    } else {
                                                                        setOptionalPackages(optionalPackages.filter(op => op.id !== pkg.id));
                                                                    }
                                                                }}
                                                                className="h-4 w-4 rounded accent-brand-accent"
                                                            />
                                                            <span className="font-semibold text-brand-text-light">{pkg.name}</span>
                                                        </label>
                                                        <span className="font-semibold text-brand-accent">
                                                            {formatCurrency(selectedOptional?.price ?? (hasDurationOpts ? (pkg.durationOptions!.find(o => o.default) || pkg.durationOptions![0])!.price : pkg.price))}
                                                        </span>
                                                    </div>
                                                    {isSelected && (
                                                        <div className="pt-3 pl-6 space-y-2.5 border-t border-brand-border/60">
                                                            {hasAnyDetail ? (
                                                                <ul className="text-[11px] text-brand-text-secondary space-y-1.5">
                                                                    {photographers && <li className="flex items-center gap-1.5"><CheckIcon className="w-3.5 h-3.5 text-brand-accent shrink-0" /><span>{photographers}</span></li>}
                                                                    {videographers && <li className="flex items-center gap-1.5"><CheckIcon className="w-3.5 h-3.5 text-brand-accent shrink-0" /><span>{videographers}</span></li>}
                                                                    {processingTime && <li className="flex items-center gap-1.5"><CheckIcon className="w-3.5 h-3.5 text-brand-accent shrink-0" /><span>Pengerjaan: {processingTime}</span></li>}
                                                                    {digitalItems.map((item: string, i: number) => (
                                                                        isNoteItem(item) ? (
                                                                            <li key={i} className="border-t border-brand-border pt-2 font-semibold text-brand-text-light">{item}</li>
                                                                        ) : (
                                                                            <li key={i} className="flex items-center gap-1.5"><CheckIcon className="w-3.5 h-3.5 text-brand-accent shrink-0" /><span>{item}</span></li>
                                                                        )
                                                                    ))}
                                                                    {physicalItems.map((item: { name: string }, i: number) => (
                                                                        isNoteItem(item.name) ? (
                                                                            <li key={i} className="border-t border-brand-border pt-2 font-semibold text-brand-text-light">{item.name}</li>
                                                                        ) : (
                                                                            <li key={i} className="flex items-center gap-1.5"><CheckIcon className="w-3.5 h-3.5 text-brand-accent shrink-0" /><span>{item.name}</span></li>
                                                                        )
                                                                    ))}
                                                                </ul>
                                                            ) : pkg.processingTime ? (
                                                                <p className="text-[11px] text-brand-text-secondary whitespace-pre-wrap">Pengerjaan: {pkg.processingTime}</p>
                                                            ) : null}

                                                            {hasDurationOpts && (
                                                                <div className="pt-2">
                                                                    <p className="text-[10px] font-semibold text-brand-text-secondary mb-1.5">Pilih Jam Kerja Tambahan:</p>
                                                                    <div className="package-duration-row flex flex-nowrap gap-2 overflow-x-auto pb-1">
                                                                        {pkg.durationOptions!.map(opt => {
                                                                            const isOptSelected = selectedOptional?.selectedDuration === opt.label;
                                                                            return (
                                                                                <label
                                                                                    key={opt.label}
                                                                                    className={`package-duration-card flex min-w-[130px] cursor-pointer flex-col justify-between gap-1 rounded-xl border p-2 text-[10px] shrink-0 ${isOptSelected ? 'border-brand-accent bg-brand-accent text-white font-semibold' : 'border-brand-border bg-brand-surface'}`}
                                                                                >
                                                                                    <span className="flex items-center justify-between">
                                                                                        <span>{opt.label}</span>
                                                                                        <input
                                                                                            type="radio"
                                                                                            name={`duration-${pkg.id}`}
                                                                                            checked={isOptSelected}
                                                                                            onChange={() => {
                                                                                                setOptionalPackages(optionalPackages.map(op =>
                                                                                                    op.id === pkg.id
                                                                                                        ? { ...op, price: Number(opt.price), selectedDuration: opt.label }
                                                                                                        : op,
                                                                                                ));
                                                                                            }}
                                                                                            className={`h-3 w-3 ${isOptSelected ? 'accent-white' : 'accent-brand-accent'}`}
                                                                                        />
                                                                                    </span>
                                                                                    <span className={`font-semibold ${isOptSelected ? 'text-white' : 'text-brand-accent'}`}>
                                                                                        {formatCurrency(opt.price)}
                                                                                    </span>
                                                                                </label>
                                                                            );
                                                                        })}
                                                                    </div>
                                                                </div>
                                                            )}
                                                        </div>
                                                    )}
                                                </div>
                                            );
                                        })}
                                </div>
                            </div>
                        )}

                        {visibleAddOns.length > 0 && (
                            <div className="booking-options-addon-section space-y-2 border-t border-brand-accent/25 pt-3 md:border-t-0 md:pt-0">
                                <h4 className="flex items-center gap-2 text-xs font-semibold text-brand-text-light">
                                    <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-brand-accent md:hidden" />
                                    Add-On Lainnya {selectedRegion ? `(Wilayah ${selectedRegion.toUpperCase()})` : ''}
                                </h4>
                                <div className="max-h-[600px] overflow-y-auto divide-y divide-brand-border/70">
                                    {visibleAddOns.map(addon => (
                                        <label key={addon.id} className="package-addon-option flex items-center justify-between px-2 py-2 hover:bg-brand-surface cursor-pointer text-xs transition-colors">
                                            <span className="font-semibold text-brand-text-primary">{addon.name}</span>
                                            <div className="flex items-center gap-3">
                                                <span className="font-semibold text-brand-text-secondary">{formatCurrency(addon.price)}</span>
                                                <input type="checkbox" id={addon.id} name="addOns" checked={formData.selectedAddOnIds.includes(addon.id)} onChange={onFormChange} className="h-4 w-4 rounded accent-brand-accent" />
                                            </div>
                                        </label>
                                    ))}
                                </div>
                            </div>
                        )}

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <div className="input-group">
                                <input type="text" id="promoCode" name="promoCode" value={formData.promoCode} onChange={onFormChange} className="input-field" placeholder="Contoh: WEDDING10" />
                                <label htmlFor="promoCode" className="input-label">Kode Promo (Opsional)</label>
                                {promoFeedback.message && (
                                    <p className={`text-xs mt-1 ${promoFeedback.type === 'success' ? 'text-green-500' : 'text-red-500'}`}>
                                        {promoFeedback.message}
                                    </p>
                                )}
                            </div>
                            <div className="input-group">
                                <RupiahInput
                                    id="transportCost"
                                    name="transportCost"
                                    value={String(formData.transportCost ?? '')}
                                    onChange={(raw) => setFormData(prev => ({ ...prev, transportCost: raw }))}
                                    className="input-field"
                                    placeholder="Contoh: 250.000"
                                />
                                <label htmlFor="transportCost" className="input-label">Biaya Transport (Opsional)</label>
                            </div>
                        </div>

                        {/* Cost Breakdown & DP Payment Box */}
                        <div className="payment-summary p-5 bg-brand-bg/60 border border-brand-border rounded-2xl space-y-4">
                            <h4 className="text-xs font-semibold text-brand-text-light uppercase tracking-wider">Rincian Pembayaran</h4>
                            <div className="space-y-2 text-xs">
                                <div className="flex justify-between items-center text-brand-text-secondary">
                                    <span>Package Utama</span>
                                    <span className="font-semibold text-brand-text-primary">
                                        {(() => {
                                            if (!selectedPackage) return formatCurrency(0);
                                            const opts = selectedPackage.durationOptions;
                                            if (!opts || opts.length === 0) return formatCurrency(selectedPackage.price);
                                            const selected = opts.find(o => o.label === formData.durationSelection) || opts.find(o => o.default) || opts[0];
                                            return formatCurrency(selected?.price ?? selectedPackage.price);
                                        })()}
                                    </span>
                                </div>
                                {optionalPackages.map(op => (
                                    <div key={op.id} className="flex justify-between items-center text-brand-text-secondary pl-2">
                                        <span>+ Tambahan: {op.name}</span>
                                        <span className="font-semibold text-brand-text-primary">{formatCurrency(op.price)}</span>
                                    </div>
                                ))}
                                {formData.selectedAddOnIds.length > 0 && visibleAddOns.filter(a => formData.selectedAddOnIds.includes(a.id)).map(a => (
                                    <div key={a.id} className="flex justify-between items-center text-brand-text-secondary pl-2">
                                        <span>+ Add-on: {a.name}</span>
                                        <span className="font-semibold text-brand-text-primary">{formatCurrency(a.price)}</span>
                                    </div>
                                ))}
                                {Number(formData.transportCost) > 0 && (
                                    <div className="flex justify-between items-center text-brand-text-secondary pl-2">
                                        <span>+ Biaya Transport</span>
                                        <span className="font-semibold text-brand-text-primary">{formatCurrency(Number(formData.transportCost) || 0)}</span>
                                    </div>
                                )}
                                {discountAmount > 0 && (
                                    <div className="flex justify-between items-center text-green-600 pl-2">
                                        <span>- Diskon ({discountText})</span>
                                        <span className="font-semibold">-{formatCurrency(discountAmount)}</span>
                                    </div>
                                )}
                                <div className="flex justify-between items-center font-semibold text-base pt-3 border-t border-brand-border text-brand-text-light">
                                    <span>Total Biaya</span>
                                    <span className="text-brand-accent text-lg">{formatCurrency(totalProject)}</span>
                                </div>
                            </div>

                            <div className="pt-3 border-t border-brand-border space-y-4">
                                <div className="text-xs space-y-1">
                                    <p className="text-brand-text-secondary">Silakan transfer Uang Muka (DP) ke rekening:</p>
                                    <p className="payment-bank-account font-semibold text-brand-text-light p-2 bg-brand-surface rounded-xl border border-brand-border text-center tracking-wide">
                                        {userProfile.bankAccount}
                                    </p>
                                </div>
                                <div className="input-group !mt-0">
                                    <RupiahInput
                                        id="dp"
                                        name="dp"
                                        value={String(formData.dp ?? '')}
                                        onChange={(raw) => setFormData(prev => ({ ...prev, dp: raw }))}
                                        className="input-field text-right font-semibold"
                                        placeholder="Contoh: 1.500.000"
                                    />
                                    <label htmlFor="dp" className="input-label">Jumlah DP</label>
                                    <p className="text-[11px] text-brand-text-secondary mt-1 text-right">
                                        Saran DP (30%): <strong className="text-brand-accent">{formatCurrency(suggestedDp)}</strong>
                                    </p>
                                </div>
                            </div>
                        </div>

                        <div className="space-y-2">
                            <label htmlFor="dpPaymentProof" className="text-xs font-semibold text-brand-text-light block">Unggah Bukti Transfer DP</label>
                            <div
                                onDragOver={(event) => event.preventDefault()}
                                onDrop={onPaymentProofDrop}
                                className="flex min-h-[92px] items-center gap-3 rounded-xl border border-dashed border-white/40 bg-brand-accent px-3 py-3 text-white transition-colors hover:bg-brand-accent/90 sm:px-4"
                            >
                                {paymentProofPreviewUrl ? (
                                    <img
                                        src={paymentProofPreviewUrl}
                                        alt={`Pratinjau bukti transfer ${paymentProof?.name ?? ''}`.trim()}
                                        width={80}
                                        height={80}
                                        className="h-20 w-20 shrink-0 rounded-lg border border-white/50 bg-white object-contain"
                                        loading="lazy"
                                        decoding="async"
                                    />
                                ) : paymentProof ? (
                                    <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-lg border border-white/50 bg-white/10 text-xs font-bold" aria-hidden="true">
                                        PDF
                                    </div>
                                ) : (
                                    <UploadIcon className="h-7 w-7 shrink-0 text-white" />
                                )}
                                <div className="min-w-0 flex-1">
                                    <div className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1">
                                        <label htmlFor="dpPaymentProof" className="relative inline-flex shrink-0 cursor-pointer items-center justify-center rounded-md border border-white bg-white px-2 py-0.5 text-[10px] font-semibold leading-4 text-brand-accent hover:bg-white/90">
                                            <span>{paymentProof ? 'Ganti file' : 'Pilih file'}</span>
                                            <input id="dpPaymentProof" name="dpPaymentProof" type="file" className="sr-only" onChange={onFileChange} accept="image/png, image/jpeg, image/jpg, application/pdf" />
                                        </label>
                                        <span className="min-w-0 truncate text-xs text-white" title={paymentProof?.name || 'No file chosen'}>
                                            {paymentProof?.name || 'No file chosen'}
                                        </span>
                                    </div>
                                    <p className="mt-1 text-[11px] leading-4 text-white/90">atau seret dan lepas</p>
                                    <p className="text-[11px] leading-4 text-white/90">PNG, JPG, PDF hingga 10MB</p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="flex justify-end gap-3 pt-6 border-t border-brand-border">
                    <button type="button" onClick={onClose} className="button-secondary px-6">Batal</button>
                    <button type="submit" disabled={isSubmitting} className="button-primary px-8">{isSubmitting ? 'Mengirim...' : 'Kirim Booking'}</button>
                </div>
            </form>
        )}
    </Modal>
);
