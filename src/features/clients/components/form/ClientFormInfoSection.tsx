import React from 'react';
import { Upload } from 'lucide-react';
import { ClientType, Profile } from '../../../../types';
import { ClientFormData } from '../../utils/clientHelpers';

export const clientFormInputClass =
    'w-full px-4 py-3 rounded-xl border border-public-border bg-white text-black focus:outline-none focus:border-black transition-all';
export const clientFormLabelClass = 'block text-xs text-black';
export const clientFormSectionHeadingClass = 'text-sm md:text-base font-semibold text-gradient border-b border-black pb-2';

interface ClientFormInfoSectionProps {
    formData: ClientFormData;
    setFormData: React.Dispatch<React.SetStateAction<ClientFormData>>;
    handleFormChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => void;
    userProfile: Profile;
    isUploadingAvatar: boolean;
    avatarUploadError: string;
    onAvatarChange: (e: React.ChangeEvent<HTMLInputElement>) => Promise<void>;
}

export const ClientFormInfoSection: React.FC<ClientFormInfoSectionProps> = ({
    formData,
    setFormData,
    handleFormChange,
    userProfile,
    isUploadingAvatar,
    avatarUploadError,
    onAvatarChange,
}) => (
    <div className="space-y-5">
        <h4 className={clientFormSectionHeadingClass}>Informasi Pengantin & Acara Pernikahan</h4>

        <div className="flex items-center gap-3">
            <div className="w-14 h-14 rounded-full overflow-hidden shrink-0 border border-public-border bg-neutral-100 flex items-center justify-center text-lg font-bold text-public-text-secondary">
                {formData.avatarUrl ? (
                    <img src={formData.avatarUrl} alt="Foto profil pengantin" className="w-full h-full object-cover" loading="lazy" decoding="async" />
                ) : (
                    formData.clientName?.charAt(0).toUpperCase() || '?'
                )}
            </div>
            <div>
                <label
                    htmlFor="client-avatar"
                    className={`inline-flex items-center gap-2 px-3 py-2 rounded-lg bg-black text-white text-xs font-semibold shadow-sm transition-colors hover:bg-neutral-800 ${isUploadingAvatar ? 'opacity-60 cursor-wait' : 'cursor-pointer'}`}
                >
                    <Upload className="w-3.5 h-3.5" />
                    {isUploadingAvatar ? 'Mengunggah...' : formData.avatarUrl ? 'Ganti Foto Profil' : 'Unggah Foto Profil'}
                </label>
                <input id="client-avatar" type="file" accept="image/*" onChange={onAvatarChange} disabled={isUploadingAvatar} className="sr-only" />
                <p className="text-[10px] text-public-text-secondary mt-1">JPG, PNG, atau WebP. Maksimal 5 MB.</p>
                {avatarUploadError && <p role="alert" className="text-[10px] text-red-600 mt-1">{avatarUploadError}</p>}
            </div>
        </div>

        <div className="space-y-2">
            <label htmlFor="clientName" className={clientFormLabelClass}>Nama Pengantin</label>
            <input
                type="text"
                id="clientName"
                name="clientName"
                value={formData.clientName}
                onChange={handleFormChange}
                className={clientFormInputClass}
                placeholder="Masukkan Nama Pengantin"
                required={!!formData.date}
            />
        </div>
        <div className="space-y-2">
            <label htmlFor="clientType" className={clientFormLabelClass}>Jenis Pengantin</label>
            <select
                id="clientType"
                name="clientType"
                value={formData.clientType}
                onChange={handleFormChange}
                className={clientFormInputClass}
                required
            >
                {Object.values(ClientType).map(ct => <option key={ct} value={ct}>{ct}</option>)}
            </select>
        </div>
        <div className="space-y-2">
            <label htmlFor="phone" className={clientFormLabelClass}>Nomor Telepon (WhatsApp)</label>
            <input
                type="tel"
                id="phone"
                name="phone"
                value={formData.phone}
                onChange={(e) => {
                    const val = e.target.value;
                    setFormData(prev => ({
                        ...prev,
                        phone: val,
                        whatsapp: val,
                    }));
                }}
                className={clientFormInputClass}
                placeholder="08123456789"
                required
            />
        </div>
        <div className="space-y-2">
            <label htmlFor="email" className={clientFormLabelClass}>Email (Opsional)</label>
            <input
                type="email"
                id="email"
                name="email"
                value={formData.email || ''}
                onChange={handleFormChange}
                className={clientFormInputClass}
                placeholder="email@example.com (opsional - bisa dikosongkan)"
            />
        </div>
        <div className="space-y-2">
            <label htmlFor="instagram" className={clientFormLabelClass}>Instagram (Opsional)</label>
            <input
                type="text"
                id="instagram"
                name="instagram"
                value={formData.instagram}
                onChange={handleFormChange}
                className={clientFormInputClass}
                placeholder="@username (opsional - bisa dikosongkan)"
            />
        </div>
        <div className="space-y-2">
            <label htmlFor="projectName" className={clientFormLabelClass}>Nama Acara Pernikahan</label>
            <input
                type="text"
                id="projectName"
                name="projectName"
                value={formData.projectName}
                onChange={handleFormChange}
                className={clientFormInputClass}
                placeholder="Masukkan nama Acara Pernikahan"
                required
            />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-2">
                <label htmlFor="projectType" className={clientFormLabelClass}>Jenis Acara Pernikahan</label>
                <select
                    id="projectType"
                    name="projectType"
                    value={formData.projectType}
                    onChange={handleFormChange}
                    className={clientFormInputClass}
                    required
                >
                    <option value="" disabled>Pilih Jenis...</option>
                    {userProfile.projectTypes?.map(pt => <option key={pt} value={pt}>{pt}</option>)}
                    {formData.projectType && !userProfile.projectTypes?.includes(formData.projectType) && (
                        <option value={formData.projectType}>{formData.projectType}</option>
                    )}
                </select>
            </div>
            <div className="space-y-2">
                <label htmlFor="date" className={clientFormLabelClass}>Tanggal Acara (Opsional)</label>
                <input
                    type="date"
                    id="date"
                    name="date"
                    value={formData.date}
                    onChange={handleFormChange}
                    className={clientFormInputClass}
                />
                <p className="text-[10px] text-public-text-secondary">
                    Kosongkan jika tanggal acara belum ditentukan.
                </p>
            </div>
        </div>
        <div className="space-y-2">
            <label htmlFor="location" className={clientFormLabelClass}>Lokasi (Kota)</label>
            <input
                type="text"
                id="location"
                name="location"
                value={formData.location}
                onChange={handleFormChange}
                className={clientFormInputClass}
                placeholder="Contoh: Jakarta"
            />
        </div>
        <div className="space-y-2">
            <label htmlFor="address" className={clientFormLabelClass}>Alamat Lengkap / Gedung</label>
            <textarea
                id="address"
                name="address"
                value={formData.address}
                onChange={handleFormChange}
                className={clientFormInputClass}
                placeholder="Contoh: Gedung Mulia, Jl. Gatot Subroto No. 1"
                rows={3}
            ></textarea>
        </div>
        <div className="space-y-2">
            <label htmlFor="homeAddress" className={clientFormLabelClass}>
                Alamat Rumah Pengantin
                <span className="ml-1.5 text-[10px] text-public-accent font-semibold">(Untuk Pengiriman Cetakan)</span>
            </label>
            <textarea
                id="homeAddress"
                name="homeAddress"
                value={formData.homeAddress || ''}
                onChange={handleFormChange}
                className={clientFormInputClass}
                placeholder="Contoh: Jl. Mawar No. 5, RT 03/RW 02, Kel. Menteng, Kec. Menteng, Jakarta Pusat 10310"
                rows={3}
            ></textarea>
        </div>
    </div>
);
