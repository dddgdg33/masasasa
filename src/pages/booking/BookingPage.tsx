import React from 'react';
import { Client, Lead, NavigationAction, Package, Profile, Project, ViewType } from '../../types';
import type { Booking } from '../../types/bookings';
import { ModernStatCard } from '../../components/modernize/ModernStatCard';
import { formatCurrency } from '../../utils/formatters';
import Modal from '../../shared/ui/Modal';
import DonutChart from '../../shared/ui/DonutChart';
import {
    BarChart2Icon,
    CheckCircleIcon,
    ClockIcon,
    DollarSignIcon,
    PackageIcon,
    TrendingUpIcon,
    UsersIcon,
    WhatsappIcon,
    XIcon,
} from '../../constants';
import BookingAnalyticsTab from './components/BookingAnalyticsTab';
import BookingChart from './components/BookingChart';
import BookingListPanel from './components/BookingListPanel';
import WhatsappTemplateModal from './components/WhatsappTemplateModal';
import { useBookingManager } from './hooks/useBookingManager';

interface BookingProps {
    leads: Lead[];
    setLeads: React.Dispatch<React.SetStateAction<Lead[]>>;
    leadsLoaded: boolean;
    projectsLoaded: boolean;
    clients: Client[];
    projects: Project[];
    setProjects: React.Dispatch<React.SetStateAction<Project[]>>;
    bookings: Booking[];
    setBookings: React.Dispatch<React.SetStateAction<Booking[]>>;
    packages: Package[];
    userProfile: Profile;
    setProfile: React.Dispatch<React.SetStateAction<Profile>>;
    handleNavigation: (view: ViewType, action?: NavigationAction) => void;
    showNotification: (message: string) => void;
}

