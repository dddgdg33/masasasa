import React, { useEffect, useRef, useState } from 'react';
import { NotificationSettings, Profile, PublicPageConfig, SecuritySettings } from '../../../types';
import { DEFAULT_BRIEFING_TEMPLATE, DEFAULT_PROJECT_STATUS_SUGGESTIONS } from '../../../constants';
import { generateUUID } from '../../../utils/uuid';
import { buildProfilePatch, upsertProfile } from '../../../services/profile';
import { deleteGalleryImage, uploadGalleryImage, uploadImageAsset, VENDOR_ASSETS_BUCKET } from '../../../services/storage';
import { BackgroundImageKey, TemplateSettingKey, getSettingsErrorMessage } from './settingsTypes';
import { appAlert, confirmDialog } from '../../../shared/ui/ConfirmDialog';

const BACKGROUND_LABELS: Record<BackgroundImageKey, string> = {
    clientDetail: 'Detail Pengantin',
    eventDetail: 'Detail Acara',
    bookingForm: 'Form Booking',
    portalPengantin: 'Portal Pengantin',
    leadForm: 'Form Inquiry',
};

const HERO_GALLERY_LIMIT = 10;
const PRICE_LIST_GALLERY_LIMIT = 20;

function withPublicPageConfig(
    current: PublicPageConfig | undefined,
    patch: Partial<PublicPageConfig>,
): PublicPageConfig {
    return {
        template: current?.template ?? 'classic',
        title: current?.title ?? 'MASSA.PHOTO',
        introduction: current?.introduction ?? '',
        galleryImages: current?.galleryImages ?? [],
        heroGalleryImages: current?.heroGalleryImages ?? [],
        ...current,
        ...patch,
    };
}

function buildPublicPageConfigPatch(
    current: PublicPageConfig | undefined,
    backgroundImages: NonNullable<PublicPageConfig['backgroundImages']>,
): PublicPageConfig {
    return withPublicPageConfig(current, { backgroundImages });
}

/**
 * Sinkronisasi dari profil tersimpan tanpa membuang edit lokal yang belum
 * disimpan. Upload background menyimpan langsung ke DB dan memicu realtime,
 * jadi tanpa ini perubahan logo/TTD/teks yang masih di draft akan hilang.
 */
function mergeSavedProfileWithDraftEdits(
    saved: Profile,
    draft: Profile,
    dirtyKeys: ReadonlySet<string>,
): Profile {
    if (dirtyKeys.size === 0) return saved;
    const merged: Record<string, unknown> = { ...saved };
    const draftRecord = draft as unknown as Record<string, unknown>;
    dirtyKeys.forEach(key => { merged[key] = draftRecord[key]; });
    return merged as unknown as Profile;
}

interface UseSettingsProfileMediaParams {
    profile: Profile;
    setProfile: React.Dispatch<React.SetStateAction<Profile>>;
    isSaving: boolean;
    setIsSaving: React.Dispatch<React.SetStateAction<boolean>>;
    triggerSuccess: () => void;
}

