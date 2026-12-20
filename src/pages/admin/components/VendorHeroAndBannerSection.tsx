import React from 'react';
import { UploadCloudIcon } from 'lucide-react';
import { VendorProfile } from '../../../types';

interface VendorHeroAndBannerSectionProps {
  profile: Partial<VendorProfile>;
  setProfile: React.Dispatch<React.SetStateAction<Partial<VendorProfile>>>;
  uploadingHeroSlot: number | null;
  uploadingBannerImage: boolean;
  onHeroSlotUpload: (e: React.ChangeEvent<HTMLInputElement>, slotIndex: number) => void;
  onDeleteHeroSlot: (slotIndex: number) => void;
  onBannerImageUpload: (e: React.ChangeEvent<HTMLInputElement>) => void;
}

const VendorHeroAndBannerSection: React.FC<VendorHeroAndBannerSectionProps> = ({
  profile,
  setProfile,
  uploadingHeroSlot,
  uploadingBannerImage,
  onHeroSlotUpload,
  onDeleteHeroSlot,
  onBannerImageUpload,
}) => {
  const heroImages = profile.hero_images || [];

  return (
    <>
      <div className="bg-brand-surface border border-brand-border rounded-2xl p-6 space-y-6">
        <div className="border-b border-brand-border pb-4">
          <h2 className="text-lg font-bold text-brand-text-primary">Hero Section & Background Slider (Header)</h2>
          <p className="text-xs text-brand-text-secondary mt-1">
            Unggah hingga 3 gambar background untuk header profil publik. Header akan otomatis menjadi slider/slide bergantian.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-brand-text-secondary mb-1">Judul Hero</label>
              <input
                type="text"
                value={profile.hero_title || ''}
                onChange={e => setProfile({ ...profile, hero_title: e.target.value })}
                className="w-full px-4 py-2 rounded-xl bg-brand-input border border-brand-border focus:ring-2 focus:ring-brand-accent focus:border-transparent outline-none"
                placeholder="Contoh: Capture Your Best Moments"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-brand-text-secondary mb-1">Sub-judul / Deskripsi</label>
              <textarea
                value={profile.hero_subtitle || ''}
                onChange={e => setProfile({ ...profile, hero_subtitle: e.target.value })}
                className="w-full px-4 py-2 rounded-xl bg-brand-input border border-brand-border focus:ring-2 focus:ring-brand-accent focus:border-transparent outline-none min-h-[100px]"
                placeholder="Contoh: Jasa dokumentasi pernikahan terbaik..."
              />
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="text-sm font-medium text-brand-text-secondary">
                Gambar Hero (Maksimal 3 Gambar Slide)
              </label>
              <span className="text-xs text-brand-accent font-semibold">
                {heroImages.length} / 3 Gambar Terpasang
              </span>
            </div>

            <div className="grid grid-cols-3 gap-3">
              {[0, 1, 2].map(slotIdx => {
                const imgUrl = heroImages[slotIdx];
                const isUploading = uploadingHeroSlot === slotIdx;

                return (
                  <div key={slotIdx} className="space-y-1.5">
                    <span className="text-[11px] font-semibold text-brand-text-secondary block">
                      Slide {slotIdx + 1} {slotIdx === 0 ? '(Utama)' : ''}
                    </span>
                    {imgUrl ? (
                      <div className="space-y-1.5">
                        <div className="aspect-video rounded-xl overflow-hidden border border-brand-border shadow-sm bg-gray-100">
                          <img src={imgUrl} alt={`Slide ${slotIdx + 1}`} className="w-full h-full object-cover" loading="lazy" decoding="async" />
                        </div>
                        <div className="grid grid-cols-2 gap-1.5">
                          <label className="flex cursor-pointer items-center justify-center rounded-lg bg-brand-accent/10 px-2 py-1.5 text-[10px] font-semibold text-brand-accent hover:bg-brand-accent/20">
                            {isUploading ? 'Menyimpan...' : 'Ganti'}
                            <input
                              type="file"
                              accept="image/*"
                              className="hidden"
                              onChange={e => onHeroSlotUpload(e, slotIdx)}
                              disabled={uploadingHeroSlot !== null}
                            />
                          </label>
                          <button
                            type="button"
                            onClick={() => void onDeleteHeroSlot(slotIdx)}
                            disabled={uploadingHeroSlot !== null}
                            className="rounded-lg bg-red-50 px-2 py-1.5 text-[10px] font-semibold text-red-600 hover:bg-red-100 disabled:opacity-60"
                          >
                            Hapus
                          </button>
                        </div>
                      </div>
                    ) : (
                      <label className="flex flex-col items-center justify-center aspect-video border-2 border-dashed border-brand-border rounded-xl cursor-pointer hover:bg-brand-input/50 transition-colors text-center p-2">
                        {isUploading ? (
                          <div className="w-4 h-4 border-2 border-brand-accent border-t-transparent rounded-full animate-spin" />
                        ) : (
                          <>
                            <UploadCloudIcon className="w-5 h-5 text-brand-text-secondary mb-1 opacity-60" />
                            <span className="text-[10px] text-brand-text-secondary">+ Upload</span>
                          </>
                        )}
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={e => onHeroSlotUpload(e, slotIdx)}
                          disabled={uploadingHeroSlot !== null}
                        />
                      </label>
                    )}
                  </div>
                );
              })}
            </div>
            <p className="text-[11px] text-brand-text-secondary mt-2">
              Gambar-gambar ini akan menjadi latar belakang slider bergantian di bagian paling atas halaman profil publik.
            </p>
          </div>
        </div>
      </div>

      <div className="bg-brand-surface border border-brand-border rounded-2xl p-6 space-y-6">
        <div className="border-b border-brand-border pb-4">
          <h2 className="text-lg font-bold text-brand-text-primary">Banner Halaman</h2>
          <p className="text-sm text-brand-text-secondary mt-1">
            Buat sorotan visual di antara perkenalan dan portofolio pada halaman profil publik.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-semibold text-brand-text-primary mb-1.5">Judul Banner</label>
              <input
                type="text"
                value={profile.page_banner_title || ''}
                onChange={e => setProfile(prev => ({ ...prev, page_banner_title: e.target.value }))}
                className="w-full px-4 py-3 rounded-xl bg-brand-input border border-brand-border focus:ring-2 focus:ring-brand-accent focus:border-transparent outline-none"
                placeholder="Contoh: Cerita indah, dalam setiap bingkai"
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-brand-text-primary mb-1.5">Deskripsi Banner</label>
              <textarea
                value={profile.page_banner_subtitle || ''}
                onChange={e => setProfile(prev => ({ ...prev, page_banner_subtitle: e.target.value }))}
                className="w-full px-4 py-3 rounded-xl bg-brand-input border border-brand-border focus:ring-2 focus:ring-brand-accent focus:border-transparent outline-none min-h-[110px]"
                placeholder="Tambahkan kalimat singkat tentang layanan atau gaya karya Anda."
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-semibold text-brand-text-primary mb-1.5">Gambar Banner</label>
            {profile.page_banner_image_url ? (
              <div className="relative aspect-[16/9] rounded-xl overflow-hidden border border-brand-border bg-brand-input">
                <img src={profile.page_banner_image_url} alt="Pratinjau banner halaman" className="w-full h-full object-cover" loading="lazy" decoding="async" />
                <div className="absolute inset-0 bg-black/35 flex items-end justify-between p-3">
                  <label className="cursor-pointer px-3 py-2 bg-white text-gray-900 text-sm font-semibold rounded-lg hover:bg-gray-100 transition-colors">
                    {uploadingBannerImage ? 'Mengunggah...' : 'Ganti gambar'}
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      disabled={uploadingBannerImage}
                      onChange={onBannerImageUpload}
                    />
                  </label>
                  <button
                    type="button"
                    onClick={() => setProfile(prev => ({ ...prev, page_banner_image_url: '' }))}
                    className="px-3 py-2 bg-white text-gray-900 text-sm font-semibold rounded-lg hover:bg-gray-100 transition-colors"
                  >
                    Hapus
                  </button>
                </div>
              </div>
            ) : (
              <label className="flex flex-col items-center justify-center aspect-[16/9] border-2 border-dashed border-brand-border rounded-xl cursor-pointer hover:bg-brand-input/50 transition-colors text-center p-4">
                {uploadingBannerImage ? (
                  <div className="w-5 h-5 border-2 border-brand-accent border-t-transparent rounded-full animate-spin" />
                ) : (
                  <>
                    <UploadCloudIcon className="w-7 h-7 text-brand-text-secondary mb-2 opacity-60" />
                    <span className="text-sm font-semibold text-brand-text-primary">Unggah gambar banner</span>
                    <span className="text-xs text-brand-text-secondary mt-1">Rasio lebar 16:9 direkomendasikan</span>
                  </>
                )}
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  disabled={uploadingBannerImage}
                  onChange={onBannerImageUpload}
                />
              </label>
            )}
          </div>
        </div>
      </div>
    </>
  );
};

export default VendorHeroAndBannerSection;
