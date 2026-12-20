import React from 'react';
import { FileText } from 'lucide-react';
import { InvoiceFormData } from '../../types/invoiceForm';

const PROJECT_TYPES = [
  'Wedding',
  'Pre-Wedding',
  'Engagement',
  'Akad Saja',
  'Resepsi Saja',
  'Event & Party',
  'Birthday',
  'Wisuda',
  'Corporate',
  'Portrait & Studio',
  'Commercial / Brand',
  'Lainnya',
];

interface InvoiceEventInfoSectionProps {
  formData: InvoiceFormData;
  onFieldChange: <K extends keyof InvoiceFormData>(field: K, value: InvoiceFormData[K]) => void;
}

export const InvoiceEventInfoSection: React.FC<InvoiceEventInfoSectionProps> = ({
  formData,
  onFieldChange,
}) => (
  <div className="bg-brand-surface rounded-2xl p-4 sm:p-5 border border-brand-border space-y-4">
    <div className="flex items-center gap-2 border-b border-brand-border pb-3">
      <FileText className="w-4 h-4 text-brand-accent shrink-0" />
      <h4 className="text-sm font-bold text-brand-text-primary">
        Informasi Acara & Tanggal
      </h4>
    </div>

    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
      <div className="space-y-1.5 sm:col-span-2">
        <label className="text-xs font-semibold text-brand-text-secondary">
          Judul Invoice / Nama Acara <span className="text-red-400">*</span>
        </label>
        <input
          type="text"
          value={formData.title}
          onChange={(e) => onFieldChange('title', e.target.value)}
          placeholder="Contoh: Wedding Sarah & Dimas (atau Liputan Dokumentasi)"
          className="w-full px-3.5 py-2.5 rounded-xl border border-brand-border bg-brand-surface text-brand-text-primary text-xs focus:outline-none focus:ring-2 focus:ring-brand-accent/40 font-medium"
          required
        />
      </div>

      <div className="space-y-1.5">
        <label className="text-xs font-semibold text-brand-text-secondary">
          Tipe Layanan
        </label>
        <select
          value={formData.projectType}
          onChange={(e) => onFieldChange('projectType', e.target.value)}
          className="w-full px-3.5 py-2.5 rounded-xl border border-brand-border bg-brand-surface text-brand-text-primary text-xs focus:outline-none focus:ring-2 focus:ring-brand-accent/40 font-medium"
        >
          {PROJECT_TYPES.map((type) => (
            <option key={type} value={type}>
              {type}
            </option>
          ))}
        </select>
      </div>

      <div className="space-y-1.5">
        <label className="text-xs font-semibold text-brand-text-secondary">
          Nomor Invoice
        </label>
        <input
          type="text"
          value={formData.invoiceNumber || 'Otomatis di-generate sistem'}
          disabled
          className="w-full px-3.5 py-2.5 rounded-xl border border-brand-border bg-brand-bg text-brand-text-secondary text-xs font-mono"
        />
      </div>

      <div className="space-y-1.5">
        <label className="text-xs font-semibold text-brand-text-secondary">
          Tanggal Terbit Invoice <span className="text-red-400">*</span>
        </label>
        <div className="relative">
          <input
            type="date"
            value={formData.invoiceDate}
            onChange={(e) => onFieldChange('invoiceDate', e.target.value)}
            disabled={!!formData.id}
            className="w-full px-3.5 py-2.5 rounded-xl border border-brand-border bg-brand-surface text-brand-text-primary text-xs focus:outline-none focus:ring-2 focus:ring-brand-accent/40 font-medium disabled:cursor-not-allowed disabled:bg-brand-bg disabled:text-brand-text-secondary"
            required
          />
        </div>
      </div>

      <div className="space-y-1.5">
        <label className="text-xs font-semibold text-brand-text-secondary">
          Tanggal Acara / Jatuh Tempo
        </label>
        <div className="relative">
          <input
            type="date"
            value={formData.eventDate}
            onChange={(e) => onFieldChange('eventDate', e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-xl border border-brand-border bg-brand-surface text-brand-text-primary text-xs focus:outline-none focus:ring-2 focus:ring-brand-accent/40 font-medium"
          />
        </div>
      </div>

      <div className="space-y-1.5">
        <label className="text-xs font-semibold text-brand-text-secondary">
          Lokasi / Venue Acara
        </label>
        <input
          type="text"
          value={formData.location}
          onChange={(e) => onFieldChange('location', e.target.value)}
          placeholder="Contoh: Hotel Mulia Senayan / Gedung Graha Sabha"
          className="w-full px-3.5 py-2.5 rounded-xl border border-brand-border bg-brand-surface text-brand-text-primary text-xs focus:outline-none focus:ring-2 focus:ring-brand-accent/40 font-medium"
        />
      </div>

      <div className="space-y-1.5">
        <label className="text-xs font-semibold text-brand-text-secondary">
          Detail Alamat / Kota
        </label>
        <input
          type="text"
          value={formData.address}
          onChange={(e) => onFieldChange('address', e.target.value)}
          placeholder="Jl. Gatot Subroto No. 1, Jakarta"
          className="w-full px-3.5 py-2.5 rounded-xl border border-brand-border bg-brand-surface text-brand-text-primary text-xs focus:outline-none focus:ring-2 focus:ring-brand-accent/40 font-medium"
        />
      </div>
    </div>
  </div>
);
