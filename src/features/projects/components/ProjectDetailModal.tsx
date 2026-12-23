import React, { useState } from 'react';
import { Card, Client, FinancialPocket, Package, Profile, Project, Transaction } from '../../../types';
import { MessageCircle, PencilIcon, Save as SaveIcon, SendIcon, Share2Icon } from 'lucide-react';
import { updateProject as updateProjectInDb } from '../../../services/projects';
import { getProgressForStatus } from '../utils/projectHelpers';
import { EditFormData, ProjectEditSection } from '../hooks/useProjectEditMode';
import { getPackageTerms } from '../../packages/packageTerms';
import PackageTermsDisplay from '../../packages/components/PackageTermsDisplay';
import WorkflowDisplay from '../../packages/components/WorkflowDisplay';
import { getWorkflows } from '../../packages/workflows';
import { useChatTemplates } from '../../../hooks/useChatTemplates';
import Modal from '../../../shared/ui/Modal';
import { generateWhatsAppLink } from '../../../utils/whatsapp';
import { useProjectMeetings } from '../hooks/useProjectMeetings';
import {
  DOCUMENTATION_REMINDER_TEMPLATE,
  DOCUMENTATION_REMINDER_TITLE,
  SectionCard,
  SectionHeading,
} from './detail/detailShared';
import { ProjectMeetingsSection } from './detail/ProjectMeetingsSection';
import { ProjectTeamSection } from './detail/ProjectTeamSection';
import { ProjectFilesSection } from './detail/ProjectFilesSection';
import { ProjectEditModeContent } from './detail/ProjectEditModeContent';

