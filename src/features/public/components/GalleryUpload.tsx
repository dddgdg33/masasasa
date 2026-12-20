import React from 'react';
import { Profile } from '../../../types';
import { CameraIcon, PlusIcon } from '../../../constants';
import GalleryCard from './gallery/GalleryCard';
import GalleryFormModals from './gallery/GalleryFormModals';
import GalleryBatchUploadModal from './gallery/GalleryBatchUploadModal';
import { useGalleryUploadManager } from '../hooks/useGalleryUploadManager';

interface GalleryUploadProps {
    userProfile: Profile;
    showNotification: (message: string) => void;
}

const GalleryUpload: React.FC<GalleryUploadProps> = ({ userProfile, showNotification }) => {
    const manager = useGalleryUploadManager(userProfile, showNotification);

    if (manager.isLoading) {
        return (
            <div className="flex items-center justify-center h-64">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-brand-accent"></div>
            </div>
        );
    }

    return (
        <div className="space-y-6 lg:space-y-8 animate-fade-in">
            {/* Header */}
            <div className="flex flex-col md:flex-row justify-between md:items-center gap-4 bg-brand-surface/60 backdrop-blur-xl p-5 md:p-6 rounded-2xl border border-brand-border/50 shadow-sm">
                <div>
                    <h2 className="text-2xl font-bold text-gradient">Pricelist Upload</h2>
                    <p className="text-sm text-brand-text-secondary mt-1">Kelola Pricelist hasil Acara Pernikahan pengantin berdasarkan daerah.</p>
                </div>
                <button
                    onClick={() => manager.setIsCreateModalOpen(true)}
                    className="button-primary whitespace-nowrap"
                >
                    <PlusIcon className="w-5 h-5 flex-shrink-0" />
                    Buat Pricelist Baru
                </button>
            </div>

            {/* Gallery Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {manager.galleries.map(gallery => (
                    <GalleryCard
                        key={gallery.id}
                        gallery={gallery}
                        allGalleries={manager.galleries}
                        uploadingCoverGalleryId={manager.uploadingCoverGalleryId}
                        onUploadCoverImage={manager.handleUploadCoverImage}
                        onEdit={manager.openEditModal}
                        onCopyPublicLink={manager.copyPublicLink}
                        onDelete={manager.handleDeleteGallery}
                    />
                ))}
            </div>

            {manager.galleries.length === 0 && (
                <div className="text-center py-16 bg-brand-surface/40 backdrop-blur-md rounded-3xl border border-brand-border/50 border-dashed">
                    <div className="text-brand-text-secondary/30 mb-5 relative inline-block">
                        <div className="absolute inset-0 bg-brand-accent/20 blur-xl rounded-full"></div>
                        <CameraIcon className="w-20 h-20 mx-auto relative z-10" />
                    </div>
                    <h3 className="text-xl font-bold text-brand-text-light mb-2">Belum Ada Pricelist</h3>
                    <p className="text-brand-text-secondary mb-6 max-w-sm mx-auto">Mulai unggah foto portofolio / event Anda dan kelola berdasarkan wilayah pemasaran dengan mudah.</p>
                    <button
                        onClick={() => manager.setIsCreateModalOpen(true)}
                        className="button-primary"
                    >
                        <PlusIcon className="w-5 h-5 flex-shrink-0" />
                        Buat Pricelist Baru
                    </button>
                </div>
            )}

            <GalleryFormModals
                isCreateModalOpen={manager.isCreateModalOpen}
                onCloseCreateModal={() => {
                    if (!manager.isSubmitting) {
                        manager.setCreateImageFiles([]);
                        manager.setIsCreateModalOpen(false);
                    }
                }}
                newGallery={manager.newGallery}
                setNewGallery={manager.setNewGallery}
                createImageFiles={manager.createImageFiles}
                onAddCreateImageFiles={manager.handleCreateDraftFiles}
                onRemoveCreateImageFile={index => manager.setCreateImageFiles(current => current.filter((_, fileIndex) => fileIndex !== index))}
                onNewBookingLinkSelect={manager.handleNewBookingLinkSelect}
                onCreateGallery={manager.handleCreateGallery}
                isEditModalOpen={manager.isEditModalOpen}
                onCloseEditModal={() => {
                    if (!manager.isSubmitting) {
                        manager.setEditImageFiles([]);
                        manager.setIsEditModalOpen(false);
                    }
                }}
                selectedGallery={manager.selectedGallery}
                editGallery={manager.editGallery}
                setEditGallery={manager.setEditGallery}
                editImageFiles={manager.editImageFiles}
                onAddEditImageFiles={manager.handleEditDraftFiles}
                onRemoveEditImageFile={index => manager.setEditImageFiles(current => current.filter((_, fileIndex) => fileIndex !== index))}
                onBookingLinkSelect={manager.handleBookingLinkSelect}
                onEditGallery={manager.handleEditGallery}
                isSubmitting={manager.isSubmitting}
                isUploadingDraftImages={manager.isUploadingDraftImages}
                draftImageUploadProgress={manager.draftImageUploadProgress}
                imageRatios={manager.imageRatios}
                isAllPhotosOpen={manager.isAllPhotosOpen}
                onToggleAllPhotos={() => manager.setIsAllPhotosOpen(open => !open)}
                onImageLoad={manager.handleImageLoad}
                onMoveGalleryImage={manager.handleMoveGalleryImage}
                onDeleteGalleryImage={manager.handleDeleteGalleryImage}
                pdfDisplayName={manager.pdfDisplayName}
                onPdfDisplayNameChange={manager.setPdfDisplayName}
                selectedPdfFile={manager.selectedPdfFile}
                onPdfFileSelect={manager.handlePdfFileSelect}
                onClearSelectedPdf={() => {
                    manager.setSelectedPdfFile(null);
                    manager.setPdfDisplayName(manager.selectedGallery?.pdf_name || 'Pricelist PDF');
                }}
                onUploadPdf={manager.handleUploadPdf}
            />

            <GalleryBatchUploadModal
                isOpen={manager.isUploadModalOpen}
                onClose={() => manager.setIsUploadModalOpen(false)}
                selectedGallery={manager.selectedGallery}
                isSubmitting={manager.isSubmitting}
                imageRatios={manager.imageRatios}
                isAllPhotosOpen={manager.isAllPhotosOpen}
                onToggleAllPhotos={() => manager.setIsAllPhotosOpen(prev => !prev)}
                onImageLoad={manager.handleImageLoad}
                onMoveGalleryImage={manager.handleMoveGalleryImage}
                onDeleteGalleryImage={manager.handleDeleteGalleryImage}
                selectedFiles={manager.selectedFiles}
                onResetSelectedFiles={() => manager.setSelectedFiles([])}
                onFileSelect={manager.handleFileSelect}
                onUploadImages={manager.handleUploadImages}
                pdfDisplayName={manager.pdfDisplayName}
                onPdfDisplayNameChange={manager.setPdfDisplayName}
                selectedPdfFile={manager.selectedPdfFile}
                onPdfFileSelect={manager.handlePdfFileSelect}
                onClearSelectedPdf={() => {
                    manager.setSelectedPdfFile(null);
                    manager.setPdfDisplayName(manager.selectedGallery?.pdf_name || 'Pricelist PDF');
                }}
                onUploadPdf={manager.handleUploadPdf}
                uploadProgress={manager.uploadProgress}
            />
        </div>
    );
};

export default GalleryUpload;
