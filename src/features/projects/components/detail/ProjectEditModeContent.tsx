import React from 'react';
import { Save as SaveIcon, X as XIcon } from 'lucide-react';
import { Profile } from '../../../../types';
import { EditFormData, ProjectEditSection } from '../../hooks/useProjectEditMode';
import { SectionCard, detailInputCls, detailLabelCls } from './detailShared';

interface ProjectEditModeContentProps {
  editFormData: EditFormData;
  section: ProjectEditSection | null;
  profile: Profile;
  isSaving: boolean;
  onFormChange: (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => void;
  onSubStatusToggle: (name: string, checked: boolean) => void;
  onSave: () => void;
  onCancel: () => void;
}

export const ProjectEditModeContent: React.FC<ProjectEditModeContentProps> = ({
  editFormData,
  section,
  profile,
  isSaving,
  onFormChange,
  onSubStatusToggle,
  onSave,
  onCancel,
}) => {
  return (
    <div className="animate-fade-in">
      <div className="pb-20 space-y-4">
        {section === 'status' && (
          <SectionCard title="Status & Progres Pengerjaan">
            <div className="space-y-4">
              <div>
                <label htmlFor="edit-status" className={detailLabelCls}>Status Acara</label>
                <select id="edit-status" name="status" value={editFormData.status} onChange={onFormChange} className={detailInputCls}>
                  {profile.projectStatusConfig.map(status => (
                    <option key={status.id} value={status.name}>{status.name}</option>
                  ))}
                </select>
              </div>
              {editFormData.customSubStatuses.map(subStatus => (
                <label key={subStatus.name} className="flex items-start gap-2.5 rounded-xl border border-slate-200 bg-[#F8FAFC] p-3">
                  <input
                    type="checkbox"
                    checked={editFormData.activeSubStatuses.includes(subStatus.name)}
                    onChange={event => onSubStatusToggle(subStatus.name, event.target.checked)}
                    className="mt-0.5 h-4 w-4 rounded border-slate-300 text-brand-accent"
                  />
                  <span className="text-sm font-semibold text-[#2A3547]">{subStatus.name}</span>
                </label>
              ))}
              {editFormData.status === 'Dikirim' && (
                <div>
                  <label htmlFor="edit-status-shippingDetails" className={detailLabelCls}>Detail Pengiriman</label>
                  <input id="edit-status-shippingDetails" type="text" name="shippingDetails" value={editFormData.shippingDetails} onChange={onFormChange} className={detailInputCls} />
                </div>
              )}
            </div>
          </SectionCard>
        )}
        {section !== 'status' && (
          <div className="grid grid-cols-1 gap-4">
            <div className="space-y-4">
              {(section === null || section === 'info') && (
                <SectionCard title="Informasi Dasar Acara">
                  <div className={section === 'info' ? 'grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4' : 'space-y-4'}>
                    <div className={section === 'info' ? 'sm:col-span-2' : ''}>
                      <label htmlFor="edit-projectName" className={detailLabelCls}>Nama Acara Pernikahan <span className="text-red-400">*</span></label>
                      <input id="edit-projectName" type="text" name="projectName" value={editFormData.projectName} onChange={onFormChange} className={detailInputCls} placeholder="Contoh: Wedding Xander & Alya" required />
                    </div>
                    <div>
                      <label htmlFor="edit-projectType" className={detailLabelCls}>Jenis Acara Pernikahan <span className="text-red-400">*</span></label>
                      <select id="edit-projectType" name="projectType" value={editFormData.projectType} onChange={onFormChange} className={detailInputCls} required>
                        <option value="" disabled>Pilih Jenis...</option>
                        {profile.projectTypes.map(pt => <option key={pt} value={pt}>{pt}</option>)}
                      </select>
                    </div>
                    <div>
                      <label htmlFor="edit-location" className={detailLabelCls}>Lokasi / Kota</label>
                      <input id="edit-location" type="text" name="location" value={editFormData.location} onChange={onFormChange} className={detailInputCls} placeholder="Contoh: Jakarta" />
                    </div>
                    <div className={section === 'info' ? 'sm:col-span-2' : ''}>
                      <label htmlFor="edit-address" className={detailLabelCls}>Alamat Lengkap / Gedung</label>
                      <textarea id="edit-address" name="address" value={editFormData.address} onChange={onFormChange} className={detailInputCls} placeholder="Contoh: Gedung Mulia, Jl. Gatot Subroto No. 1" rows={section === 'info' ? 2 : 3} />
                    </div>
                    <div className={section === 'info' ? 'sm:col-span-2' : ''}>
                      <label htmlFor="edit-googleMapsLink" className={detailLabelCls}>Link Google Maps</label>
                      <input id="edit-googleMapsLink" type="url" name="googleMapsLink" value={editFormData.googleMapsLink} onChange={onFormChange} className={detailInputCls} placeholder="https://maps.google.com/..." />
                      <p className="mt-1 text-[11px] text-[#5A6A85]">Tempel tautan lokasi dari Google Maps.</p>
                    </div>
                  </div>
                </SectionCard>
              )}

              {(section === null || section === 'info') && (
                <SectionCard title="Jadwal & Detail">
                  <div className="space-y-3 sm:space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label htmlFor="edit-date" className={detailLabelCls}>Tanggal Acara <span className="text-red-400">*</span></label>
                        <input id="edit-date" type="date" name="date" value={editFormData.date} onChange={onFormChange} className={detailInputCls} required />
                      </div>
                      <div>
                        <label htmlFor="edit-deadlineDate" className={detailLabelCls}>Deadline</label>
                        <input id="edit-deadlineDate" type="date" name="deadlineDate" value={editFormData.deadlineDate} onChange={onFormChange} className={detailInputCls} />
                      </div>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label htmlFor="edit-startTime" className={detailLabelCls}>Waktu Mulai</label>
                        <input id="edit-startTime" type="time" name="startTime" value={editFormData.startTime} onChange={onFormChange} className={detailInputCls} />
                      </div>
                      <div>
                        <label htmlFor="edit-endTime" className={detailLabelCls}>Waktu Selesai</label>
                        <input id="edit-endTime" type="time" name="endTime" value={editFormData.endTime} onChange={onFormChange} className={detailInputCls} />
                      </div>
                    </div>
                    {editFormData.status === 'Dikirim' && (
                      <div>
                        <label htmlFor="edit-shippingDetails" className={detailLabelCls}>Detail Pengiriman</label>
                        <input id="edit-shippingDetails" type="text" name="shippingDetails" value={editFormData.shippingDetails} onChange={onFormChange} className={detailInputCls} placeholder="Informasi pengiriman hasil ke pengantin" />
                      </div>
                    )}
                  </div>
                </SectionCard>
              )}

              {(section === null || section === 'files') && (
                <SectionCard title="File & Tautan Penting">
                  <div className="space-y-4">
                    <div>
                      <label htmlFor="edit-driveLink" className={detailLabelCls}>Link Brief / Moodboard (Internal)</label>
                      <input id="edit-driveLink" type="url" name="driveLink" value={editFormData.driveLink} onChange={onFormChange} className={detailInputCls} placeholder="https://..." />
                    </div>
                    <div>
                      <label htmlFor="edit-clientDriveLink" className={detailLabelCls}>Link File dari Pengantin</label>
                      <input id="edit-clientDriveLink" type="url" name="clientDriveLink" value={editFormData.clientDriveLink} onChange={onFormChange} className={detailInputCls} placeholder="https://drive.google.com/..." />
                    </div>
                    <div>
                      <label htmlFor="edit-finalDriveLink" className={detailLabelCls}>Link File Jadi (untuk Pengantin)</label>
                      <input id="edit-finalDriveLink" type="url" name="finalDriveLink" value={editFormData.finalDriveLink} onChange={onFormChange} className={detailInputCls} placeholder="https://drive.google.com/..." />
                    </div>
                  </div>
                </SectionCard>
              )}

              {(section === null || section === 'notes') && (
                <SectionCard title="Catatan Khusus">
                  <label htmlFor="edit-notes" className={detailLabelCls}>Catatan Acara</label>
                  <textarea id="edit-notes" name="notes" value={editFormData.notes} onChange={onFormChange} className={detailInputCls} placeholder="Catatan penting terkait acara ini..." rows={5} />
                </SectionCard>
              )}
            </div>
          </div>
        )}
      </div>

      <div className="sticky bottom-0 left-0 right-0 z-50 flex items-center gap-2.5 sm:gap-3 px-3 sm:px-4 py-3 bg-white/95 backdrop-blur-md border-t border-slate-200 shadow-[0_-4px_12px_rgba(0,0,0,0.05)]">
        <p className="flex-1 text-xs text-[#5A6A85] hidden sm:block truncate">
          <span className="font-bold text-amber-600">{section ? 'Edit Bagian Aktif' : 'Mode Edit Aktif'}</span> — Perubahan belum disimpan
        </p>
        <button
          type="button"
          onClick={onCancel}
          disabled={isSaving}
          className="flex-1 sm:flex-none inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-slate-200 bg-[#F8FAFC] text-[#5A6A85] text-xs sm:text-sm font-bold hover:text-[#2A3547] transition-all active:scale-95 disabled:opacity-50"
        >
          <XIcon className="w-4 h-4" />
          Batal
        </button>
        <button
          type="button"
          onClick={onSave}
          disabled={isSaving}
          className="flex-1 sm:flex-none inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-brand-accent text-white text-xs sm:text-sm font-bold hover:bg-brand-accent-hover transition-all active:scale-95 disabled:opacity-60 disabled:cursor-not-allowed shadow-md shadow-brand-accent/25"
        >
          {isSaving ? (
            <>
              <svg className="w-4 h-4 animate-spin flex-shrink-0" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
              </svg>
              Menyimpan...
            </>
          ) : (
            <>
              <SaveIcon className="w-4 h-4 flex-shrink-0" />
              {section ? 'Update Bagian' : 'Simpan Perubahan'}
            </>
          )}
        </button>
      </div>
    </div>
  );
};