const Booking: React.FC<BookingProps> = ({
    leads,
    setLeads,
    leadsLoaded,
    projectsLoaded,
    clients,
    projects,
    setProjects,
    bookings,
    setBookings,
    userProfile,
    handleNavigation,
    showNotification,
}) => {
    const {
        dateFrom,
        setDateFrom,
        dateTo,
        setDateTo,
        searchQuery,
        setSearchQuery,
        activeTab,
        setActiveTab,
        showVisualSummary,
        setShowVisualSummary,
        viewingProofUrl,
        setViewingProofUrl,
        whatsappTemplateModal,
        setWhatsappTemplateModal,
        activeStatModal,
        setActiveStatModal,
        isInfoModalOpen,
        setIsInfoModalOpen,
        mobileDateOpen,
        setMobileDateOpen,
        activeBookingFilterCount,
        allBookings,
        newBookings,
        confirmedBookings,
        rejectedBookings,
        filteredNewBookings,
        filteredConfirmedBookings,
        filteredRejectedBookings,
        packageDonutData,
        mostPopularPackage,
        statModalData,
        handleDeleteBooking,
        handleEditBooking,
        handleStatusChange,
        handleRejectBooking,
    } = useBookingManager({
        leads,
        setLeads,
        leadsLoaded,
        projectsLoaded,
        clients,
        projects,
        setProjects,
        bookings,
        setBookings,
        handleNavigation,
        showNotification,
    });

    return (
        <div className="space-y-4 sm:space-y-6">
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-2 sm:gap-4 md:gap-6">
                <div onClick={() => setActiveStatModal('total')} className="cursor-pointer transition-transform duration-200 hover:scale-[1.02]">
                    <ModernStatCard icon={<UsersIcon className="w-5 h-5" />} title="Total Booking" value={allBookings.length.toString()} subtitle="Semua booking yang masuk" iconColorVariant="primary" compactOnMobile />
                </div>
                <div onClick={() => setActiveStatModal('value')} className="cursor-pointer transition-transform duration-200 hover:scale-[1.02]">
                    <ModernStatCard icon={<DollarSignIcon className="w-5 h-5" />} title="Total Nilai Booking" value={formatCurrency(allBookings.reduce((sum, b) => sum + b.project.totalCost, 0))} subtitle="Nilai keseluruhan booking" iconColorVariant="warning" compactOnMobile />
                </div>
                <div onClick={() => setActiveStatModal('popular')} className="cursor-pointer transition-transform duration-200 hover:scale-[1.02]">
                    <ModernStatCard icon={<PackageIcon className="w-5 h-5" />} title="Package Terpopuler" value={mostPopularPackage} subtitle="Package paling banyak dipilih" iconColorVariant="secondary" compactOnMobile />
                </div>
                <div onClick={() => setActiveStatModal('new')} className="cursor-pointer transition-transform duration-200 hover:scale-[1.02]">
                    <ModernStatCard icon={<WhatsappIcon className="w-5 h-5" />} title="Booking Baru" value={newBookings.length.toString()} subtitle="Menunggu konfirmasi" iconColorVariant="error" compactOnMobile />
                </div>
            </div>

            <div className="border-b border-brand-border non-printable">
                <div className="flex items-center justify-between overflow-x-auto pb-1 gap-2">
                    <nav className="-mb-px flex space-x-4 sm:space-x-8">
                        <button
                            onClick={() => setActiveTab('new')}
                            className={`shrink-0 inline-flex items-center gap-2 py-3 px-4 rounded-lg font-semibold text-sm transition-all duration-300 border-b-2 ${activeTab === 'new' ? 'border-blue-600 text-blue-800 bg-blue-100' : 'border-transparent text-blue-700 bg-blue-50 hover:bg-blue-100'}`}
                        >
                            <ClockIcon className="w-4 h-4 flex-shrink-0" />
                            <span>Booking Baru</span>
                            {newBookings.length > 0 && (
                                <span className="ml-1 px-2 py-0.5 rounded-full text-xs font-bold bg-amber-500/20 text-amber-400 border border-amber-500/30">
                                    {newBookings.length}
                                </span>
                            )}
                        </button>
                        <button
                            onClick={() => setActiveTab('confirmed')}
                            className={`shrink-0 inline-flex items-center gap-2 py-3 px-4 rounded-lg font-semibold text-sm transition-all duration-300 border-b-2 ${activeTab === 'confirmed' ? 'border-blue-600 text-blue-800 bg-blue-100' : 'border-transparent text-blue-700 bg-blue-50 hover:bg-blue-100'}`}
                        >
                            <CheckCircleIcon className="w-4 h-4 flex-shrink-0" />
                            <span>Riwayat Booking</span>
                            <span className="ml-1 px-2 py-0.5 rounded-full text-xs font-medium bg-brand-bg text-brand-text-secondary">
                                {confirmedBookings.length}
                            </span>
                        </button>
                        <button
                            onClick={() => setActiveTab('rejected')}
                            className={`shrink-0 inline-flex items-center gap-2 py-3 px-4 rounded-lg font-semibold text-sm transition-all duration-300 border-b-2 ${activeTab === 'rejected' ? 'border-red-600 text-red-800 bg-red-100' : 'border-transparent text-red-700 bg-red-50 hover:bg-red-100'}`}
                        >
                            <XIcon className="w-4 h-4 flex-shrink-0" />
                            <span>Tidak Disetujui</span>
                            <span className="ml-1 px-2 py-0.5 rounded-full text-xs font-medium bg-red-200/60 text-red-800">
                                {rejectedBookings.length}
                            </span>
                        </button>
                        <button
                            onClick={() => setActiveTab('analytics')}
                            className={`shrink-0 inline-flex items-center gap-2 py-3 px-4 rounded-lg font-semibold text-sm transition-all duration-300 border-b-2 ${activeTab === 'analytics' ? 'border-blue-600 text-blue-800 bg-blue-100' : 'border-transparent text-blue-700 bg-blue-50 hover:bg-blue-100'}`}
                        >
                            <BarChart2Icon className="w-4 h-4 flex-shrink-0" />
                            <span>Analitik & Distribusi</span>
                        </button>
                    </nav>

                    {(activeTab === 'new' || activeTab === 'confirmed') && (
                        <button
                            onClick={() => setShowVisualSummary(prev => !prev)}
                            className={`hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${showVisualSummary ? 'bg-brand-accent/10 border-brand-accent text-brand-accent' : 'bg-brand-surface border-brand-border text-brand-text-secondary hover:text-brand-text-light'}`}
                            title="Buka/Tutup visualisasi ringkas"
                        >
                            <TrendingUpIcon className="w-3.5 h-3.5" />
                            <span>{showVisualSummary ? 'Sembunyikan Grafik' : 'Lihat Ringkasan Grafik'}</span>
                        </button>
                    )}
                </div>
            </div>

            {(activeTab === 'new' || activeTab === 'confirmed') && showVisualSummary && (
                <div className="grid grid-cols-1 lg:grid-cols-5 gap-6 p-4 rounded-2xl bg-brand-bg/60 border border-brand-border animate-fade-in">
                    <div className="lg:col-span-3">
                        <BookingChart bookings={allBookings} />
                    </div>
                    <div className="lg:col-span-2 bg-brand-surface p-6 rounded-2xl shadow-lg border border-brand-border">
                        <h3 className="font-bold text-lg text-gradient mb-4">Distribusi Package</h3>
                        <DonutChart data={packageDonutData} />
                    </div>
                </div>
            )}

            {activeTab === 'new' && (
                <BookingListPanel
                    mode="new"
                    bookings={filteredNewBookings}
                    totalCount={newBookings.length}
                    clients={clients}
                    searchQuery={searchQuery}
                    setSearchQuery={setSearchQuery}
                    dateFrom={dateFrom}
                    setDateFrom={setDateFrom}
                    dateTo={dateTo}
                    setDateTo={setDateTo}
                    mobileDateOpen={mobileDateOpen}
                    setMobileDateOpen={setMobileDateOpen}
                    activeBookingFilterCount={activeBookingFilterCount}
                    onViewProof={setViewingProofUrl}
                    onEditBooking={handleEditBooking}
                    onDeleteBooking={handleDeleteBooking}
                    onConfirmBooking={handleStatusChange}
                    onRejectBooking={handleRejectBooking}
                    onOpenWhatsapp={setWhatsappTemplateModal}
                    handleNavigation={handleNavigation}
                />
            )}

            {activeTab === 'confirmed' && (
                <BookingListPanel
                    mode="confirmed"
                    bookings={filteredConfirmedBookings}
                    totalCount={confirmedBookings.length}
                    clients={clients}
                    searchQuery={searchQuery}
                    setSearchQuery={setSearchQuery}
                    dateFrom={dateFrom}
                    setDateFrom={setDateFrom}
                    dateTo={dateTo}
                    setDateTo={setDateTo}
                    mobileDateOpen={mobileDateOpen}
                    setMobileDateOpen={setMobileDateOpen}
                    activeBookingFilterCount={activeBookingFilterCount}
                    onViewProof={setViewingProofUrl}
                    onEditBooking={handleEditBooking}
                    onDeleteBooking={handleDeleteBooking}
                    onConfirmBooking={handleStatusChange}
                    onRejectBooking={handleRejectBooking}
                    onOpenWhatsapp={setWhatsappTemplateModal}
                    handleNavigation={handleNavigation}
                />
            )}

            {activeTab === 'rejected' && (
                <BookingListPanel
                    mode="rejected"
                    bookings={filteredRejectedBookings}
                    totalCount={rejectedBookings.length}
                    clients={clients}
                    searchQuery={searchQuery}
                    setSearchQuery={setSearchQuery}
                    dateFrom={dateFrom}
                    setDateFrom={setDateFrom}
                    dateTo={dateTo}
                    setDateTo={setDateTo}
                    mobileDateOpen={mobileDateOpen}
                    setMobileDateOpen={setMobileDateOpen}
                    activeBookingFilterCount={activeBookingFilterCount}
                    onViewProof={setViewingProofUrl}
                    onEditBooking={handleEditBooking}
                    onDeleteBooking={handleDeleteBooking}
                    onConfirmBooking={handleStatusChange}
                    onRejectBooking={handleRejectBooking}
                    onOpenWhatsapp={setWhatsappTemplateModal}
                    handleNavigation={handleNavigation}
                />
            )}

            {activeTab === 'analytics' && (
                <BookingAnalyticsTab allBookings={allBookings} packageDonutData={packageDonutData} />
            )}

            <Modal isOpen={isInfoModalOpen} onClose={() => setIsInfoModalOpen(false)} title="Panduan Halaman Booking">
                <div className="space-y-4 text-sm text-brand-text-primary">
                    <p>Halaman ini adalah pusat kendali untuk semua booking yang masuk dari formulir publik.</p>
                    <ul className="list-disc list-inside space-y-2">
                        <li><strong>Statistik:</strong> Kartu di atas memberikan ringkasan cepat. Klik kartu untuk melihat detailnya.</li>
                        <li><strong>Grafik:</strong> Visualisasikan tren booking per bulan dan popularitas Package.</li>
                        <li><strong>Booking Baru:</strong> Daftar booking yang menunggu tindakan Anda. Verifikasi bukti bayar, lalu pilih "Konfirmasi" untuk mengaktifkan booking atau "Tidak Disetujui" untuk menolaknya.</li>
                        <li><strong>Riwayat Booking:</strong> Berisi semua booking yang sudah Anda konfirmasi. Dari sini, Anda bisa memulai komunikasi dengan pengantin atau melihat detail Acara Pernikahan lebih lanjut.</li>
                        <li><strong>Tidak Disetujui:</strong> Booking yang Anda tolak tersimpan di sini. Datanya masih bisa diedit atau dihapus.</li>
                        <li><strong>Aksi Cepat:</strong> Gunakan tombol "Konfirmasi", "Tidak Disetujui", "Chat & WA", dan "Lihat Detail" untuk alur kerja yang lebih cepat.</li>
                    </ul>
                </div>
            </Modal>

            <Modal isOpen={!!activeStatModal} onClose={() => setActiveStatModal(null)} title={statModalData.title} size="2xl">
                <div className="max-h-[60vh] overflow-y-auto pr-2">
                    <div className="space-y-3">
                        {statModalData.bookings.length > 0 ? statModalData.bookings.map(booking => (
                            <div key={booking.project.id} className="p-3 bg-brand-bg rounded-lg flex justify-between items-center">
                                <div>
                                    <p className="font-semibold text-brand-text-light">{booking.project.projectName}</p>
                                    <p className="text-sm text-brand-text-secondary">{booking.project.clientName}</p>
                                </div>
                                <span className="font-semibold text-brand-text-primary">{formatCurrency(booking.project.totalCost)}</span>
                            </div>
                        )) : <p className="text-center text-brand-text-secondary py-8">Tidak ada booking dalam kategori ini.</p>}
                    </div>
                </div>
            </Modal>

            {whatsappTemplateModal && (
                <WhatsappTemplateModal
                    project={whatsappTemplateModal.project}
                    client={whatsappTemplateModal.client}
                    onClose={() => setWhatsappTemplateModal(null)}
                    showNotification={showNotification}
                    userProfile={userProfile}
                />
            )}

            <Modal isOpen={!!viewingProofUrl} onClose={() => setViewingProofUrl(null)} title="Bukti Pembayaran">
                {viewingProofUrl && (
                    <img src={viewingProofUrl} alt="Bukti Pembayaran Penuh" className="w-full h-auto rounded-lg" loading="lazy" decoding="async" />
                )}
            </Modal>
        </div>
    );
};

export default Booking;