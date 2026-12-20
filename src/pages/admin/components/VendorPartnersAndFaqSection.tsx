import React from 'react';
import {
  HandshakeIcon,
  HelpCircleIcon,
  PlusIcon,
  TrashIcon,
  UploadCloudIcon,
} from 'lucide-react';
import { VendorProfileFaq, VendorProfilePartner } from '../../../types';

interface VendorPartnersAndFaqSectionProps {
  partners: VendorProfilePartner[];
  faqs: VendorProfileFaq[];
  whatsappNumber: string;
  newPartner: { name: string; logo_url: string };
  setNewPartner: React.Dispatch<React.SetStateAction<{ name: string; logo_url: string }>>;
  uploadingPartnerLogo: boolean;
  onPartnerLogoUpload: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onAddPartner: (e: React.FormEvent) => void;
  onDeletePartner: (id: string) => void;
  newFaq: { question: string; answer: string };
  setNewFaq: React.Dispatch<React.SetStateAction<{ question: string; answer: string }>>;
  onAddFaq: (e: React.FormEvent) => void;
  onDeleteFaq: (id: string) => void;
  onWhatsappChange: (value: string) => void;
}

const VendorPartnersAndFaqSection: React.FC<VendorPartnersAndFaqSectionProps> = ({
  partners,
  faqs,
  whatsappNumber,
  newPartner,
  setNewPartner,
  uploadingPartnerLogo,
  onPartnerLogoUpload,
  onAddPartner,
  onDeletePartner,
  newFaq,
  setNewFaq,
  onAddFaq,
  onDeleteFaq,
  onWhatsappChange,
}) => (
  <>
    <div className="bg-brand-surface border border-brand-border rounded-2xl p-6 space-y-6">
      <div className="border-b border-brand-border pb-4 flex items-center justify-between">
        <div>
          <h2 className="text-lg font-bold text-brand-text-primary flex items-center gap-2">
            <HandshakeIcon className="w-5 h-5 text-brand-accent" />
            Section Kerjasama & Mitra (Dengan Logo)
          </h2>
          <p className="text-xs text-brand-text-secondary mt-0.5">
            Tampilkan logo hotel, venue, wedding organizer, atau rekanan vendor yang pernah bekerja sama.
          </p>
        </div>
      </div>

      <form onSubmit={onAddPartner} className="bg-brand-input/50 border border-brand-border rounded-xl p-4 space-y-3">
        <span className="text-xs font-bold text-brand-text-primary uppercase tracking-wider block">
          Tambah Mitra / Rekanan Baru
        </span>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-medium text-brand-text-secondary mb-1">Nama Mitra / Venue / Brand</label>
            <input
              type="text"
              required
              value={newPartner.name}
              onChange={e => setNewPartner({ ...newPartner, name: e.target.value })}
              placeholder="Contoh: The Dharmawangsa Hotel"
              className="w-full px-3 py-2 text-sm rounded-lg bg-brand-surface border border-brand-border focus:ring-2 focus:ring-brand-accent outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-brand-text-secondary mb-1">
              Logo Mitra (Upload atau Masukkan URL)
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                value={newPartner.logo_url}
                onChange={e => setNewPartner({ ...newPartner, logo_url: e.target.value })}
                placeholder="https://... atau upload file"
                className="w-full px-3 py-2 text-sm rounded-lg bg-brand-surface border border-brand-border focus:ring-2 focus:ring-brand-accent outline-none"
              />
              <label className="cursor-pointer shrink-0 px-3 py-2 bg-brand-surface border border-brand-border hover:bg-brand-input text-xs font-semibold rounded-lg flex items-center gap-1 transition-colors">
                <UploadCloudIcon className="w-3.5 h-3.5" />
                {uploadingPartnerLogo ? '...' : 'Upload'}
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={onPartnerLogoUpload}
                  disabled={uploadingPartnerLogo}
                />
              </label>
            </div>
          </div>
        </div>
        <div className="flex justify-end">
          <button
            type="submit"
            className="inline-flex items-center gap-1.5 px-4 py-2 bg-brand-accent text-white rounded-lg text-xs font-bold hover:bg-brand-accent/90 transition-colors"
          >
            <PlusIcon className="w-3.5 h-3.5" />
            Tambah Mitra
          </button>
        </div>
      </form>

      {partners.length > 0 ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
          {partners.map(partner => (
            <div
              key={partner.id}
              className="relative border border-brand-border rounded-xl p-3 bg-brand-surface text-center group flex flex-col items-center justify-between shadow-sm"
            >
              <button
                type="button"
                onClick={() => onDeletePartner(partner.id)}
                className="absolute top-2 right-2 p-1 text-red-500 hover:text-red-700 bg-red-50 rounded-md opacity-0 group-hover:opacity-100 transition-opacity"
                title="Hapus Mitra"
              >
                <TrashIcon className="w-3.5 h-3.5" />
              </button>
              <div className="w-20 h-16 flex items-center justify-center my-2 p-1 bg-gray-50 rounded-lg">
                {partner.logo_url ? (
                  <img
                    src={partner.logo_url}
                    alt={partner.name}
                    className="max-h-full max-w-full object-contain filter grayscale group-hover:grayscale-0 transition-all duration-300"
                    loading="lazy"
                    decoding="async"
                  />
                ) : (
                  <HandshakeIcon className="w-8 h-8 text-gray-300" />
                )}
              </div>
              <span className="font-semibold text-xs text-brand-text-primary mt-1 line-clamp-1">{partner.name}</span>
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center py-8 text-brand-text-secondary border-2 border-dashed border-brand-border rounded-xl">
          <HandshakeIcon className="w-8 h-8 mx-auto mb-2 opacity-40" />
          <p className="text-xs">Belum ada mitra kerjasama yang ditambahkan.</p>
        </div>
      )}
    </div>

    <div className="bg-brand-surface border border-brand-border rounded-2xl p-6 space-y-6">
      <div className="border-b border-brand-border pb-4 flex items-center justify-between">
        <div>
          <h2 className="text-lg font-bold text-brand-text-primary flex items-center gap-2">
            <HelpCircleIcon className="w-5 h-5 text-brand-accent" />
            Section FAQ (Pertanyaan yang Sering Diajukan)
          </h2>
          <p className="text-xs text-brand-text-secondary mt-0.5">
            Daftar tanya-jawab umum untuk mempermudah calon pengantin memahami alur kerja Anda.
          </p>
        </div>
      </div>

      <form onSubmit={onAddFaq} className="bg-brand-input/50 border border-brand-border rounded-xl p-4 space-y-3">
        <span className="text-xs font-bold text-brand-text-primary uppercase tracking-wider block">Tambah Pertanyaan Baru</span>
        <div>
          <label className="block text-xs font-medium text-brand-text-secondary mb-1">Pertanyaan</label>
          <input
            type="text"
            required
            value={newFaq.question}
            onChange={e => setNewFaq({ ...newFaq, question: e.target.value })}
            placeholder="Contoh: Berapa lama waktu penyerahan hasil foto dan video?"
            className="w-full px-3 py-2 text-sm rounded-lg bg-brand-surface border border-brand-border focus:ring-2 focus:ring-brand-accent outline-none"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-brand-text-secondary mb-1">Jawaban</label>
          <textarea
            required
            rows={3}
            value={newFaq.answer}
            onChange={e => setNewFaq({ ...newFaq, answer: e.target.value })}
            placeholder="Contoh: Preview 10 foto terbaik dikirim dalam 3 hari. Full album dan video jadi dalam 3-4 minggu."
            className="w-full px-3 py-2 text-sm rounded-lg bg-brand-surface border border-brand-border focus:ring-2 focus:ring-brand-accent outline-none"
          />
        </div>
        <div className="flex justify-end">
          <button
            type="submit"
            className="inline-flex items-center gap-1.5 px-4 py-2 bg-brand-accent text-white rounded-lg text-xs font-bold hover:bg-brand-accent/90 transition-colors"
          >
            <PlusIcon className="w-3.5 h-3.5" />
            Tambah FAQ
          </button>
        </div>
      </form>

      {faqs.length > 0 ? (
        <div className="space-y-3">
          {faqs.map((faq, idx) => (
            <div key={faq.id} className="border border-brand-border rounded-xl p-4 bg-brand-surface space-y-1 relative group">
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-start gap-2.5">
                  <span className="text-xs font-bold text-brand-accent bg-brand-accent/10 px-2 py-0.5 rounded-full shrink-0">
                    Q{idx + 1}
                  </span>
                  <h4 className="font-bold text-sm text-brand-text-primary">{faq.question}</h4>
                </div>
                <button
                  type="button"
                  onClick={() => onDeleteFaq(faq.id)}
                  className="text-red-500 hover:text-red-700 p-1 rounded hover:bg-red-50 transition-colors shrink-0"
                  title="Hapus Pertanyaan"
                >
                  <TrashIcon className="w-4 h-4" />
                </button>
              </div>
              <p className="text-xs text-brand-text-secondary pl-9 leading-relaxed whitespace-pre-line">{faq.answer}</p>
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center py-8 text-brand-text-secondary border-2 border-dashed border-brand-border rounded-xl">
          <HelpCircleIcon className="w-8 h-8 mx-auto mb-2 opacity-40" />
          <p className="text-xs">Belum ada FAQ yang ditambahkan.</p>
        </div>
      )}
    </div>

    <div className="bg-brand-surface border border-brand-border rounded-2xl p-6 space-y-6">
      <h2 className="text-lg font-bold text-brand-text-primary border-b border-brand-border pb-4">Kontak</h2>
      <div>
        <label className="block text-sm font-medium text-brand-text-secondary mb-1">
          Nomor WhatsApp (dengan kode negara)
        </label>
        <input
          type="text"
          value={whatsappNumber}
          onChange={e => onWhatsappChange(e.target.value)}
          className="w-full max-w-md px-4 py-2 rounded-xl bg-brand-input border border-brand-border focus:ring-2 focus:ring-brand-accent focus:border-transparent outline-none"
          placeholder="Contoh: +6281234567890"
        />
        <p className="text-xs text-brand-text-secondary mt-1">
          Nomor ini akan digunakan untuk tombol direct WA di profil publik.
        </p>
      </div>
    </div>
  </>
);

export default VendorPartnersAndFaqSection;
