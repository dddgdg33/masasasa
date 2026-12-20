import React, { useMemo } from 'react';
import Modal from '../../../shared/ui/Modal';
import { PublicBookingFormProps } from '../../../types';
import { buildPublicShareUrl } from '../../../utils/publicRouting';
import { usePublicBookingForm } from '../hooks/usePublicBookingForm';
import { PublicBookingPackageSection } from './booking/PublicBookingPackageSection';
import { PublicBookingPaymentSection } from './booking/PublicBookingPaymentSection';
import { PublicBookingStyles } from './booking/PublicBookingStyles';
import { PublicBookingSuccess } from './booking/PublicBookingSuccess';

const PublicBookingForm: React.FC<PublicBookingFormProps> = (props) => {
    const { userProfile } = props;
    const booking = usePublicBookingForm(props);
    const template = userProfile.publicPageConfig?.template || 'classic';

    const formattedTerms = useMemo(() => {
        if (!userProfile.termsAndConditions) return null;
        return userProfile.termsAndConditions.split('\n').map((line, index) => {
            if (line.trim() === '') return <div key={index} className="h-4"></div>;
            const emojiRegex = /^(📜|📅|💰|📦|⏱|➕)\s/;
            if (emojiRegex.test(line)) {
                return <h3 key={index} className="text-lg font-semibold text-gradient mt-4 mb-2">{line}</h3>;
            }
            if (line.trim().startsWith('- ')) {
                return <p key={index} className="ml-4 text-brand-text-primary">{line.trim().substring(2)}</p>;
            }
            return <p key={index} className="text-brand-text-primary">{line}</p>;
        });
    }, [userProfile.termsAndConditions]);

    if (booking.isSubmitted) {
        return <PublicBookingSuccess submittedData={booking.submittedData} userProfile={userProfile} />;
    }

    if (booking.selectedRegion === null) {
        return (
            <div className="flex items-center justify-center min-h-screen p-3 md:p-4">
                <div className="w-full max-w-lg p-6 md:p-8 text-center bg-public-surface rounded-2xl shadow-lg border border-public-border">
                    <h4 className="text-xl font-bold text-gradient mb-6">{'Informasi Pengantin & Acara Pernikahan'}</h4>
                    <p className="mt-3 text-public-text-secondary text-xs md:text-sm">Untuk meminimalisir kesalahan, silakan pilih wilayah terlebih dahulu.</p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-5">
                        {booking.regionOptions.map(r => (
                            <a
                                key={r.value}
                                className="button-primary text-center"
                                href={buildPublicShareUrl('booking', undefined, { query: { ...booking.leadIdentityParams, region: r.value } })}
                            >
                                {r.label}
                            </a>
                        ))}
                    </div>
                </div>
            </div>
        );
    }

    const suggestedDp = booking.totalProject * 0.3;
    const selectedPackage = booking.filteredPackages.find(pkg => pkg.id === booking.formData.packageId);

    return (
        <div className={`public-page-body template-wrapper template-${template} min-h-screen p-3 md:p-4 sm:p-6 lg:p-8 flex items-center justify-center`}>
            <PublicBookingStyles />
            <div ref={booking.formRef} className="form-container">
                {template === 'modern' && (
                    <div className="p-4 sm:p-6 md:p-8 bg-public-surface rounded-2xl border border-public-border hidden md:block">
                        {userProfile.logoBase64
                            ? <img src={userProfile.logoBase64} alt="logo" className="h-12 mb-4" loading="lazy" decoding="async" />
                            : <h2 className="text-2xl font-bold text-gradient">{userProfile.companyName}</h2>}
                        <p className="text-public-text-secondary text-sm mt-4">{userProfile.bio}</p>
                    </div>
                )}
                <div className="bg-public-surface p-3 md:p-4 sm:p-6 md:p-8 rounded-2xl shadow-lg border border-public-border">
                    <div className="w-full h-32 sm:h-48 md:h-64 mb-6 rounded-xl overflow-hidden shadow-md">
                        {(userProfile.publicPageConfig?.backgroundImages?.bookingForm || userProfile.publicPageConfig?.backgroundImages?.eventDetail) && (
                            <img
                                src={userProfile.publicPageConfig.backgroundImages.bookingForm || userProfile.publicPageConfig.backgroundImages.eventDetail}
                                alt="Hero"
                                className="w-full h-full object-cover"
                                loading="lazy"
                                decoding="async"
                                onError={(event) => {
                                    event.currentTarget.style.visibility = 'hidden';
                                }}
                            />
                        )}
                    </div>
                    <div className="text-center mb-6 md:mb-8">
                        <h1 className="text-2xl md:text-3xl font-bold text-gradient">{userProfile.companyName}</h1>
                    </div>

                    <form className="public-booking-form space-y-5" onSubmit={booking.handleSubmit}>
                        <input
                            type="text"
                            name="website"
                            value={booking.honeypot}
                            onChange={(e) => booking.setHoneypot(e.target.value)}
                            style={{ position: 'absolute', left: '-9999px', width: '1px', height: '1px' }}
                            tabIndex={-1}
                            autoComplete="off"
                            aria-hidden="true"
                        />

                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-x-6 md:gap-x-8 gap-y-2">
                            <div className="space-y-5">
                                <h4 className="text-sm md:text-base font-semibold text-gradient border-b border-black pb-2">
                                    {'Informasi Pengantin & Acara Pernikahan'}
                                </h4>
                                <div className="space-y-2">
                                    <label htmlFor="clientName" className="block text-xs text-black">{'Nama Pengantin'}</label>
                                    <input
                                        type="text"
                                        id="clientName"
                                        name="clientName"
                                        value={booking.formData.clientName}
                                        onChange={booking.handleFormChange}
                                        className="w-full px-4 py-3 rounded-xl border border-public-border bg-white text-black focus:outline-none focus:border-black transition-all"
                                        placeholder="Masukkan Nama Pengantin"
                                        required
                                    />
                                </div>
                                <div className="space-y-2">
                                    <label htmlFor="phone" className="block text-xs text-black">{'Nomor Telepon (WhatsApp)'}</label>
                                    <input
                                        type="tel"
                                        id="phone"
                                        name="phone"
                                        value={booking.formData.phone}
                                        onChange={booking.handleFormChange}
                                        className="w-full px-4 py-3 rounded-xl border border-public-border bg-white text-black focus:outline-none focus:border-black transition-all"
                                        placeholder="08123456789"
                                        required
                                    />
                                </div>
                                <div className="space-y-2">
                                    <label htmlFor="email" className="block text-xs text-black">Email (Opsional)</label>
                                    <input
                                        type="email"
                                        id="email"
                                        name="email"
                                        value={booking.formData.email}
                                        onChange={booking.handleFormChange}
                                        className="w-full px-4 py-3 rounded-xl border border-public-border bg-white text-black focus:outline-none focus:border-black transition-all"
                                        placeholder="email@example.com (opsional - bisa dikosongkan)"
                                    />
                                </div>
                                <div className="space-y-2">
                                    <label htmlFor="instagram" className="block text-xs text-black">Instagram (Opsional)</label>
                                    <input
                                        type="text"
                                        id="instagram"
                                        name="instagram"
                                        value={booking.formData.instagram}
                                        onChange={booking.handleFormChange}
                                        className="w-full px-4 py-3 rounded-xl border border-public-border bg-white text-black focus:outline-none focus:border-black transition-all"
                                        placeholder="@username (opsional - bisa dikosongkan)"
                                    />
                                </div>

                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                    <div className="space-y-2">
                                        <label htmlFor="projectType" className="block text-xs text-black">{'Jenis Acara Pernikahan'}</label>
                                        <select
                                            id="projectType"
                                            name="projectType"
                                            value={booking.formData.projectType}
                                            onChange={booking.handleFormChange}
                                            className="w-full px-4 py-3 rounded-xl border border-public-border bg-white text-black focus:outline-none focus:border-black transition-all"
                                            required
                                        >
                                            <option value="" disabled>Pilih Jenis...</option>
                                            {userProfile.projectTypes.map(pt => <option key={pt} value={pt}>{pt}</option>)}
                                        </select>
                                    </div>
                                    <div className="space-y-2">
                                        <label htmlFor="date" className="block text-xs text-black">{'Tanggal Acara Pernikahan (Opsional)'}</label>
                                        <input
                                            type="date"
                                            id="date"
                                            name="date"
                                            value={booking.formData.date}
                                            onChange={booking.handleFormChange}
                                            className="w-full px-4 py-3 rounded-xl border border-public-border bg-white text-black focus:outline-none focus:border-black transition-all"
                                        />
                                        <p className="text-[10px] text-public-text-secondary">Kosongkan jika tanggal acara belum ditentukan.</p>
                                        {booking.formData.date && (
                                            <button
                                                type="button"
                                                onClick={() => booking.setFormData(prev => ({ ...prev, date: '' }))}
                                                className="text-xs font-semibold text-black hover:underline"
                                            >
                                                Kosongkan tanggal
                                            </button>
                                        )}
                                    </div>
                                </div>
                                <div className="space-y-2">
                                    <label htmlFor="location" className="block text-xs text-black">{'Lokasi (Kota)'}</label>
                                    <input
                                        type="text"
                                        id="location"
                                        name="location"
                                        value={booking.formData.location}
                                        onChange={booking.handleFormChange}
                                        className="w-full px-4 py-3 rounded-xl border border-public-border bg-white text-black focus:outline-none focus:border-black transition-all"
                                        placeholder="Contoh: Jakarta"
                                    />
                                </div>
                                <div className="space-y-2">
                                    <label htmlFor="address" className="block text-xs text-black">Alamat Lengkap / Gedung</label>
                                    <textarea
                                        id="address"
                                        name="address"
                                        value={booking.formData.address || ''}
                                        onChange={booking.handleFormChange}
                                        className="w-full px-4 py-3 rounded-xl border border-public-border bg-white text-black focus:outline-none focus:border-black transition-all"
                                        placeholder="Contoh: Gedung Mulia, Jl. Gatot Subroto No. 1"
                                        rows={3}
                                    />
                                </div>
                            </div>

                            <div className="space-y-5 rounded-2xl border border-neutral-300 bg-white p-3 sm:p-4">
                                <h4 className="text-sm md:text-base font-semibold text-gradient border-b border-black pb-2">Detail Package & Pembayaran</h4>
                                <PublicBookingPackageSection
                                    formData={booking.formData}
                                    setFormData={booking.setFormData}
                                    filteredPackages={booking.filteredPackages}
                                    visiblePackageGroups={booking.visiblePackageGroups}
                                    filteredAddOns={booking.filteredAddOns}
                                    selectedPackage={selectedPackage}
                                    isPackagesLoading={booking.isPackagesLoading}
                                    isPackagePickerOpen={booking.isPackagePickerOpen}
                                    setIsPackagePickerOpen={booking.setIsPackagePickerOpen}
                                    isAdditionalPackagesOpen={booking.isAdditionalPackagesOpen}
                                    setIsAdditionalPackagesOpen={booking.setIsAdditionalPackagesOpen}
                                    packagePickerRef={booking.packagePickerRef}
                                    packagePickerTriggerRef={booking.packagePickerTriggerRef}
                                    onSelectPackage={booking.handlePackageSelection}
                                    onFormChange={booking.handleFormChange}
                                />
                                <PublicBookingPaymentSection
                                    formData={booking.formData}
                                    setFormData={booking.setFormData}
                                    promoFeedback={booking.promoFeedback}
                                    totalBeforeDiscount={booking.totalBeforeDiscount}
                                    discountAmount={booking.discountAmount}
                                    discountText={booking.discountText}
                                    totalProject={booking.totalProject}
                                    suggestedDp={suggestedDp}
                                    bankAccount={userProfile.bankAccount}
                                    paymentProof={booking.paymentProof}
                                    paymentProofPreviewUrl={booking.paymentProofPreviewUrl}
                                    onFormChange={booking.handleFormChange}
                                    onFileChange={booking.handleFileChange}
                                />
                            </div>
                        </div>

                        <div className="pt-6">
                            <button
                                type="submit"
                                disabled={booking.isSubmitting}
                                className="w-full px-6 py-4 rounded-xl bg-black text-white font-semibold text-base sm:text-lg hover:bg-neutral-800 active:bg-neutral-900 focus:outline-none focus:ring-2 focus:ring-neutral-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-lg hover:shadow-xl"
                            >
                                {booking.isSubmitting ? 'Mengirim...' : 'Kirim Formulir Pemesanan'}
                            </button>
                        </div>
                    </form>

                    <div className="mt-6 flex justify-center items-center gap-4">
                        <button
                            type="button"
                            onClick={() => booking.setIsTermsModalOpen(true)}
                            className="text-xs font-semibold text-public-accent hover:underline"
                        >
                            Lihat Syarat & Ketentuan Umum
                        </button>
                    </div>
                </div>
            </div>

            <Modal isOpen={booking.isTermsModalOpen} onClose={() => booking.setIsTermsModalOpen(false)} title="Syarat & Ketentuan Umum">
                <div className="max-h-[70vh] overflow-y-auto pr-4">
                    {userProfile.publicPageConfig?.packageTerms && userProfile.publicPageConfig.packageTerms.length > 0 ? (
                        <div className="space-y-4">
                            {userProfile.publicPageConfig.packageTerms.map((section, sIdx) => (
                                <div key={section.id || sIdx} className="border border-brand-border/80 bg-brand-bg/40 rounded-xl p-3.5 space-y-2">
                                    <h4 className="font-semibold text-brand-text-light text-sm flex items-center gap-2">
                                        <span className="w-5 h-5 rounded-md bg-brand-accent/20 text-brand-accent flex items-center justify-center text-xs font-bold">
                                            {sIdx + 1}
                                        </span>
                                        <span>{section.title}</span>
                                    </h4>
                                    <ul className="space-y-1.5 pl-7 text-xs sm:text-sm text-brand-text-secondary">
                                        {section.items.map((item, itemIdx) => (
                                            <li key={itemIdx} className="flex items-start gap-2">
                                                <span className="text-emerald-500 font-bold shrink-0">✓</span>
                                                <span className="leading-snug">{item}</span>
                                            </li>
                                        ))}
                                    </ul>
                                </div>
                            ))}
                        </div>
                    ) : formattedTerms ? (
                        <div>{formattedTerms}</div>
                    ) : (
                        <p className="text-brand-text-secondary text-center py-8">Syarat dan ketentuan belum diatur oleh vendor.</p>
                    )}
                </div>
            </Modal>
        </div>
    );
};

export default PublicBookingForm;
