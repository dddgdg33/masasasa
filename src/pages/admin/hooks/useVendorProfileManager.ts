import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useSupabaseRealtimeRefresh } from '../../../hooks/useSupabaseRealtimeRefresh';
import {
  VendorPortfolio,
  VendorProfile,
  VendorProfileFaq,
  VendorProfilePartner,
  VendorProfileVideo,
} from '../../../types';
import {
  createOrUpdateVendorProfile,
  deleteVendorImage,
  getVendorProfile,
  updateVendorHeroImages,
  uploadVendorImage,
} from '../../../services/vendorProfile';
import {
  createVendorPortfolio,
  deleteVendorPortfolio,
  listVendorPortfolios,
  uploadPortfolioCover,
  uploadPortfolioImages,
} from '../../../services/vendorPortfolios';
import { DEFAULT_PORTFOLIO_CATEGORIES } from '../components/PortfolioCategoryField';
import { NewPortfolioDraft, StagedPortfolioImage } from '../components/CreatePortfolioModal';
import { appAlert, confirmDialog } from '../../../shared/ui/ConfirmDialog';

const getErrorMessage = (error: unknown, fallback: string): string =>
  error instanceof Error && error.message ? error.message : fallback;

const INITIAL_NEW_PORTFOLIO: NewPortfolioDraft = {
  title: '',
  category: '',
  customCategory: '',
  isCustomCategory: false,
  youtube_url: '',
};

