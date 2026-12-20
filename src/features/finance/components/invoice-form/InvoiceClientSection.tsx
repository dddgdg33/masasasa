import React from 'react';
import { User } from 'lucide-react';
import { Client } from '../../../../types';
import { InvoiceFormData } from '../../types/invoiceForm';

interface InvoiceClientSectionProps {
  formData: InvoiceFormData;
  clients: Client[];
  isEditMode: boolean;
  onFieldChange: <K extends keyof InvoiceFormData>(field: K, value: InvoiceFormData[K]) => void;
  onClientSelect: (clientId: string) => void;
}

export const InvoiceClientSection: React.FC<InvoiceClientSectionProps> = ({
  formData,
  clients,
  isEditMode,
  onFieldChange,
  onClientSelect,
}) => (
  <div className="bg-brand-surface rounded-2xl p-4 sm:p-5 border border-brand-border space-y-4">
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-brand-border pb-3">
      <div className="flex items-center gap-2">
        <User className="w-4 h-4 text-brand-accent shrink-0" />
        <h4 className="text-sm font-bold text-brand-text-primary">
          Informasi Pengantin / Pembayar
        </h4>
      </div>

      {/* Toggle Existing vs New Client */}
      {!isEditMode && (
        <div className="inline-flex p-0.5 rounded-xl bg-brand-bg border border-brand-border self-start">
          <button
            type="button"
            onClick={() => onFieldChange('isNewClient', false)}
            className={`px-3 py-1 text-xs font-bold rounded-lg transition-all ${
              !formData.isNewClient
                ? 'bg-brand-surface text-brand-accent shadow-sm'
                : 'text-brand-text-secondary hover:text-brand-text-primary'
            }`}
          >
            Pilih Pengantin Terdaftar
          </button>
          <button
            type="button"
            onClick={() => onFieldChange('isNewClient', true)}
            className={`px-3 py-1 text-xs font-bold rounded-lg transition-all ${
              formData.isNewClient
                ? 'bg-brand-surface text-brand-accent shadow-sm'
                : 'text-brand-text-secondary hover:text-brand-text-primary'
            }`}
          >
            + Pengantin Baru
          </button>
        </div>
      )}
    </div>

    {!formData.isNewClient ? (
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="space-y-1.5 sm:col-span-2">
          <label className="text-xs font-semibold text-brand-text-secondary">
            Nama Pengantin Terdaftar <span className="text-red-400">*</span>
          </label>
          <select
            value={formData.clientId}
            onChange={(e) => onClientSelect(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-xl border border-brand-border bg-brand-surface text-brand-text-primary text-xs focus:outline-none focus:ring-2 focus:ring-brand-accent/40 font-medium"
            required
          >
            <option value="">-- Pilih Pengantin --</option>
            {clients.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </div>

        {formData.clientId && (
          <>
            <div className="space-y-1">
              <span className="text-[11px] font-semibold text-brand-text-secondary">No. Telepon / WhatsApp:</span>
              <p className="text-xs font-bold text-brand-text-primary">{formData.clientPhone || '-'}</p>
            </div>
            <div className="space-y-1">
              <span className="text-[11px] font-semibold text-brand-text-secondary">Email:</span>
              <p className="text-xs font-bold text-brand-text-primary">{formData.clientEmail || '-'}</p>
            </div>
            {formData.clientAddress && (
              <div className="space-y-1 sm:col-span-2">
                <span className="text-[11px] font-semibold text-brand-text-secondary">Alamat:</span>
                <p className="text-xs font-medium text-brand-text-primary">{formData.clientAddress}</p>
              </div>
            )}
          </>
        )}
      </div>
    ) : (
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
        <div className="space-y-1.5 sm:col-span-2">
          <label className="text-xs font-semibold text-brand-text-secondary">
            Nama Lengkap Pengantin <span className="text-red-400">*</span>
          </label>
          <input
            type="text"
            value={formData.clientName}
            onChange={(e) => onFieldChange('clientName', e.target.value)}
            placeholder="Contoh: Sarah & Dimas"
            className="w-full px-3.5 py-2.5 rounded-xl border border-brand-border bg-brand-surface text-brand-text-primary text-xs focus:outline-none focus:ring-2 focus:ring-brand-accent/40 font-medium"
            required
          />
        </div>

        <div className="space-y-1.5">
          <label className="text-xs font-semibold text-brand-text-secondary">
            No. WhatsApp / HP
          </label>
          <input
            type="text"
            value={formData.clientPhone}
            onChange={(e) => onFieldChange('clientPhone', e.target.value)}
            placeholder="08123456789"
            className="w-full px-3.5 py-2.5 rounded-xl border border-brand-border bg-brand-surface text-brand-text-primary text-xs focus:outline-none focus:ring-2 focus:ring-brand-accent/40 font-medium"
          />
        </div>

        <div className="space-y-1.5">
          <label className="text-xs font-semibold text-brand-text-secondary">
            Email
          </label>
          <input
            type="email"
            value={formData.clientEmail}
            onChange={(e) => onFieldChange('clientEmail', e.target.value)}
            placeholder="pengantin@example.com"
            className="w-full px-3.5 py-2.5 rounded-xl border border-brand-border bg-brand-surface text-brand-text-primary text-xs focus:outline-none focus:ring-2 focus:ring-brand-accent/40 font-medium"
          />
        </div>

        <div className="space-y-1.5 sm:col-span-2">
          <label className="text-xs font-semibold text-brand-text-secondary">
            Alamat Pengantin
          </label>
          <input
            type="text"
            value={formData.clientAddress}
            onChange={(e) => onFieldChange('clientAddress', e.target.value)}
            placeholder="Alamat domisili / pengiriman album"
            className="w-full px-3.5 py-2.5 rounded-xl border border-brand-border bg-brand-surface text-brand-text-primary text-xs focus:outline-none focus:ring-2 focus:ring-brand-accent/40 font-medium"
          />
        </div>
      </div>
    )}
  </div>
);
