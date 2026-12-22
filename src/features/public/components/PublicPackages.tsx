import React, { useState } from 'react';
import { Card, Client, Lead, Notification, Profile, Project, PromoCode, Transaction } from '../../../types';
import type { Booking } from '../../../types/bookings';
import Modal from '../../../shared/ui/Modal';
import { PublicPackagesStyles } from './packages/PublicPackagesStyles';
import {
    PublicPackageTermsContent,
    PublicPackagesInfoSection,
    PublicWorkflowContent,
} from './packages/PublicPackagesInfoSection';
import { PublicPackageCatalogGrid } from './packages/PublicPackageCatalogGrid';
import PublicPackagesHeroGallery from './packages/PublicPackagesHeroGallery';
import { PublicVendorContactFooter } from './packages/PublicVendorContactFooter';
import { PublicPackageBookingModal } from './packages/PublicPackageBookingModal';
import { usePublicPackagesBooking } from '../hooks/usePublicPackagesBooking';

interface PublicPackagesProps {
    userProfile: Profile;
    showNotification: (message: string) => void;
    setClients: React.Dispatch<React.SetStateAction<Client[]>>;
    setProjects: React.Dispatch<React.SetStateAction<Project[]>>;
    setBookings: React.Dispatch<React.SetStateAction<Booking[]>>;
    setTransactions: React.Dispatch<React.SetStateAction<Transaction[]>>;
    setCards: React.Dispatch<React.SetStateAction<Card[]>>;
    setLeads: React.Dispatch<React.SetStateAction<Lead[]>>;
    addNotification: (notification: Omit<Notification, 'id' | 'timestamp' | 'isRead'>) => void;
    cards: Card[];
    promoCodes: PromoCode[];
    setPromoCodes: React.Dispatch<React.SetStateAction<PromoCode[]>>;
    leads?: Lead[];
}

