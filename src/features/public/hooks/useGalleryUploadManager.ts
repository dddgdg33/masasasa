import React, { useCallback, useEffect, useState } from 'react';
import { Gallery, Profile } from '../../../types';
import {
    MAX_PUBLIC_PDF_BYTES,
    createGallery,
    deleteGallery,
    deleteGalleryImage,
    listGalleries,
    reorderGalleryImages,
    updateGallery,
    uploadCoverImage,
    uploadGalleryImages,
    uploadGalleryPdf,
} from '../../../services/galleries';
import { getGalleryPublicRouteId } from '../../../utils/publicRouting';
import { useSupabaseRealtimeRefresh } from '../../../hooks/useSupabaseRealtimeRefresh';

export const BOOKING_LINKS_BY_REGION = [
    { value: '', label: 'Gunakan Default (berdasarkan wilayah)' },
    { value: 'vendor', label: 'Vendor' },
    { value: 'jabodetabek', label: 'Jabodetabek' },
    { value: 'banten', label: 'Banten' },
] as const;

export interface GalleryFormDraft {
    title: string;
    region: string;
    description: string;
    is_public: boolean;
    booking_link: string;
}

const emptyGalleryDraft: GalleryFormDraft = {
    title: '',
    region: '',
    description: '',
    is_public: true,
    booking_link: '',
};

function buildBookingUrlForRegion(regionValue: string): string {
    if (!regionValue) return '';
    const path = window.location.pathname.replace(/index\.html$/, '');
    return `${window.location.origin}${path}#/public-booking?region=${regionValue}`;
}

export function getSelectedRegionValue(bookingLink: string): string {
    if (!bookingLink) return '';
    const path = window.location.pathname.replace(/index\.html$/, '');
    const baseUrl = `${window.location.origin}${path}#/public-booking?region=`;
    return bookingLink.startsWith(baseUrl) ? bookingLink.replace(baseUrl, '') : '';
}

