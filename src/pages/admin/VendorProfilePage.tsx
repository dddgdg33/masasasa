import React from 'react';
import { EyeIcon, SaveIcon } from 'lucide-react';
import CreatePortfolioModal from './components/CreatePortfolioModal';
import EditPortfolioModal from './components/EditPortfolioModal';
import VendorHeroAndBannerSection from './components/VendorHeroAndBannerSection';
import VendorPartnersAndFaqSection from './components/VendorPartnersAndFaqSection';
import VendorPortfolioGridSection from './components/VendorPortfolioGridSection';
import VendorVideosSection from './components/VendorVideosSection';
import { useVendorProfileManager } from './hooks/useVendorProfileManager';

const VendorProfilePage: React.FC = () => {
  const {
    profile,
    setProfile,
    portfolios,
    setPortfolios,
    portfolioCategories,
    loading,
    saving,
    message,
    newVideo,
    setNewVideo,
    newPartner,
    setNewPartner,
    uploadingPartnerLogo,
    uploadingBannerImage,
    newFaq,
    setNewFaq,
    isCreateModalOpen,
    setIsCreateModalOpen,
    newPortfolio,
    setNewPortfolio,
    newPortfolioImages,
    isCreatingPortfolio,
    isUploadingNewPortfolioImages,
    newPortfolioUploadProgress,
    uploadingPortfolioId,
    editingPortfolio,
    setEditingPortfolio,
    uploadingHeroSlot,
    handleSave,
    handleBannerImageUpload,
    handleHeroSlotUpload,
    handleDeleteHeroSlot,
    handleAddVideo,
    handleDeleteVideo,
    handlePartnerLogoUpload,
    handleAddPartner,
    handleDeletePartner,
    handleAddFaq,
    handleDeleteFaq,
    handleSelectNewPortfolioImages,
    handleRemoveNewPortfolioImage,
    closeCreatePortfolioModal,
    handleCreatePortfolio,
    handleDeletePortfolio,
    handleUploadCover,
    handleUploadImages,
  } = useVendorProfileManager();

  const isUploading =
    uploadingBannerImage || uploadingPartnerLogo || uploadingHeroSlot !== null || uploadingPortfolioId !== null;

  if (loading) {
    return (
      <div className="p-8 flex items-center gap-3 text-brand-text-secondary">
        <div className="w-5 h-5 border-2 border-brand-accent border-t-transparent rounded-full animate-spin" />
        Memuat...
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto p-4 sm:p-6 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-brand-text-primary">Profil Vendor</h1>
          <p className="text-sm text-brand-text-secondary mt-1">
            Kelola tampilan halaman profil publik vendor, slider hero, video, rekanan/kerjasama, dan FAQ.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <a
            href="#/profile"
            target="_blank"
            className="flex items-center gap-2 px-4 py-2 border border-brand-border text-brand-text-primary rounded-xl font-semibold hover:bg-brand-input transition-colors text-sm"
          >
            <EyeIcon className="w-4 h-4" />
            Lihat Publik
          </a>
          <button
            onClick={handleSave}
            disabled={saving || isUploading}
            className="flex items-center gap-2 px-4 py-2 bg-brand-accent text-white rounded-xl font-semibold hover:bg-brand-accent/90 transition-colors disabled:opacity-50"
          >
            <SaveIcon className="w-5 h-5" />
            {isUploading ? 'Mengunggah gambar...' : saving ? 'Menyimpan...' : 'Simpan Perubahan'}
          </button>
        </div>
      </div>

      {message && (
        <div className={`p-4 rounded-xl text-sm font-medium ${message.includes('Gagal') ? 'bg-red-50 text-red-600' : 'bg-green-50 text-green-600'}`}>
          {message}
        </div>
      )}

      <VendorHeroAndBannerSection
        profile={profile}
        setProfile={setProfile}
        uploadingHeroSlot={uploadingHeroSlot}
        uploadingBannerImage={uploadingBannerImage}
        onHeroSlotUpload={handleHeroSlotUpload}
        onDeleteHeroSlot={handleDeleteHeroSlot}
        onBannerImageUpload={handleBannerImageUpload}
      />

      <VendorVideosSection
        videos={profile.videos || []}
        newVideo={newVideo}
        setNewVideo={setNewVideo}
        onAddVideo={handleAddVideo}
        onDeleteVideo={handleDeleteVideo}
      />

      <VendorPartnersAndFaqSection
        partners={profile.partners || []}
        faqs={profile.faqs || []}
        whatsappNumber={profile.whatsapp_number || ''}
        newPartner={newPartner}
        setNewPartner={setNewPartner}
        uploadingPartnerLogo={uploadingPartnerLogo}
        onPartnerLogoUpload={handlePartnerLogoUpload}
        onAddPartner={handleAddPartner}
        onDeletePartner={handleDeletePartner}
        newFaq={newFaq}
        setNewFaq={setNewFaq}
        onAddFaq={handleAddFaq}
        onDeleteFaq={handleDeleteFaq}
        onWhatsappChange={whatsapp_number => setProfile({ ...profile, whatsapp_number })}
      />

      <VendorPortfolioGridSection
        portfolios={portfolios}
        uploadingPortfolioId={uploadingPortfolioId}
        onOpenCreateModal={() => setIsCreateModalOpen(true)}
        onUploadCover={handleUploadCover}
        onUploadImages={handleUploadImages}
        onEditPortfolio={setEditingPortfolio}
        onDeletePortfolio={handleDeletePortfolio}
      />

      <CreatePortfolioModal
        isOpen={isCreateModalOpen}
        onClose={closeCreatePortfolioModal}
        newPortfolio={newPortfolio}
        setNewPortfolio={setNewPortfolio}
        portfolioCategories={portfolioCategories}
        newPortfolioImages={newPortfolioImages}
        onSelectImages={handleSelectNewPortfolioImages}
        onRemoveImage={handleRemoveNewPortfolioImage}
        isCreatingPortfolio={isCreatingPortfolio}
        isUploadingNewPortfolioImages={isUploadingNewPortfolioImages}
        newPortfolioUploadProgress={newPortfolioUploadProgress}
        onSubmit={handleCreatePortfolio}
      />

      {editingPortfolio && (
        <EditPortfolioModal
          portfolio={editingPortfolio}
          categoryOptions={portfolioCategories}
          onClose={() => setEditingPortfolio(null)}
          onUpdated={updated => {
            setPortfolios(prev => prev.map(p => (p.id === updated.id ? updated : p)));
            setEditingPortfolio(null);
          }}
        />
      )}
    </div>
  );
};

export default VendorProfilePage;