export const useVendorProfileManager = () => {
  const [profile, setProfile] = useState<Partial<VendorProfile>>({
    hero_title: '',
    hero_subtitle: '',
    whatsapp_number: '',
    hero_images: [],
    videos: [],
    partners: [],
    faqs: [],
  });
  const [portfolios, setPortfolios] = useState<VendorPortfolio[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');

  const [newVideo, setNewVideo] = useState({ title: '', url: '' });
  const [newPartner, setNewPartner] = useState({ name: '', logo_url: '' });
  const [uploadingPartnerLogo, setUploadingPartnerLogo] = useState(false);
  const [uploadingBannerImage, setUploadingBannerImage] = useState(false);
  const [newFaq, setNewFaq] = useState({ question: '', answer: '' });

  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [newPortfolio, setNewPortfolio] = useState<NewPortfolioDraft>(INITIAL_NEW_PORTFOLIO);
  const [newPortfolioImages, setNewPortfolioImages] = useState<StagedPortfolioImage[]>([]);
  const [isCreatingPortfolio, setIsCreatingPortfolio] = useState(false);
  const [isUploadingNewPortfolioImages, setIsUploadingNewPortfolioImages] = useState(false);
  const [newPortfolioUploadProgress, setNewPortfolioUploadProgress] = useState(0);
  const [uploadingPortfolioId, setUploadingPortfolioId] = useState<string | null>(null);
  const [editingPortfolio, setEditingPortfolio] = useState<VendorPortfolio | null>(null);
  const [uploadingHeroSlot, setUploadingHeroSlot] = useState<number | null>(null);

  const newPortfolioImagesRef = useRef(newPortfolioImages);
  newPortfolioImagesRef.current = newPortfolioImages;

  useEffect(() => {
    return () => {
      newPortfolioImagesRef.current.forEach(image => URL.revokeObjectURL(image.previewUrl));
    };
  }, []);

  const fetchProfile = useCallback(async () => {
    try {
      const [profileData, portfoliosData] = await Promise.all([
        getVendorProfile(),
        listVendorPortfolios(),
      ]);
      if (profileData) {
        const heroImgs =
          Array.isArray(profileData.hero_images) && profileData.hero_images.length > 0
            ? profileData.hero_images
            : profileData.hero_image_url
              ? [profileData.hero_image_url]
              : [];
        setProfile({
          ...profileData,
          hero_images: heroImgs,
        });
      }
      setPortfolios(portfoliosData);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchProfile();
  }, [fetchProfile]);

  useSupabaseRealtimeRefresh('admin-vendor-profile', ['vendor_profiles', 'vendor_portfolios'], fetchProfile);

  const portfolioCategories = Array.from(
    new Set(
      [...DEFAULT_PORTFOLIO_CATEGORIES, ...portfolios.map(portfolio => portfolio.category.trim())].filter(Boolean)
    )
  );

  const handleSave = async () => {
    if (uploadingBannerImage || uploadingHeroSlot !== null || uploadingPartnerLogo || uploadingPortfolioId) {
      setMessage('Tunggu sampai unggahan selesai sebelum menyimpan.');
      setTimeout(() => setMessage(''), 3000);
      return;
    }
    setSaving(true);
    setMessage('');
    try {
      const heroImgs = (profile.hero_images || []).filter(Boolean);
      const payload: Partial<VendorProfile> = {
        ...profile,
        hero_images: heroImgs,
        hero_image_url: heroImgs[0] || profile.hero_image_url || '',
      };
      await createOrUpdateVendorProfile(payload);
      setMessage('Profil berhasil disimpan');
      setTimeout(() => setMessage(''), 3000);
    } catch {
      setMessage('Gagal menyimpan profil');
    } finally {
      setSaving(false);
    }
  };

  const handleBannerImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const input = e.currentTarget;
    const file = input.files?.[0];
    if (!file) return;
    try {
      setUploadingBannerImage(true);
      const url = await uploadVendorImage(file, 'vendor/page-banner');
      setProfile(prev => ({ ...prev, page_banner_image_url: url }));
    } catch {
      appAlert('Gagal upload gambar banner');
    } finally {
      setUploadingBannerImage(false);
      input.value = '';
    }
  };

  const handleHeroSlotUpload = async (e: React.ChangeEvent<HTMLInputElement>, slotIndex: number) => {
    const input = e.currentTarget;
    const file = input.files?.[0];
    input.value = '';
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      appAlert('File slide harus berupa gambar.');
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      appAlert('Ukuran gambar maksimal 10 MB.');
      return;
    }

    let uploadedUrl = '';
    try {
      setMessage('');
      setUploadingHeroSlot(slotIndex);
      uploadedUrl = await uploadVendorImage(file, `vendor/hero-slot-${slotIndex}`);
      const current = [...(profile.hero_images || [])];
      const previousUrl = current[slotIndex];
      while (current.length <= slotIndex) {
        current.push('');
      }
      current[slotIndex] = uploadedUrl;
      const filtered = current.filter(Boolean).slice(0, 3);
      const saved = await updateVendorHeroImages(filtered);
      setProfile(prev => ({ ...prev, ...saved, hero_images: filtered, hero_image_url: filtered[0] || '' }));
      if (previousUrl && previousUrl !== uploadedUrl) {
        try {
          await deleteVendorImage(previousUrl);
        } catch (cleanupError) {
          console.warn('[VendorProfile] Previous hero cleanup failed:', cleanupError);
        }
      }
      setMessage('Slide berhasil diunggah dan disimpan.');
      setTimeout(() => setMessage(''), 3000);
    } catch (error: unknown) {
      if (uploadedUrl) {
        try {
          await deleteVendorImage(uploadedUrl);
        } catch (cleanupError) {
          console.warn('[VendorProfile] Rollback hero cleanup failed:', cleanupError);
        }
      }
      console.error('[VendorProfile] Hero upload failed:', error);
      setMessage(getErrorMessage(error, 'Gagal mengunggah dan menyimpan gambar hero.'));
    } finally {
      setUploadingHeroSlot(null);
    }
  };

  const handleDeleteHeroSlot = async (slotIndex: number) => {
    const current = [...(profile.hero_images || [])];
    const imageUrl = current[slotIndex];
    if (!imageUrl || uploadingHeroSlot !== null) return;
    if (!(await confirmDialog(`Hapus gambar Slide ${slotIndex + 1}? File akan dihapus dari penyimpanan dan database.`))) return;
    current.splice(slotIndex, 1);
    setUploadingHeroSlot(slotIndex);
    setMessage('');
    try {
      const saved = await updateVendorHeroImages(current);
      setProfile(prev => ({ ...prev, ...saved, hero_images: current, hero_image_url: current[0] || '' }));
      try {
        await deleteVendorImage(imageUrl);
      } catch (error: unknown) {
        console.warn('[VendorProfile] Hero storage deletion failed:', error);
        setMessage(`Gagal menghapus file storage. Slide sudah dihapus dari database: ${getErrorMessage(error, 'Coba lagi.')}`);
        return;
      }
      setMessage('Slide berhasil dihapus. Slot sekarang dapat diunggah kembali.');
      setTimeout(() => setMessage(''), 3000);
    } catch (error: unknown) {
      console.error('[VendorProfile] Hero deletion failed:', error);
      setMessage(getErrorMessage(error, 'Gagal menghapus slide dari database.'));
    } finally {
      setUploadingHeroSlot(null);
    }
  };

  const handleAddVideo = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newVideo.url.trim()) return;
    const item: VendorProfileVideo = {
      id: `vid-${Date.now()}`,
      title: newVideo.title.trim() || 'Video Highlight',
      url: newVideo.url.trim(),
    };
    setProfile(prev => ({ ...prev, videos: [...(prev.videos || []), item] }));
    setNewVideo({ title: '', url: '' });
  };

  const handleDeleteVideo = (id: string) => {
    setProfile(prev => ({ ...prev, videos: (prev.videos || []).filter(v => v.id !== id) }));
  };

  const handlePartnerLogoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const input = e.currentTarget;
    const file = input.files?.[0];
    input.value = '';
    if (!file || uploadingPartnerLogo) return;
    try {
      setUploadingPartnerLogo(true);
      const url = await uploadVendorImage(file, 'vendor/partners');
      setNewPartner(prev => ({ ...prev, logo_url: url }));
    } catch {
      appAlert('Gagal upload logo');
    } finally {
      setUploadingPartnerLogo(false);
    }
  };

  const handleAddPartner = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPartner.name.trim()) return;
    const item: VendorProfilePartner = {
      id: `partner-${Date.now()}`,
      name: newPartner.name.trim(),
      logo_url:
        newPartner.logo_url.trim() ||
        'https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?auto=format&fit=crop&w=300&q=80',
    };
    setProfile(prev => ({ ...prev, partners: [...(prev.partners || []), item] }));
    setNewPartner({ name: '', logo_url: '' });
  };

  const handleDeletePartner = (id: string) => {
    setProfile(prev => ({ ...prev, partners: (prev.partners || []).filter(p => p.id !== id) }));
  };

  const handleAddFaq = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newFaq.question.trim() || !newFaq.answer.trim()) return;
    const item: VendorProfileFaq = {
      id: `faq-${Date.now()}`,
      question: newFaq.question.trim(),
      answer: newFaq.answer.trim(),
    };
    setProfile(prev => ({ ...prev, faqs: [...(prev.faqs || []), item] }));
    setNewFaq({ question: '', answer: '' });
  };

  const handleDeleteFaq = (id: string) => {
    setProfile(prev => ({ ...prev, faqs: (prev.faqs || []).filter(f => f.id !== id) }));
  };

  const handleSelectNewPortfolioImages = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    setNewPortfolioImages(current => [
      ...current,
      ...files.map(file => ({ file, previewUrl: URL.createObjectURL(file) })),
    ]);
    e.target.value = '';
  };

  const handleRemoveNewPortfolioImage = (previewUrl: string) => {
    URL.revokeObjectURL(previewUrl);
    setNewPortfolioImages(current => current.filter(image => image.previewUrl !== previewUrl));
  };

  const clearNewPortfolioImages = () => {
    newPortfolioImages.forEach(image => URL.revokeObjectURL(image.previewUrl));
    setNewPortfolioImages([]);
    setNewPortfolioUploadProgress(0);
  };

  const closeCreatePortfolioModal = () => {
    clearNewPortfolioImages();
    setIsCreateModalOpen(false);
  };

  const handleCreatePortfolio = async (e: React.FormEvent) => {
    e.preventDefault();
    const category = (newPortfolio.isCustomCategory ? newPortfolio.customCategory : newPortfolio.category).trim();
    if (!newPortfolio.title.trim() || !category) return;
    const selectedFiles = newPortfolioImages.map(image => image.file);
    try {
      setIsCreatingPortfolio(true);
      const created = await createVendorPortfolio({
        user_id: '',
        title: newPortfolio.title.trim(),
        category,
        youtube_url: newPortfolio.youtube_url.trim(),
        images: [],
      });

      setPortfolios(current => [created, ...current]);
      if (selectedFiles.length > 0) {
        setIsUploadingNewPortfolioImages(true);
        setNewPortfolioUploadProgress(0);
        try {
          const uploadedImages = await uploadPortfolioImages(
            created.id,
            selectedFiles,
            setNewPortfolioUploadProgress
          );
          setPortfolios(current =>
            current.map(portfolio =>
              portfolio.id === created.id ? { ...portfolio, images: uploadedImages } : portfolio
            )
          );
        } catch (err: unknown) {
          closeCreatePortfolioModal();
          setNewPortfolio(INITIAL_NEW_PORTFOLIO);
          appAlert(
            getErrorMessage(
              err,
              'Portofolio dibuat, tetapi gagal mengunggah foto. Anda dapat mengunggahnya melalui menu edit portofolio.'
            )
          );
          return;
        }
      }

      setIsCreateModalOpen(false);
      setNewPortfolio(INITIAL_NEW_PORTFOLIO);
      clearNewPortfolioImages();
    } catch (err: unknown) {
      appAlert(getErrorMessage(err, 'Gagal membuat portofolio'));
    } finally {
      setIsCreatingPortfolio(false);
      setIsUploadingNewPortfolioImages(false);
    }
  };

  const handleDeletePortfolio = async (id: string) => {
    if (!confirm('Yakin ingin menghapus portofolio ini beserta semua fotonya?')) return;
    try {
      await deleteVendorPortfolio(id);
      setPortfolios(prev => prev.filter(p => p.id !== id));
    } catch {
      appAlert('Gagal menghapus portofolio');
    }
  };

  const handleUploadCover = async (e: React.ChangeEvent<HTMLInputElement>, id: string) => {
    const input = e.currentTarget;
    const file = input.files?.[0];
    input.value = '';
    if (!file || uploadingPortfolioId) return;
    try {
      setUploadingPortfolioId(id);
      const url = await uploadPortfolioCover(id, file);
      setPortfolios(prev => prev.map(p => (p.id === id ? { ...p, cover_image_url: url } : p)));
    } catch {
      appAlert('Gagal upload cover');
    } finally {
      setUploadingPortfolioId(null);
    }
  };

  const handleUploadImages = async (e: React.ChangeEvent<HTMLInputElement>, id: string) => {
    const input = e.currentTarget;
    const files = Array.from(input.files || []);
    input.value = '';
    if (files.length === 0 || uploadingPortfolioId) return;
    try {
      setUploadingPortfolioId(id);
      const uploaded = await uploadPortfolioImages(id, files);
      setPortfolios(prev =>
        prev.map(p => (p.id === id ? { ...p, images: [...(p.images || []), ...uploaded] } : p))
      );
    } catch {
      appAlert('Gagal upload gambar');
    } finally {
      setUploadingPortfolioId(null);
    }
  };

  return {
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
  };
};