export function useGalleryUploadManager(
    userProfile: Profile,
    showNotification: (message: string) => void,
) {
    const [galleries, setGalleries] = useState<Gallery[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
    const [isEditModalOpen, setIsEditModalOpen] = useState(false);
    const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);
    const [selectedGallery, setSelectedGallery] = useState<Gallery | null>(null);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [createImageFiles, setCreateImageFiles] = useState<File[]>([]);
    const [editImageFiles, setEditImageFiles] = useState<File[]>([]);
    const [isUploadingDraftImages, setIsUploadingDraftImages] = useState(false);
    const [draftImageUploadProgress, setDraftImageUploadProgress] = useState(0);

    const [newGallery, setNewGallery] = useState<GalleryFormDraft>(emptyGalleryDraft);
    const [editGallery, setEditGallery] = useState<GalleryFormDraft>(emptyGalleryDraft);

    const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
    const [selectedPdfFile, setSelectedPdfFile] = useState<File | null>(null);
    const [pdfDisplayName, setPdfDisplayName] = useState('');
    const [uploadProgress, setUploadProgress] = useState(0);
    const [imageRatios, setImageRatios] = useState<Record<string, number>>({});
    const [isAllPhotosOpen, setIsAllPhotosOpen] = useState(false);
    const [uploadingCoverGalleryId, setUploadingCoverGalleryId] = useState<string | null>(null);

    const loadGalleries = useCallback(async (silent = false) => {
        try {
            if (!silent) setIsLoading(true);
            const data = await listGalleries();
            setGalleries(data);
        } catch (error) {
            console.error('Error loading galleries:', error);
            if (!silent) showNotification('Gagal memuat Pricelist');
        } finally {
            if (!silent) setIsLoading(false);
        }
    }, [showNotification]);

    useEffect(() => {
        void loadGalleries();
    }, [loadGalleries]);

    useSupabaseRealtimeRefresh('dashboard-galleries', ['galleries'], () => loadGalleries(true), { refreshOnFocus: false });

    const validateDraftImageFiles = (files: File[]) => files.filter(file => {
        if (file.size > 10 * 1024 * 1024) {
            showNotification(`File ${file.name} terlalu besar (max 10MB)`);
            return false;
        }
        if (!file.type.startsWith('image/')) {
            showNotification(`File ${file.name} bukan gambar`);
            return false;
        }
        return true;
    });

    const handleCreateDraftFiles = (files: File[]) => {
        setCreateImageFiles(current => [...current, ...validateDraftImageFiles(files)]);
    };

    const handleEditDraftFiles = (files: File[]) => {
        setEditImageFiles(current => [...current, ...validateDraftImageFiles(files)]);
    };

    const handleCreateGallery = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!newGallery.title.trim() || !newGallery.region.trim()) {
            showNotification('Judul dan daerah harus diisi');
            return;
        }

        const filesToUpload = createImageFiles;
        let createdGallery: Gallery | null = null;
        let uploadedCount = 0;
        try {
            setIsSubmitting(true);
            createdGallery = await createGallery({
                user_id: userProfile.adminUserId,
                title: newGallery.title.trim(),
                region: newGallery.region.trim(),
                description: newGallery.description.trim(),
                is_public: newGallery.is_public,
                booking_link: newGallery.booking_link?.trim() || undefined,
                images: [],
            });

            if (filesToUpload.length > 0) {
                setIsUploadingDraftImages(true);
                setDraftImageUploadProgress(0);
                const uploadedImages = await uploadGalleryImages(
                    createdGallery.id,
                    filesToUpload,
                    setDraftImageUploadProgress,
                );
                uploadedCount = uploadedImages.length;
                setDraftImageUploadProgress(100);
                createdGallery = { ...createdGallery, images: [...createdGallery.images, ...uploadedImages] };
            }

            setGalleries(prev => [createdGallery!, ...prev]);
            setIsCreateModalOpen(false);
            setNewGallery(emptyGalleryDraft);
            setCreateImageFiles([]);
            showNotification(filesToUpload.length > 0
                ? uploadedCount === filesToUpload.length
                    ? `Pricelist berhasil dibuat dengan ${uploadedCount} foto`
                    : `Pricelist dibuat, ${uploadedCount} dari ${filesToUpload.length} foto berhasil diunggah`
                : 'Pricelist berhasil dibuat');
        } catch (error) {
            console.error('Error creating gallery:', error);
            if (createdGallery) {
                setGalleries(prev => [createdGallery!, ...prev]);
                setIsCreateModalOpen(false);
                setNewGallery(emptyGalleryDraft);
                setCreateImageFiles([]);
                showNotification('Pricelist dibuat, tetapi foto gagal diunggah. Anda dapat menambahkannya nanti.');
            } else {
                showNotification('Gagal membuat Pricelist');
            }
        } finally {
            setIsSubmitting(false);
            setIsUploadingDraftImages(false);
            setDraftImageUploadProgress(0);
        }
    };

    const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
        const input = e.currentTarget;
        const files = Array.from(input.files || []);
        input.value = '';
        if (files.length === 0) return;
        setSelectedFiles(validateDraftImageFiles(files));
    };

    const handleUploadImages = async () => {
        if (!selectedGallery || selectedFiles.length === 0) return;

        try {
            setIsSubmitting(true);
            setUploadProgress(0);

            const uploadedImages = await uploadGalleryImages(
                selectedGallery.id,
                selectedFiles,
                (progress) => setUploadProgress(progress),
            );

            const updatedImages = [...selectedGallery.images, ...uploadedImages];
            setGalleries(prev => prev.map(g =>
                g.id === selectedGallery.id ? { ...g, images: updatedImages } : g,
            ));

            setSelectedGallery(prev => prev && prev.id === selectedGallery.id
                ? { ...prev, images: updatedImages }
                : prev);
            setSelectedFiles([]);
            setUploadProgress(0);
            showNotification(`${uploadedImages.length} gambar berhasil diupload`);
        } catch (error) {
            console.error('Error uploading images:', error);
            showNotification('Gagal mengupload gambar');
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleImageLoad = (imageId: string, event: React.SyntheticEvent<HTMLImageElement>) => {
        const img = event.currentTarget;
        if (!img.naturalWidth || !img.naturalHeight) return;
        const ratio = img.naturalWidth / img.naturalHeight;
        setImageRatios(prev => ({ ...prev, [imageId]: ratio }));
    };

    const handleDeleteGalleryImage = async (galleryId: string, imageId: string) => {
        if (!confirm('Yakin ingin menghapus gambar ini?')) return;

        try {
            setIsSubmitting(true);
            await deleteGalleryImage(galleryId, imageId);

            setGalleries(prev => prev.map(g =>
                g.id === galleryId ? { ...g, images: g.images.filter(img => img.id !== imageId) } : g,
            ));

            setSelectedGallery(prev =>
                prev && prev.id === galleryId
                    ? { ...prev, images: prev.images.filter(img => img.id !== imageId) }
                    : prev,
            );

            showNotification('Gambar berhasil dihapus');
        } catch (error) {
            console.error('Error deleting gallery image:', error);
            showNotification('Gagal menghapus gambar');
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleMoveGalleryImage = async (galleryId: string, imageId: string, direction: 'up' | 'down') => {
        if (!selectedGallery) return;

        const currentIndex = selectedGallery.images.findIndex(img => img.id === imageId);
        if (currentIndex < 0) return;

        const targetIndex = direction === 'up' ? currentIndex - 1 : currentIndex + 1;
        if (targetIndex < 0 || targetIndex >= selectedGallery.images.length) return;

        try {
            setIsSubmitting(true);
            await reorderGalleryImages(galleryId, currentIndex, targetIndex);

            const nextImages = [...selectedGallery.images];
            const [moved] = nextImages.splice(currentIndex, 1);
            nextImages.splice(targetIndex, 0, moved);

            setGalleries(prev => prev.map(g =>
                g.id === galleryId ? { ...g, images: nextImages } : g,
            ));

            setSelectedGallery(prev =>
                prev && prev.id === galleryId ? { ...prev, images: nextImages } : prev,
            );

            showNotification('Urutan foto berhasil diubah');
        } catch (error) {
            console.error('Error reordering gallery image:', error);
            showNotification('Gagal mengubah urutan foto');
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleUploadCoverImage = async (e: React.ChangeEvent<HTMLInputElement>, galleryId: string) => {
        const input = e.currentTarget;
        const file = input.files?.[0];
        input.value = '';
        if (!file || uploadingCoverGalleryId !== null) return;

        try {
            setUploadingCoverGalleryId(galleryId);
            const coverUrl = await uploadCoverImage(galleryId, file);
            setGalleries(prev => prev.map(g =>
                g.id === galleryId ? { ...g, cover_image_url: coverUrl } : g,
            ));
            showNotification('Cover image berhasil diupload');
        } catch (error) {
            console.error('Error uploading cover image:', error);
            showNotification('Gagal mengupload cover image');
        } finally {
            setUploadingCoverGalleryId(null);
        }
    };

    const handlePdfFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
        const input = e.currentTarget;
        const file = input.files?.[0];
        input.value = '';
        if (!file) return;

        if (!file.name.toLowerCase().endsWith('.pdf') && file.type !== 'application/pdf') {
            showNotification('File PDF saja yang dapat diupload');
            return;
        }

        if (file.size > MAX_PUBLIC_PDF_BYTES) {
            showNotification('Ukuran PDF maksimal 5 MB. Kompres file lalu pilih kembali.');
            return;
        }

        setSelectedPdfFile(file);
        const defaultName = file.name.replace(/\.pdf$/i, '').trim() || 'Pricelist PDF';
        setPdfDisplayName(prev => prev && prev.trim() ? prev : defaultName);
    };

    const handleUploadPdf = async () => {
        if (!selectedGallery || !selectedPdfFile || isSubmitting) return;

        const finalPdfName = (pdfDisplayName || selectedGallery.title || 'Pricelist PDF').trim() || 'Pricelist PDF';

        try {
            setIsSubmitting(true);
            const result = await uploadGalleryPdf(selectedGallery.id, selectedPdfFile, finalPdfName);

            const updatedGallery = { ...selectedGallery, pdf_url: result.pdf_url, pdf_name: result.pdf_name };
            setGalleries(prev => prev.map(g =>
                g.id === selectedGallery.id ? updatedGallery : g,
            ));

            setSelectedGallery(prev => prev && prev.id === selectedGallery.id ? updatedGallery : prev);
            setPdfDisplayName(result.pdf_name);
            setSelectedPdfFile(null);
            showNotification('PDF Pricelist berhasil diupload');
        } catch (error) {
            console.error('Error uploading gallery PDF:', error);
            showNotification(error instanceof Error ? error.message : 'Gagal mengupload PDF Pricelist');
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleDeleteGallery = async (galleryId: string) => {
        if (!confirm('Yakin ingin menghapus Pricelist ini? Semua gambar akan ikut terhapus.')) return;

        try {
            await deleteGallery(galleryId);
            setGalleries(prev => prev.filter(g => g.id !== galleryId));
            showNotification('Pricelist berhasil dihapus');
        } catch (error) {
            console.error('Error deleting gallery:', error);
            showNotification('Gagal menghapus Pricelist');
        }
    };

    const copyPublicLink = async (gallery: Gallery) => {
        const routeId = getGalleryPublicRouteId(gallery, galleries);
        const link = `${window.location.origin}/#/gallery/${routeId}`;

        try {
            await navigator.clipboard.writeText(link);
            showNotification('Link publik berhasil disalin');
        } catch (error) {
            console.error('Error copying gallery link:', error);
            showNotification('Link publik gagal disalin. Buka halaman publik untuk menyalin URL.');
        }
    };

    const openEditModal = (gallery: Gallery) => {
        setSelectedGallery(gallery);
        setEditImageFiles([]);
        setSelectedFiles([]);
        setSelectedPdfFile(null);
        setPdfDisplayName(gallery.pdf_name || 'Pricelist PDF');
        setUploadProgress(0);
        setIsAllPhotosOpen(false);
        setEditGallery({
            title: gallery.title,
            region: gallery.region,
            description: gallery.description || '',
            is_public: gallery.is_public,
            booking_link: gallery.booking_link || '',
        });
        setIsEditModalOpen(true);
    };

    const handleBookingLinkSelect = (regionValue: string) => {
        setEditGallery(prev => ({ ...prev, booking_link: buildBookingUrlForRegion(regionValue) }));
    };

    const handleNewBookingLinkSelect = (regionValue: string) => {
        setNewGallery(prev => ({ ...prev, booking_link: buildBookingUrlForRegion(regionValue) }));
    };

    const handleEditGallery = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!selectedGallery || !editGallery.title.trim() || !editGallery.region.trim()) {
            showNotification('Judul dan daerah harus diisi');
            return;
        }

        const filesToUpload = editImageFiles;
        let updatedGallery: Gallery | null = null;
        let uploadedCount = 0;
        try {
            setIsSubmitting(true);
            const updated = await updateGallery(selectedGallery.id, {
                title: editGallery.title.trim(),
                region: editGallery.region.trim(),
                description: editGallery.description.trim(),
                is_public: editGallery.is_public,
                booking_link: editGallery.booking_link?.trim() || undefined,
            });

            updatedGallery = { ...selectedGallery, ...updated, images: selectedGallery.images };
            if (filesToUpload.length > 0) {
                setIsUploadingDraftImages(true);
                setDraftImageUploadProgress(0);
                const uploadedImages = await uploadGalleryImages(
                    selectedGallery.id,
                    filesToUpload,
                    setDraftImageUploadProgress,
                );
                uploadedCount = uploadedImages.length;
                setDraftImageUploadProgress(100);
                updatedGallery = { ...updatedGallery, images: [...updatedGallery.images, ...uploadedImages] };
            }

            setGalleries(prev => prev.map(g =>
                g.id === selectedGallery.id ? updatedGallery! : g,
            ));
            setIsEditModalOpen(false);
            setEditImageFiles([]);
            showNotification(filesToUpload.length > 0
                ? uploadedCount === filesToUpload.length
                    ? `Pricelist berhasil diupdate dengan ${uploadedCount} foto`
                    : `Pricelist diupdate, ${uploadedCount} dari ${filesToUpload.length} foto berhasil diunggah`
                : 'Pricelist berhasil diupdate');
        } catch (error) {
            console.error('Error updating gallery:', error);
            if (updatedGallery) {
                setGalleries(prev => prev.map(g => g.id === updatedGallery!.id ? updatedGallery! : g));
                setIsEditModalOpen(false);
                setEditImageFiles([]);
                showNotification('Pricelist tersimpan, tetapi foto gagal diunggah. Anda dapat menambahkannya nanti.');
            } else {
                showNotification('Gagal mengupdate Pricelist');
            }
        } finally {
            setIsSubmitting(false);
            setIsUploadingDraftImages(false);
            setDraftImageUploadProgress(0);
        }
    };

    return {
        galleries,
        isLoading,
        isCreateModalOpen,
        setIsCreateModalOpen,
        isEditModalOpen,
        setIsEditModalOpen,
        isUploadModalOpen,
        setIsUploadModalOpen,
        selectedGallery,
        isSubmitting,
        createImageFiles,
        setCreateImageFiles,
        editImageFiles,
        setEditImageFiles,
        isUploadingDraftImages,
        draftImageUploadProgress,
        newGallery,
        setNewGallery,
        editGallery,
        setEditGallery,
        selectedFiles,
        setSelectedFiles,
        selectedPdfFile,
        setSelectedPdfFile,
        pdfDisplayName,
        setPdfDisplayName,
        uploadProgress,
        imageRatios,
        isAllPhotosOpen,
        setIsAllPhotosOpen,
        uploadingCoverGalleryId,
        handleCreateDraftFiles,
        handleEditDraftFiles,
        handleCreateGallery,
        handleFileSelect,
        handleUploadImages,
        handleImageLoad,
        handleDeleteGalleryImage,
        handleMoveGalleryImage,
        handleUploadCoverImage,
        handlePdfFileSelect,
        handleUploadPdf,
        handleDeleteGallery,
        copyPublicLink,
        openEditModal,
        handleBookingLinkSelect,
        handleNewBookingLinkSelect,
        handleEditGallery,
    };
}