interface ProjectDetailModalProps {
  selectedProject: Project | null;
  setSelectedProject: React.Dispatch<React.SetStateAction<Project | null>>;
  clients: Client[];
  profile: Profile;
  showNotification: (message: string) => void;
  setProjects: React.Dispatch<React.SetStateAction<Project[]>>;
  onClose: () => void;
  /** @deprecated retained for compatibility with project page callers */
  handleOpenForm: (mode: 'edit', project: Project) => void;
  handleProjectDelete: (projectId: string) => void;
  handleOpenBriefingModal: () => void;
  packages: Package[];
  transactions: Transaction[];
  paymentInvoiceProjects?: Project[];
  cards: Card[];
  pockets: FinancialPocket[];
  setTransactions: React.Dispatch<React.SetStateAction<Transaction[]>>;
  setCards: React.Dispatch<React.SetStateAction<Card[]>>;
  setPockets: React.Dispatch<React.SetStateAction<FinancialPocket[]>>;
  onOpenSharePreview: (data: { title: string; message: string; phone?: string | null }) => void;
  onNavigateToClient?: (clientId: string) => void;
  isEditing: boolean;
  isSaving: boolean;
  editFormData: EditFormData | null;
  onEnterEditMode: (project: Project) => void;
  onCancelEditMode: () => void;
  onEditFormChange: (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => void;
  onEditSubStatusToggle: (name: string, checked: boolean) => void;
  onSaveEdit: (section?: ProjectEditSection) => void;
  sectionEditingEnabled?: boolean;
}

const SECTION_TABS = [
  { id: 'info', label: 'Info & Status' },
  { id: 'meetings', label: 'Meeting' },
  { id: 'team', label: 'Tim' },
  { id: 'terms', label: 'Syarat & Ketentuan' },
  { id: 'workflow', label: 'Workflow' },
  { id: 'files', label: 'File & Link' },
] as const;

type SectionTabId = (typeof SECTION_TABS)[number]['id'];

const InfoRow: React.FC<{ label: string; children?: React.ReactNode }> = ({ label, children }) => (
  <div className="flex flex-col gap-0.5 px-4 py-3 sm:flex-row sm:items-baseline sm:justify-between sm:gap-6">
    <dt className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">{label}</dt>
    <dd className="min-w-0 break-words text-sm font-semibold text-[#2A3547] sm:text-right">
      {children || <span className="font-normal text-slate-400">Belum diisi</span>}
    </dd>
  </div>
);

const ProjectDetailModal: React.FC<ProjectDetailModalProps> = ({
  selectedProject,
  setSelectedProject,
  clients,
  profile,
  showNotification,
  setProjects,
  handleOpenBriefingModal,
  packages,
  cards,
  pockets,
  setTransactions,
  setCards,
  setPockets,
  onOpenSharePreview,
  isEditing,
  isSaving,
  editFormData,
  onEnterEditMode,
  onCancelEditMode,
  onEditFormChange,
  onSaveEdit,
  onEditSubStatusToggle,
  sectionEditingEnabled = false,
}) => {
  const chatTemplates = useChatTemplates(profile);
  const [isDocumentationReminderOpen, setIsDocumentationReminderOpen] = useState(false);
  const [documentationReminderDraft, setDocumentationReminderDraft] = useState(DOCUMENTATION_REMINDER_TEMPLATE);
  const [isEditingFinalLink, setIsEditingFinalLink] = useState(false);
  const [editingSection, setEditingSection] = useState<ProjectEditSection | null>(null);
  const [tempFinalLink, setTempFinalLink] = useState('');
  const [mobileSectionTab, setMobileSectionTab] = useState<SectionTabId>('info');

  const meetings = useProjectMeetings({
    selectedProject,
    clients,
    profile,
    showNotification,
    onOpenSharePreview,
  });

  const startSectionEdit = (section: ProjectEditSection) => {
    setEditingSection(section);
    onEnterEditMode(selectedProject!);
  };

  const sectionEditButton = (section: ProjectEditSection) =>
    sectionEditingEnabled ? (
      <button
        type="button"
        onClick={() => startSectionEdit(section)}
        className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-[11px] font-bold text-[#5D6B82] transition-colors hover:border-brand-accent/40 hover:text-brand-accent"
        aria-label={`Edit ${section === 'info' ? 'informasi utama' : section === 'status' ? 'status acara' : section === 'notes' ? 'catatan khusus' : 'file dan tautan'}`}
      >
        <PencilIcon className="h-3.5 w-3.5" />
        Edit
      </button>
    ) : null;

  const formatDateFull = (d: string) =>
    d ? new Date(d).toLocaleDateString('id-ID', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' }) : 'N/A';

  const handleShareDocumentationReminder = () => {
    if (!selectedProject) return;
    const client = clients.find(item => item.id === selectedProject.clientId);
    const phone = client?.whatsapp || client?.phone;
    if (!phone) {
      showNotification('Nomor WhatsApp pengantin tidak ditemukan.');
      return;
    }
    const whatsappWindow = window.open(generateWhatsAppLink(phone, documentationReminderDraft), '_blank');
    if (whatsappWindow) whatsappWindow.opener = null;
    else showNotification('WhatsApp tidak dapat dibuka. Periksa pengaturan popup browser.');
  };

  const handleSaveDocumentationReminder = async () => {
    try {
      const existingTemplate = chatTemplates.templates.find(template => template.title === DOCUMENTATION_REMINDER_TITLE);
      if (existingTemplate) {
        await chatTemplates.updateTemplate(existingTemplate.id, { template: documentationReminderDraft });
      } else {
        await chatTemplates.addTemplate({ title: DOCUMENTATION_REMINDER_TITLE, template: documentationReminderDraft });
      }
      showNotification('Chat template pengingat dokumentasi berhasil disimpan.');
      setIsDocumentationReminderOpen(false);
    } catch (error) {
      showNotification(error instanceof Error ? `Gagal menyimpan template: ${error.message}` : 'Gagal menyimpan chat template.');
    }
  };

  const handleStatusUpdate = async (newStatus: string) => {
    if (!selectedProject) return;
    const nextProgress = getProgressForStatus(newStatus, profile.projectStatusConfig);
    const statusConfig = profile.projectStatusConfig.find(s => s.name === newStatus);
    try {
      const updated: Project = {
        ...selectedProject,
        status: newStatus,
        progress: nextProgress,
        activeSubStatuses: [],
        customSubStatuses: statusConfig?.subStatuses || [],
      };
      await updateProjectInDb(selectedProject.id, {
        status: newStatus,
        progress: nextProgress,
        activeSubStatuses: [],
        customSubStatuses: statusConfig?.subStatuses || [],
      });
      setProjects(prev => prev.map(p => (p.id === selectedProject.id ? updated : p)));
      setSelectedProject(updated);
      showNotification(`Status diubah ke "${newStatus}"`);
    } catch {
      showNotification('Gagal memperbarui status. Coba lagi.');
    }
  };

  const handleSubStatusToggle = async (subName: string, checked: boolean) => {
    if (!selectedProject) return;
    const nextActive = checked
      ? [...(selectedProject.activeSubStatuses || []), subName]
      : (selectedProject.activeSubStatuses || []).filter(s => s !== subName);
    try {
      const updated: Project = { ...selectedProject, activeSubStatuses: nextActive };
      await updateProjectInDb(selectedProject.id, { activeSubStatuses: nextActive });
      setProjects(prev => prev.map(p => (p.id === selectedProject.id ? updated : p)));
      setSelectedProject(updated);
    } catch {
      showNotification('Gagal memperbarui tahapan.');
    }
  };

  const handleSaveFinalLink = async () => {
    if (!selectedProject) return;
    try {
      const updated: Project = { ...selectedProject, finalDriveLink: tempFinalLink };
      await updateProjectInDb(selectedProject.id, { finalDriveLink: tempFinalLink });
      setProjects(prev => prev.map(p => (p.id === selectedProject.id ? updated : p)));
      setSelectedProject(updated);
      setIsEditingFinalLink(false);
      showNotification('Link File Jadi berhasil diperbarui.');
    } catch {
      showNotification('Gagal memperbarui link.');
    }
  };

  const handleSendFinalLink = () => {
    if (!selectedProject?.finalDriveLink) {
      showNotification('Link File Jadi belum tersedia.');
      return;
    }
    const client = clients.find(c => c.id === selectedProject.clientId);
    const phone = client?.whatsapp || client?.phone;
    if (!phone) {
      showNotification('Nomor WhatsApp pengantin tidak ditemukan.');
      return;
    }
    const template =
      profile.chatTemplates?.find(t => t.title.toLowerCase().includes('link'))?.template ||
      `Halo Kak {clientName},\n\nTerima kasih telah mempercayakan acara {projectName} kepada kami.\nBerikut link file hasil dokumentasi:\n{finalDriveLink}\n\nSemoga suka!`;
    const message = template
      .replace(/{clientName}/g, selectedProject.clientName)
      .replace(/{projectName}/g, selectedProject.projectName)
      .replace(/{finalDriveLink}/g, selectedProject.finalDriveLink);
    onOpenSharePreview({ title: `Bagikan Link File Jadi: ${selectedProject.projectName}`, message, phone });
  };

  if (!selectedProject) return null;

  const allSubStatuses =
    selectedProject.customSubStatuses ||
    profile.projectStatusConfig.find(s => s.name === selectedProject.status)?.subStatuses ||
    [];
  const eventDateParts = selectedProject.date?.match(/^(\d{4})-(\d{2})-(\d{2})/);
  const eventDayUtc = eventDateParts
    ? Date.UTC(Number(eventDateParts[1]), Number(eventDateParts[2]) - 1, Number(eventDateParts[3]))
    : null;
  const today = new Date();
  const todayUtc = Date.UTC(today.getFullYear(), today.getMonth(), today.getDate());
  const overdueDays = eventDayUtc === null ? 0 : Math.floor((todayUtc - eventDayUtc) / 86400000);
  const isActionableOverdue = overdueDays > 0 && !/selesai|dibatalkan/i.test(selectedProject.status);

  const pkg = packages.find(p => p.id === selectedProject.packageId) ?? null;
  const packageTerms = getPackageTerms(profile.publicPageConfig?.packageTerms);
  const workflows = getWorkflows(profile.publicPageConfig);
  const savedMeetingKind = meetings.justSavedMeetingKind;
  const savedMeetingDraft = savedMeetingKind ? meetings.meetingDrafts[savedMeetingKind] : null;
  const savedMeetingTitle = savedMeetingKind === 'zoom' ? 'Meeting Online' : 'Meeting Offline';

  return (
    <div className="flex flex-col h-full -mt-1">
      <div
        className="relative mb-3 sm:mb-4 overflow-hidden rounded-xl border border-slate-200/40 bg-cover bg-center shadow-md sm:rounded-2xl"
        style={profile.publicPageConfig?.backgroundImages?.eventDetail ? { backgroundImage: `url(${profile.publicPageConfig.backgroundImages.eventDetail})` } : undefined}
      >
        <div className="absolute inset-0 bg-gradient-to-b from-slate-900/75 via-slate-900/65 to-slate-900/85" />
        <div className="relative p-3.5 sm:p-5">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="min-w-0">
              <h2 className="break-words text-base font-black leading-snug text-white sm:text-2xl">
                {selectedProject.projectName}
              </h2>
              {selectedProject.clientName && !selectedProject.projectName.toLocaleLowerCase().startsWith(selectedProject.clientName.toLocaleLowerCase()) && (
                <p className="mt-0.5 truncate text-xs font-semibold text-slate-200 sm:text-sm">
                  Pengantin: {selectedProject.clientName}
                </p>
              )}
            </div>

            {!isEditing ? (
              <div className="flex flex-shrink-0 flex-wrap items-center gap-1.5 sm:gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setDocumentationReminderDraft(DOCUMENTATION_REMINDER_TEMPLATE);
                    setIsDocumentationReminderOpen(true);
                  }}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-white/30 bg-white/15 px-2.5 py-1.5 text-[11px] font-bold text-white transition-all hover:bg-white/25 active:scale-95 sm:px-3 sm:py-2 sm:text-xs"
                  title="Chat Template Pengingat Dokumentasi"
                >
                  <MessageCircle className="h-3.5 w-3.5 flex-shrink-0" />
                  <span>Chat Template</span>
                </button>
                <button
                  onClick={handleOpenBriefingModal}
                  className="inline-flex flex-shrink-0 items-center gap-1 rounded-xl border border-emerald-700 bg-emerald-600 px-2.5 py-1.5 text-[11px] font-bold text-white transition-all active:scale-95 sm:py-2 sm:text-xs"
                  title="Briefing Tim"
                >
                  <Share2Icon className="h-3.5 w-3.5 flex-shrink-0" />
                  <span className="hidden sm:inline">Briefing</span>
                </button>
              </div>
            ) : (
              <span className="inline-flex flex-shrink-0 items-center gap-1.5 rounded-xl border border-orange-600 bg-orange-600 px-2.5 py-1.5 text-[11px] font-bold text-white sm:text-xs">
                <PencilIcon className="h-3.5 w-3.5 flex-shrink-0" />
                Mode Edit
              </span>
            )}
          </div>
        </div>
      </div>

      <Modal
        isOpen={isDocumentationReminderOpen}
        onClose={() => setIsDocumentationReminderOpen(false)}
        title={DOCUMENTATION_REMINDER_TITLE}
        size="lg"
        footer={(
          <div className="flex w-full flex-col-reverse gap-2 sm:w-auto sm:flex-row">
            <button
              type="button"
              onClick={handleSaveDocumentationReminder}
              disabled={chatTemplates.loading}
              className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-brand-border bg-brand-surface px-4 py-2 text-sm font-bold text-brand-text-primary transition-colors hover:bg-brand-input disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
            >
              <SaveIcon className="h-4 w-4" />
              Simpan Chat Template
            </button>
            <button
              type="button"
              onClick={handleShareDocumentationReminder}
              className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-2 text-sm font-bold text-white transition-colors hover:bg-emerald-700 sm:w-auto"
            >
              <SendIcon className="h-4 w-4" />
              Bagikan via WhatsApp
            </button>
          </div>
        )}
      >
        <label htmlFor="documentation-reminder-message" className="mb-2 block text-sm font-bold text-brand-text-primary">
          Pesan untuk pengantin
        </label>
        <textarea
          id="documentation-reminder-message"
          value={documentationReminderDraft}
          onChange={event => setDocumentationReminderDraft(event.target.value)}
          rows={18}
          className="w-full resize-y rounded-xl border border-brand-border bg-brand-input p-3 text-sm leading-relaxed text-brand-text-primary focus:border-brand-accent focus:outline-none focus:ring-2 focus:ring-brand-accent/30"
        />
      </Modal>

      {savedMeetingKind && savedMeetingDraft && (
        <Modal
          isOpen
          onClose={meetings.dismissSavedMeeting}
          title="Jadwal Meeting Tersimpan"
          size="sm"
          footer={(
            <div className="flex w-full flex-col-reverse gap-2 sm:w-auto sm:flex-row">
              <button
                type="button"
                onClick={meetings.dismissSavedMeeting}
                className="inline-flex min-h-11 items-center justify-center rounded-xl border border-brand-border bg-brand-surface px-4 py-2 text-sm font-bold text-brand-text-primary transition-colors hover:bg-brand-input"
              >
                Selesai
              </button>
              <button
                type="button"
                onClick={() => {
                  meetings.handleShareMeeting(savedMeetingKind);
                  meetings.dismissSavedMeeting();
                }}
                className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-[#25D366] px-4 py-2 text-sm font-bold text-white transition-colors hover:bg-[#1EBA59]"
              >
                <SendIcon className="h-4 w-4" />
                Bagikan via WhatsApp
              </button>
            </div>
          )}
        >
          <div className="space-y-3 text-sm">
            <p className="font-bold text-brand-text-primary">{savedMeetingTitle} untuk {selectedProject.clientName}</p>
            <dl className="space-y-2 rounded-xl bg-brand-bg p-3 text-xs">
              <div className="flex justify-between gap-3">
                <dt className="text-brand-text-secondary">Jadwal</dt>
                <dd className="text-right font-semibold text-brand-text-primary">
                  {savedMeetingDraft.scheduledAt
                    ? new Date(savedMeetingDraft.scheduledAt).toLocaleString('id-ID', { dateStyle: 'long', timeStyle: 'short' })
                    : '-'}
                </dd>
              </div>
              {savedMeetingDraft.location.trim() && (
                <div className="flex justify-between gap-3">
                  <dt className="text-brand-text-secondary">Lokasi</dt>
                  <dd className="text-right font-semibold text-brand-text-primary">{savedMeetingDraft.location.trim()}</dd>
                </div>
              )}
              {savedMeetingKind === 'zoom' && savedMeetingDraft.zoomUrl.trim() && (
                <div className="flex justify-between gap-3">
                  <dt className="text-brand-text-secondary">Link</dt>
                  <dd className="max-w-[60%] truncate text-right font-semibold text-brand-accent">{savedMeetingDraft.zoomUrl.trim()}</dd>
                </div>
              )}
              {savedMeetingDraft.resultNotes.trim() && (
                <div>
                  <dt className="text-brand-text-secondary">Catatan</dt>
                  <dd className="mt-1 whitespace-pre-line font-medium text-brand-text-primary">{savedMeetingDraft.resultNotes.trim()}</dd>
                </div>
              )}
            </dl>
            <p className="text-xs text-brand-text-secondary">Jadwal sudah tersimpan di kalender. Bagikan detailnya ke pengantin sekarang?</p>
          </div>
        </Modal>
      )}

      {isEditing && editFormData && (
        <ProjectEditModeContent
          editFormData={editFormData}
          section={editingSection}
          profile={profile}
          isSaving={isSaving}
          onFormChange={onEditFormChange}
          onSubStatusToggle={onEditSubStatusToggle}
          onSave={() => onSaveEdit(editingSection || undefined)}
          onCancel={onCancelEditMode}
        />
      )}

      {!isEditing && (
        <div className="space-y-4 sm:space-y-6 pb-6 animate-fade-in">
          <div className="sticky top-0 z-20 -mx-1 px-1 py-1.5 bg-white/95 backdrop-blur-md border-b border-slate-200">
            <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-hide">
              {SECTION_TABS.map(tab => {
                const active = mobileSectionTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setMobileSectionTab(tab.id)}
                    className={`flex min-h-10 flex-shrink-0 items-center justify-center whitespace-nowrap rounded-xl px-3 py-1.5 text-center text-[10px] sm:text-xs font-bold border transition-all ${
                      active
                        ? 'bg-brand-accent text-white border-brand-accent shadow-xs'
                        : 'bg-[#F8FAFC] text-[#5A6A85] border-slate-200 hover:text-[#2A3547] hover:bg-slate-100'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>
          </div>

          {mobileSectionTab === 'info' && (
            <>
              {isActionableOverdue && (
                <div role="status" className="mb-4 flex flex-col gap-3 rounded-xl border border-amber-300 bg-amber-50 p-3 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <p className="text-sm font-bold text-amber-900">Lewat {overdueDays} hari · perlu diperbarui</p>
                    <p className="mt-0.5 text-xs text-amber-800">Tanggal acara sudah lewat. Periksa status acara sebelum menandai selesai.</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => startSectionEdit('status')}
                    className="min-h-10 shrink-0 rounded-lg bg-amber-700 px-3 py-2 text-xs font-bold text-white hover:bg-amber-800"
                  >
                    Perbarui status
                  </button>
                </div>
              )}

              <section>
                <SectionHeading title="Informasi Utama" action={sectionEditButton('info')} />
                <div className="overflow-hidden rounded-2xl border border-slate-200/70 bg-white">
                  <dl className="divide-y divide-slate-100">
                    <InfoRow label="Pengantin">{selectedProject.clientName}</InfoRow>
                    <InfoRow label="Lokasi / Kota">{selectedProject.location}</InfoRow>
                    <InfoRow label="Tanggal Acara">{formatDateFull(selectedProject.date)}</InfoRow>
                    {(selectedProject.startTime || selectedProject.endTime) && (
                      <InfoRow label="Waktu">
                        {[selectedProject.startTime, selectedProject.endTime].filter(Boolean).join(' - ')}
                      </InfoRow>
                    )}
                    {selectedProject.address && (
                      <InfoRow label="Alamat Lengkap / Gedung">{selectedProject.address}</InfoRow>
                    )}
                    {selectedProject.googleMapsLink && (
                      <InfoRow label="Google Maps">
                        <a href={selectedProject.googleMapsLink} target="_blank" rel="noopener noreferrer" className="text-brand-accent hover:underline break-all">
                          Buka lokasi di Google Maps
                        </a>
                      </InfoRow>
                    )}
                  </dl>
                </div>
              </section>

              <section>
                <SectionHeading title="Status & Progres Pengerjaan" action={sectionEditButton('status')} />
                <SectionCard>
                  <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4 mb-4">
                    <p className="text-[11px] sm:text-xs font-bold text-[#5A6A85] uppercase tracking-wider shrink-0">
                      Status Acara:
                    </p>
                    <div className="relative flex-grow">
                      <select
                        value={selectedProject.status}
                        onChange={e => handleStatusUpdate(e.target.value)}
                        className="w-full px-3.5 py-2.5 text-xs sm:text-sm font-bold text-[#2A3547] rounded-xl border border-slate-200 bg-[#F8FAFC] cursor-pointer focus:outline-none focus:bg-white focus:border-brand-accent focus:ring-2 focus:ring-brand-accent/20 transition-all"
                      >
                        {profile.projectStatusConfig.map(s => (
                          <option key={s.id} value={s.name}>{s.name}</option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="p-3 rounded-xl bg-[#F8FAFC] border border-slate-200">
                    <div className="flex justify-between text-xs font-bold text-[#2A3547] mb-1.5">
                      <span>Progres Pengerjaan</span>
                      <span className="text-brand-accent">{selectedProject.progress}%</span>
                    </div>
                    <div className="h-2 w-full bg-slate-200 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-brand-accent transition-all duration-700 rounded-full"
                        style={{ width: `${selectedProject.progress}%` }}
                      />
                    </div>
                  </div>

                  {allSubStatuses.length > 0 && (
                    <div className="mt-4 pt-3.5 border-t border-slate-200">
                      <p className="text-[10px] font-bold uppercase tracking-wider text-[#5A6A85] mb-2.5">
                        Tahapan Detail ({selectedProject.activeSubStatuses?.length || 0}/{allSubStatuses.length})
                      </p>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {allSubStatuses.map(sub => {
                          const isActive = selectedProject.activeSubStatuses?.includes(sub.name);
                          return (
                            <label
                              key={sub.name}
                              className={`flex items-center gap-2.5 p-2.5 sm:p-3 rounded-xl border cursor-pointer transition-all ${
                                isActive
                                  ? 'bg-brand-accent/10 border-brand-accent/40 text-[#2A3547]'
                                  : 'bg-[#F8FAFC] border-slate-200 text-[#5A6A85] hover:border-slate-300'
                              }`}
                            >
                              <input
                                type="checkbox"
                                className="w-4 h-4 rounded text-brand-accent border-slate-300 focus:ring-brand-accent/30 flex-shrink-0"
                                checked={!!isActive}
                                onChange={e => handleSubStatusToggle(sub.name, e.target.checked)}
                              />
                              <div className="min-w-0 flex-1">
                                <span className={`text-xs sm:text-sm font-bold block leading-snug ${isActive ? 'text-[#2A3547]' : 'text-[#5A6A85]'}`}>
                                  {sub.name}
                                </span>
                                {sub.note && <span className="text-[10px] text-[#5A6A85] block mt-0.5">{sub.note}</span>}
                              </div>
                            </label>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </SectionCard>
              </section>

              <section>
                <SectionHeading title="Catatan Khusus" action={sectionEditButton('notes')} />
                <SectionCard>
                  <p className="text-xs sm:text-sm text-[#2A3547] leading-relaxed whitespace-pre-line">
                    {selectedProject.notes || <span className="italic text-[#5A6A85]">Belum ada catatan.</span>}
                  </p>
                </SectionCard>
              </section>
            </>
          )}

          {mobileSectionTab === 'meetings' && (
            <ProjectMeetingsSection
              projectMeetings={meetings.projectMeetings}
              isLoadingMeetings={meetings.isLoadingMeetings}
              savingMeetingKind={meetings.savingMeetingKind}
              meetingCardOpen={meetings.meetingCardOpen}
              setMeetingCardOpen={meetings.setMeetingCardOpen}
              meetingDrafts={meetings.meetingDrafts}
              setMeetingDrafts={meetings.setMeetingDrafts}
              onSaveMeeting={meetings.handleSaveMeeting}
              onDeleteMeeting={meetings.handleDeleteMeeting}
              onShareMeeting={meetings.handleShareMeeting}
            />
          )}

          {mobileSectionTab === 'team' && (
            <ProjectTeamSection
              project={selectedProject}
              showNotification={showNotification}
              setTransactions={setTransactions}
              setProjects={setProjects}
              cards={cards}
              setCards={setCards}
              pockets={pockets}
              setPockets={setPockets}
            />
          )}

          {mobileSectionTab === 'terms' && (
            <section className="pt-3 border-t border-slate-200">
              <PackageTermsDisplay terms={packageTerms} packageName={pkg?.name || selectedProject.packageName} showHeader={false} />
            </section>
          )}

          {mobileSectionTab === 'workflow' && (
            <section className="pt-3 border-t border-slate-200">
              <WorkflowDisplay workflows={workflows} projectName={selectedProject.projectName} showHeader={false} />
            </section>
          )}

          {mobileSectionTab === 'files' && (
            <ProjectFilesSection
              selectedProject={selectedProject}
              isEditingFinalLink={isEditingFinalLink}
              tempFinalLink={tempFinalLink}
              setTempFinalLink={setTempFinalLink}
              setIsEditingFinalLink={setIsEditingFinalLink}
              onSaveFinalLink={handleSaveFinalLink}
              onSendFinalLink={handleSendFinalLink}
              actionButton={sectionEditButton('files')}
            />
          )}
        </div>
      )}
    </div>
  );
};

export default ProjectDetailModal;