export function useSettingsProfileMedia({
    profile,
    setProfile,
    isSaving,
    setIsSaving,
    triggerSuccess,
}: UseSettingsProfileMediaParams) {
    const [localProfile, setLocalProfile] = useState<Profile>(profile);
    const profileSaveLock = useRef(false);
    const dirtyKeys = useRef<Set<string>>(new Set());
    const [saveError, setSaveError] = useState('');
    const [uploadingAsset, setUploadingAsset] = useState<'logo' | 'signature' | null>(null);
    const [uploadingBackground, setUploadingBackground] = useState<BackgroundImageKey | null>(null);
    const [uploadingHeroGallery, setUploadingHeroGallery] = useState(false);
    const [uploadingPriceListGallery, setUploadingPriceListGallery] = useState(false);
    const [failedBackgroundPreviews, setFailedBackgroundPreviews] = useState<Record<string, string>>({});
    const [settingsSaving, setSettingsSaving] = useState<string | null>(null);

    const markDirty = (key: string) => {
        dirtyKeys.current.add(key);
    };

    useEffect(() => {
        if (!profile) return;
        setLocalProfile(prev => mergeSavedProfileWithDraftEdits(profile, prev, dirtyKeys.current));
    }, [profile]);

    const handleTemplateSave = async (key: TemplateSettingKey, value: string) => {
        if (profileSaveLock.current || isSaving) return;
        profileSaveLock.current = true;
        setIsSaving(true);
        setSaveError('');
        try {
            await upsertProfile({ id: profile.id, [key]: value } as Partial<Profile> & { id: string });
            setProfile(current => ({ ...current, [key]: value }));
            triggerSuccess();
        } catch (err: unknown) {
            console.error(`[Settings] Save ${key} failed:`, err);
            setSaveError(getSettingsErrorMessage(err, 'Gagal menyimpan template.'));
        } finally {
            profileSaveLock.current = false;
            setIsSaving(false);
        }
    };

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        const { name, value } = e.target;
        markDirty(name);
        setLocalProfile(prev => ({ ...prev, [name]: value }));
    };

    const handleUseDefaultBriefing = () => {
        markDirty('briefingTemplate');
        setLocalProfile(prev => ({ ...prev, briefingTemplate: DEFAULT_BRIEFING_TEMPLATE }));
    };

    const handleLogoChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        e.target.value = '';
        if (!file) return;
        if (uploadingAsset) return;
        if (file.size > 2 * 1024 * 1024) {
            appAlert('Ukuran file logo tidak boleh melebihi 2MB.');
            return;
        }
        setUploadingAsset('logo');
        try {
            const res = await uploadImageAsset(file, 'profile-assets', VENDOR_ASSETS_BUCKET);
            markDirty('logoBase64');
            setLocalProfile(prev => ({ ...prev, logoBase64: res }));
        } catch (error) {
            console.error('[Settings] Logo upload failed:', error);
            appAlert('Gagal mengunggah logo. Silakan coba lagi.');
        } finally {
            setUploadingAsset(null);
        }
    };

    const handleRemoveLogo = () => {
        markDirty('logoBase64');
        setLocalProfile(prev => ({ ...prev, logoBase64: '' }));
    };

    const handleSignatureChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        e.target.value = '';
        if (!file) return;
        if (uploadingAsset) return;
        if (file.size > 2 * 1024 * 1024) {
            appAlert('Ukuran file TTD tidak boleh melebihi 2MB.');
            return;
        }
        setUploadingAsset('signature');
        try {
            const res = await uploadImageAsset(file, 'profile-assets', VENDOR_ASSETS_BUCKET);
            markDirty('signatureBase64');
            setLocalProfile(prev => ({ ...prev, signatureBase64: res }));
        } catch (error) {
            console.error('[Settings] Signature upload failed:', error);
            appAlert('Gagal mengunggah tanda tangan. Silakan coba lagi.');
        } finally {
            setUploadingAsset(null);
        }
    };

    const handleRemoveSignature = () => {
        markDirty('signatureBase64');
        setLocalProfile(prev => ({ ...prev, signatureBase64: '' }));
    };

    const handleBackgroundUpload = async (
        e: React.ChangeEvent<HTMLInputElement>,
        key: BackgroundImageKey,
    ) => {
        if (uploadingBackground) return;
        const file = e.target.files?.[0];
        e.target.value = '';
        if (!file) return;
        if (!file.type.startsWith('image/')) {
            appAlert('File background harus berupa gambar.');
            return;
        }
        if (file.size > 10 * 1024 * 1024) {
            appAlert('Ukuran gambar tidak boleh melebihi 10MB.');
            return;
        }

        setUploadingBackground(key);
        setSaveError('');
        try {
            const url = await uploadGalleryImage(file, true, VENDOR_ASSETS_BUCKET);
            const previousUrl = localProfile.publicPageConfig?.backgroundImages?.[key];
            const nextPublicPageConfig = buildPublicPageConfigPatch(localProfile.publicPageConfig, {
                ...(localProfile.publicPageConfig?.backgroundImages || {}),
                [key]: url,
            });
            const saved = await upsertProfile({ id: localProfile.id, publicPageConfig: nextPublicPageConfig });
            setProfile(saved);
            setFailedBackgroundPreviews(prev => {
                const next = { ...prev };
                delete next[key];
                return next;
            });
            if (previousUrl && previousUrl !== url) {
                try {
                    await deleteGalleryImage(previousUrl);
                } catch (cleanupError) {
                    console.warn('[Settings] Previous background cleanup failed:', cleanupError);
                }
            }
            triggerSuccess();
        } catch (err: unknown) {
            console.error('[Settings] Background upload failed:', err);
            setSaveError(getSettingsErrorMessage(err, 'Gagal mengunggah background.'));
        } finally {
            setUploadingBackground(null);
        }
    };

    const handleRemoveBackground = async (key: BackgroundImageKey, imageUrl: string) => {
        if (uploadingBackground) return;
        const label = BACKGROUND_LABELS[key];
        if (!(await confirmDialog(`Hapus background ${label}? File akan dihapus dari penyimpanan dan pengaturan.`))) return;

        setUploadingBackground(key);
        setSaveError('');
        try {
            const nextBackgroundImages = { ...(localProfile.publicPageConfig?.backgroundImages || {}) };
            delete nextBackgroundImages[key];
            const nextPublicPageConfig = buildPublicPageConfigPatch(localProfile.publicPageConfig, nextBackgroundImages);
            const saved = await upsertProfile({ id: localProfile.id, publicPageConfig: nextPublicPageConfig });
            setProfile(saved);
            setFailedBackgroundPreviews(prev => {
                const next = { ...prev };
                delete next[key];
                return next;
            });
            try {
                await deleteGalleryImage(imageUrl);
            } catch (storageError: unknown) {
                console.warn('[Settings] Background file deletion failed:', storageError);
                setSaveError(`Background dihapus dari pengaturan, tetapi file penyimpanan gagal dihapus: ${getSettingsErrorMessage(storageError, 'Coba lagi.')}`);
            }
            triggerSuccess();
        } catch (err: unknown) {
            console.error('[Settings] Background removal failed:', err);
            setSaveError(getSettingsErrorMessage(err, 'Gagal menghapus background.'));
        } finally {
            setUploadingBackground(null);
        }
    };

    const persistHeroGallery = async (images: string[]) => {
        const nextConfig = withPublicPageConfig(localProfile.publicPageConfig, { heroGalleryImages: images });
        const saved = await upsertProfile({ id: profile.id, publicPageConfig: nextConfig });
        setProfile(saved);
        triggerSuccess();
    };

    const handleHeroGalleryUpload = async (files: File[]) => {
        if (uploadingHeroGallery || files.length === 0) return;
        const current = profile.publicPageConfig?.heroGalleryImages ?? [];
        const remaining = HERO_GALLERY_LIMIT - current.length;
        if (remaining <= 0) {
            appAlert(`Hero gallery hanya bisa menampung ${HERO_GALLERY_LIMIT} foto.`);
            return;
        }

        const accepted = files
            .filter((file) => {
                if (!file.type.startsWith('image/')) {
                    appAlert('File hero gallery harus berupa gambar.');
                    return false;
                }
                if (file.size > 10 * 1024 * 1024) {
                    appAlert('Ukuran foto hero tidak boleh melebihi 10MB.');
                    return false;
                }
                return true;
            })
            .slice(0, remaining);

        if (accepted.length === 0) return;
        if (files.length > remaining) {
            appAlert(`Hanya ${remaining} foto yang bisa ditambahkan. Maksimal ${HERO_GALLERY_LIMIT} foto.`);
        }

        setUploadingHeroGallery(true);
        setSaveError('');
        try {
            const uploaded: string[] = [];
            for (const file of accepted) {
                uploaded.push(await uploadGalleryImage(file, true, VENDOR_ASSETS_BUCKET));
            }
            await persistHeroGallery([...current, ...uploaded]);
        } catch (err: unknown) {
            console.error('[Settings] Hero gallery upload failed:', err);
            setSaveError(getSettingsErrorMessage(err, 'Gagal mengunggah foto hero.'));
        } finally {
            setUploadingHeroGallery(false);
        }
    };

    const handleRemoveHeroGalleryImage = async (imageUrl: string) => {
        if (uploadingHeroGallery) return;
        if (!(await confirmDialog('Hapus foto ini dari hero gallery?'))) return;

        const current = profile.publicPageConfig?.heroGalleryImages ?? [];
        const next = current.filter(url => url !== imageUrl);
        if (next.length === current.length) return;

        setSaveError('');
        try {
            await persistHeroGallery(next);
            try {
                await deleteGalleryImage(imageUrl);
            } catch (cleanupError) {
                console.warn('[Settings] Hero gallery file cleanup failed:', cleanupError);
                setSaveError(`Foto dihapus dari pengaturan, tetapi file penyimpanan gagal dihapus: ${getSettingsErrorMessage(cleanupError, 'Coba lagi.')}`);
            }
        } catch (err: unknown) {
            console.error('[Settings] Hero gallery removal failed:', err);
            setSaveError(getSettingsErrorMessage(err, 'Gagal menghapus foto hero.'));
        }
    };

    const handleReorderHeroGalleryImages = async (from: number, to: number) => {
        if (uploadingHeroGallery) return;
        const current = profile.publicPageConfig?.heroGalleryImages ?? [];
        if (from < 0 || to < 0 || from >= current.length || to >= current.length || from === to) return;

        const next = [...current];
        const [moved] = next.splice(from, 1);
        next.splice(to, 0, moved);
        if (JSON.stringify(next) === JSON.stringify(current)) return;

        setSaveError('');
        try {
            await persistHeroGallery(next);
        } catch (err: unknown) {
            console.error('[Settings] Hero gallery reorder failed:', err);
            setSaveError(getSettingsErrorMessage(err, 'Gagal menyimpan urutan foto hero.'));
        }
    };

    const persistPriceListGallery = async (images: string[]) => {
        const nextConfig = withPublicPageConfig(localProfile.publicPageConfig, { galleryImages: images });
        const saved = await upsertProfile({ id: profile.id, publicPageConfig: nextConfig });
        setProfile(saved);
        triggerSuccess();
    };

    const handlePriceListGalleryUpload = async (files: File[]) => {
        if (uploadingPriceListGallery || files.length === 0) return;
        const current = profile.publicPageConfig?.galleryImages ?? [];
        const remaining = PRICE_LIST_GALLERY_LIMIT - current.length;
        if (remaining <= 0) {
            appAlert(`Foto pricelist hanya bisa menampung ${PRICE_LIST_GALLERY_LIMIT} foto.`);
            return;
        }

        const accepted = files
            .filter((file) => {
                if (!file.type.startsWith('image/')) {
                    appAlert('File pricelist harus berupa gambar.');
                    return false;
                }
                if (file.size > 10 * 1024 * 1024) {
                    appAlert('Ukuran foto pricelist tidak boleh melebihi 10MB.');
                    return false;
                }
                return true;
            })
            .slice(0, remaining);

        if (accepted.length === 0) return;
        if (files.length > remaining) {
            appAlert(`Hanya ${remaining} foto yang bisa ditambahkan. Maksimal ${PRICE_LIST_GALLERY_LIMIT} foto.`);
        }

        setUploadingPriceListGallery(true);
        setSaveError('');
        try {
            const uploaded: string[] = [];
            for (const file of accepted) {
                uploaded.push(await uploadGalleryImage(file, true, VENDOR_ASSETS_BUCKET));
            }
            await persistPriceListGallery([...current, ...uploaded]);
        } catch (err: unknown) {
            console.error('[Settings] Price list gallery upload failed:', err);
            setSaveError(getSettingsErrorMessage(err, 'Gagal mengunggah foto pricelist.'));
        } finally {
            setUploadingPriceListGallery(false);
        }
    };

    const handleRemovePriceListGalleryImage = async (imageUrl: string) => {
        if (uploadingPriceListGallery) return;
        if (!(await confirmDialog('Hapus foto ini dari pricelist?'))) return;

        const current = profile.publicPageConfig?.galleryImages ?? [];
        const next = current.filter(url => url !== imageUrl);
        if (next.length === current.length) return;

        setSaveError('');
        try {
            await persistPriceListGallery(next);
            try {
                await deleteGalleryImage(imageUrl);
            } catch (cleanupError) {
                console.warn('[Settings] Price list gallery file cleanup failed:', cleanupError);
                setSaveError(`Foto dihapus dari pengaturan, tetapi file penyimpanan gagal dihapus: ${getSettingsErrorMessage(cleanupError, 'Coba lagi.')}`);
            }
        } catch (err: unknown) {
            console.error('[Settings] Price list gallery removal failed:', err);
            setSaveError(getSettingsErrorMessage(err, 'Gagal menghapus foto pricelist.'));
        }
    };

    const handleReorderPriceListGalleryImages = async (from: number, to: number) => {
        if (uploadingPriceListGallery) return;
        const current = profile.publicPageConfig?.galleryImages ?? [];
        if (from < 0 || to < 0 || from >= current.length || to >= current.length || from === to) return;

        const next = [...current];
        const [moved] = next.splice(from, 1);
        next.splice(to, 0, moved);
        if (JSON.stringify(next) === JSON.stringify(current)) return;

        setSaveError('');
        try {
            await persistPriceListGallery(next);
        } catch (err: unknown) {
            console.error('[Settings] Price list gallery reorder failed:', err);
            setSaveError(getSettingsErrorMessage(err, 'Gagal menyimpan urutan foto pricelist.'));
        }
    };

    const markBackgroundPreviewFailed = (key: BackgroundImageKey, imageUrl: string) => {
        setFailedBackgroundPreviews(prev => ({ ...prev, [key]: imageUrl }));
    };

    const persistSettingsToggle = async (
        key: 'notificationSettings' | 'securitySettings',
        value: NotificationSettings | SecuritySettings,
    ) => {
        if (settingsSaving) return;
        setSettingsSaving(key);
        setSaveError('');
        try {
            await upsertProfile({ id: profile.id, [key]: value });
            setProfile(p => ({ ...p, [key]: value }));
        } catch (err: unknown) {
            console.error(`[Settings] Toggle ${key} failed:`, err);
            setSaveError('Gagal menyimpan pengaturan: ' + getSettingsErrorMessage(err, 'Coba lagi.'));
        } finally {
            setSettingsSaving(null);
        }
    };

    const handleNotificationChange = (key: keyof NotificationSettings) => {
        const base = profile.notificationSettings ?? { newProject: false, paymentConfirmation: false, deadlineReminder: false };
        void persistSettingsToggle('notificationSettings', { ...base, [key]: !(profile.notificationSettings?.[key] ?? false) });
    };

    const handleTwoFactorChange = () => {
        const base = profile.securitySettings ?? { twoFactorEnabled: false };
        void persistSettingsToggle('securitySettings', { ...base, twoFactorEnabled: !base.twoFactorEnabled });
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (profileSaveLock.current || isSaving) return;
        if (uploadingAsset || uploadingHeroGallery || uploadingPriceListGallery) {
            appAlert('Tunggu sampai unggahan selesai sebelum menyimpan.');
            return;
        }
        profileSaveLock.current = true;
        setIsSaving(true);
        setSaveError('');
        try {
            const patch = buildProfilePatch(profile, localProfile);
            const changedKeys = Object.keys(patch).filter(k => k !== 'id');
            if (changedKeys.length === 0) {
                dirtyKeys.current.clear();
                triggerSuccess();
                return;
            }
            const updated = await upsertProfile(patch);
            dirtyKeys.current.clear();
            setProfile(updated);
            setLocalProfile(updated);
            triggerSuccess();
        } catch (err: unknown) {
            console.error('[Settings] Save profile failed:', err);
            setSaveError(getSettingsErrorMessage(err, 'Gagal menyimpan profil.'));
        } finally {
            profileSaveLock.current = false;
            setIsSaving(false);
        }
    };

    const handleAddDefaultProjectStatuses = async () => {
        const current = profile.projectStatusConfig || [];
        const existingNames = new Set(current.map(s => s.name));
        const toAdd = DEFAULT_PROJECT_STATUS_SUGGESTIONS.filter(s => !existingNames.has(s.name)).map(s => ({
            id: generateUUID(),
            name: s.name,
            color: s.color,
            defaultProgress: s.defaultProgress,
            note: s.description,
            subStatuses: (s.subStatuses || []).map(sub => ({ name: sub.name, note: sub.note })),
        }));
        if (toAdd.length === 0) return;
        const newConfig = [...current, ...toAdd];
        setProfile(prev => ({ ...prev, projectStatusConfig: newConfig }));
        try {
            await upsertProfile({ id: profile.id, projectStatusConfig: newConfig });
        } catch (err: unknown) {
            console.error('[Settings] Add default statuses failed:', err);
            appAlert('Gagal menambah status default: ' + getSettingsErrorMessage(err, 'Coba lagi.'));
        }
    };

    return {
        localProfile,
        saveError,
        settingsSaving,
        uploadingAsset,
        uploadingBackground,
        uploadingHeroGallery,
        uploadingPriceListGallery,
        failedBackgroundPreviews,
        markBackgroundPreviewFailed,
        handleInputChange,
        handleUseDefaultBriefing,
        handleLogoChange,
        handleRemoveLogo,
        handleSignatureChange,
        handleRemoveSignature,
        handleBackgroundUpload,
        handleRemoveBackground,
        handleHeroGalleryUpload,
        handleRemoveHeroGalleryImage,
        handleReorderHeroGalleryImages,
        handlePriceListGalleryUpload,
        handleRemovePriceListGalleryImage,
        handleReorderPriceListGalleryImages,
        handleTemplateSave,
        handleNotificationChange,
        handleTwoFactorChange,
        handleSubmit,
        handleAddDefaultProjectStatuses,
    };
}