const PublicPackages: React.FC<PublicPackagesProps> = ({
    userProfile,
    setClients,
    setProjects,
    setBookings,
    setTransactions,
    setCards,
    setLeads,
    addNotification,
    cards = [],
    promoCodes = [],
    setPromoCodes,
    leads = [],
}) => {
    const [isTermsModalOpen, setIsTermsModalOpen] = useState(false);
    const [isWorkflowModalOpen, setIsWorkflowModalOpen] = useState(false);
    const [isTermsOpen, setIsTermsOpen] = useState(false);

    const booking = usePublicPackagesBooking({
        userProfile,
        setClients,
        setProjects,
        setBookings,
        setTransactions,
        setCards,
        setLeads,
        addNotification,
        cards,
        promoCodes,
        setPromoCodes,
        leads,
    });

    const { publicPageConfig } = userProfile;
    const template = publicPageConfig?.template ?? 'modern';

    if (booking.isLoading) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-brand-accent mx-auto mb-4" />
                    <p className="text-brand-text-secondary">Memuat data Package...</p>
                </div>
            </div>
        );
    }

    if (booking.error) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <div className="text-center p-6 max-w-md mx-auto bg-brand-surface rounded-lg shadow-md">
                    <div className="text-red-500 mb-4">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-12 w-12 mx-auto" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                        </svg>
                    </div>
                    <h3 className="text-lg font-semibold text-brand-text-light mb-2">Terjadi Kesalahan</h3>
                    <p className="text-brand-text-secondary mb-4">{booking.error}</p>
                    <button
                        onClick={booking.retryLoadData}
                        className="px-4 py-2 bg-brand-accent text-white rounded-lg hover:bg-brand-accent-hover transition-colors cursor-pointer"
                    >
                        Coba Lagi
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className={`template-wrapper template-${template} min-h-screen`}>
            <PublicPackagesStyles />
            <PublicPackagesHeroGallery images={publicPageConfig?.heroGalleryImages ?? []} />
            <div className="w-full max-w-7xl mx-auto py-12 px-4 sm:px-6 lg:px-8">
                <header className="text-center mb-10 widget-animate">
                    {publicPageConfig?.introduction && (
                        <p className="text-base md:text-lg text-brand-text-secondary max-w-3xl mx-auto leading-relaxed">
                            {publicPageConfig.introduction}
                        </p>
                    )}
                </header>

                {publicPageConfig?.galleryImages && publicPageConfig.galleryImages.length > 0 && (
                    <section className="mb-10 md:mb-12 widget-animate" style={{ animationDelay: '100ms' }}>
                        <div className="mb-5 text-center">
                            <h3 className="text-2xl font-semibold text-brand-text-light">Pricelist</h3>
                            <p className="mt-1 text-sm text-brand-text-secondary">
                                Daftar harga {userProfile?.companyName || 'Masa Poto'}
                            </p>
                        </div>
                        <div className="space-y-3 sm:space-y-4">
                            {publicPageConfig.galleryImages.map((imgSrc, index) => (
                                <div
                                    key={`${imgSrc}-${index}`}
                                    className="overflow-hidden rounded-2xl border border-brand-border/50 bg-brand-bg/40"
                                >
                                    <img
                                        src={imgSrc}
                                        alt={`Pricelist ${userProfile?.companyName || 'Masa Poto'} bagian ${index + 1}`}
                                        loading="lazy"
                                        className="block h-auto w-full object-cover"
                                        decoding="async"
                                    />
                                </div>
                            ))}
                        </div>
                    </section>
                )}

                <PublicPackagesInfoSection
                    activePackageTerms={booking.activePackageTerms}
                    rawTermsAndConditions={userProfile.termsAndConditions}
                    isTermsOpen={isTermsOpen}
                    onToggleTerms={() => setIsTermsOpen(!isTermsOpen)}
                />

                <PublicPackageCatalogGrid
                    packagesByCategory={booking.packagesByCategory}
                    visibleAddOns={booking.visibleAddOns}
                    selectedRegion={booking.selectedRegion}
                    mostPopularPackageId={booking.mostPopularPackageId}
                    onShowAllRegions={() => booking.setSelectedRegion(null)}
                    onOpenTermsModal={() => setIsTermsModalOpen(true)}
                    onOpenWorkflowModal={() => setIsWorkflowModalOpen(true)}
                    onOpenBookingModal={booking.handleOpenBookingModal}
                />

                <PublicVendorContactFooter
                    userProfile={userProfile}
                    selectedRegion={booking.selectedRegion}
                />
            </div>

            <PublicPackageBookingModal
                isOpen={booking.bookingModal.isOpen}
                selectedPackage={booking.bookingModal.pkg}
                isSubmitted={booking.isSubmitted}
                isSubmitting={booking.isSubmitting}
                whatsappUrl={booking.whatsappUrl}
                formData={booking.formData}
                setFormData={booking.setFormData}
                optionalPackages={booking.optionalPackages}
                setOptionalPackages={booking.setOptionalPackages}
                visiblePackages={booking.visiblePackages}
                visibleAddOns={booking.visibleAddOns}
                selectedRegion={booking.selectedRegion}
                promoFeedback={booking.promoFeedback}
                discountAmount={booking.discountAmount}
                discountText={booking.discountText}
                totalProject={booking.totalProject}
                suggestedDp={booking.suggestedDp}
                userProfile={userProfile}
                paymentProof={booking.paymentProof}
                paymentProofPreviewUrl={booking.paymentProofPreviewUrl}
                onClose={booking.handleCloseBookingModal}
                onFormChange={booking.handleFormChange}
                onFileChange={booking.handleFileChange}
                onPaymentProofDrop={booking.handlePaymentProofDrop}
                onSubmit={booking.handleSubmit}
            />

            <Modal isOpen={isTermsModalOpen} onClose={() => setIsTermsModalOpen(false)} title="Syarat & Ketentuan Paket">
                <div className="space-y-3">
                    <PublicPackageTermsContent
                        activePackageTerms={booking.activePackageTerms}
                        rawTermsAndConditions={userProfile.termsAndConditions}
                    />
                </div>
            </Modal>

            <Modal isOpen={isWorkflowModalOpen} onClose={() => setIsWorkflowModalOpen(false)} title="Workflow & Timeline Layanan">
                <div className="space-y-3">
                    <PublicWorkflowContent activeWorkflows={booking.activeWorkflows} />
                </div>
            </Modal>
        </div>
    );
};

export default PublicPackages;
