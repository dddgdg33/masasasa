import React from 'react';
import { CalendarClock, ChevronDown, ChevronUp, ExternalLink, MessageCircle, Save as SaveIcon, Trash2, Video } from 'lucide-react';
import { ProjectMeeting, ProjectMeetingKind } from '../../../../services/calendarEvents';
import { MeetingDraft } from '../../hooks/useProjectMeetings';
import { SectionHeading, detailInputCls, detailLabelCls } from './detailShared';

interface ProjectMeetingsSectionProps {
  projectMeetings: ProjectMeeting[];
  isLoadingMeetings: boolean;
  savingMeetingKind: ProjectMeetingKind | null;
  meetingCardOpen: Record<ProjectMeetingKind, boolean>;
  setMeetingCardOpen: React.Dispatch<React.SetStateAction<Record<ProjectMeetingKind, boolean>>>;
  meetingDrafts: Record<ProjectMeetingKind, MeetingDraft>;
  setMeetingDrafts: React.Dispatch<React.SetStateAction<Record<ProjectMeetingKind, MeetingDraft>>>;
  onSaveMeeting: (kind: ProjectMeetingKind) => Promise<void>;
  onDeleteMeeting: (kind: ProjectMeetingKind) => Promise<void>;
  onShareMeeting: (kind: ProjectMeetingKind) => void;
}

const MEETING_CARDS = [
  { kind: 'regular', title: 'Meeting Offline', description: 'Atur pertemuan langsung dengan pengantin.', icon: CalendarClock },
  { kind: 'zoom', title: 'Meeting Online', description: 'Atur meeting online dan simpan tautan Zoom.', icon: Video },
] as const;

export const ProjectMeetingsSection: React.FC<ProjectMeetingsSectionProps> = ({
  projectMeetings,
  isLoadingMeetings,
  savingMeetingKind,
  meetingCardOpen,
  setMeetingCardOpen,
  meetingDrafts,
  setMeetingDrafts,
  onSaveMeeting,
  onDeleteMeeting,
  onShareMeeting,
}) => (
  <section>
    <SectionHeading title="Jadwal Meeting & Hasil" />
    <div className="grid grid-cols-1 gap-3">
      {MEETING_CARDS.map(({ kind, title, description, icon: MeetingIcon }) => {
        const draft = meetingDrafts[kind];
        const meeting = projectMeetings.find(item => item.metadata.kind === kind);
        const validZoomUrl = /^https?:\/\//i.test(draft.zoomUrl.trim());
        const isOpen = meetingCardOpen[kind];
        return (
          <div key={kind} className="min-w-0 rounded-2xl border border-slate-200 bg-white p-3 sm:p-4 shadow-[0_4px_12px_rgba(0,0,0,0.03)]">
            <div className="flex min-w-0 items-center gap-2">
              <button
                type="button"
                onClick={() => setMeetingCardOpen(current => ({ ...current, [kind]: !current[kind] }))}
                aria-expanded={isOpen}
                className="flex min-h-11 min-w-0 flex-1 items-center gap-2.5 rounded-xl text-left focus:outline-none focus:ring-2 focus:ring-brand-accent/30 sm:gap-3"
              >
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl grad-brand text-white sm:h-10 sm:w-10">
                  <MeetingIcon className="h-5 w-5" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-extrabold text-[#2A3547]">{title}</span>
                  <span className="mt-0.5 block truncate text-[11px] text-[#5A6A85] sm:text-xs">
                    {draft.scheduledAt
                      ? new Date(draft.scheduledAt).toLocaleString('id-ID', { dateStyle: 'medium', timeStyle: 'short' })
                      : description}
                  </span>
                  {meeting && <span className="mt-1 inline-flex rounded-full bg-emerald-50 px-2 py-0.5 text-[9px] font-bold text-emerald-700">Terjadwal</span>}
                </span>
                {isOpen ? <ChevronUp className="h-4 w-4 shrink-0 text-[#73839B]" /> : <ChevronDown className="h-4 w-4 shrink-0 text-[#73839B]" />}
              </button>
              {draft.scheduledAt && (
                <button
                  type="button"
                  onClick={() => onShareMeeting(kind)}
                  className="inline-flex h-10 w-10 shrink-0 items-center justify-center gap-1.5 rounded-xl bg-[#25D366] text-xs font-bold text-white shadow-sm transition-colors hover:bg-[#1EBA59] focus:outline-none focus:ring-2 focus:ring-[#25D366]/40 sm:w-auto sm:px-3"
                  title="Bagikan jadwal melalui WhatsApp"
                  aria-label={`Bagikan jadwal ${title} melalui WhatsApp`}
                >
                  <MessageCircle className="h-4 w-4" />
                  <span className="hidden sm:inline">WhatsApp</span>
                </button>
              )}
            </div>

            {isOpen && (isLoadingMeetings ? (
              <p className="rounded-xl bg-[#F8FAFC] px-3 py-4 text-center text-xs text-[#5A6A85]">Memuat jadwal...</p>
            ) : (
              <form
                onSubmit={e => {
                  e.preventDefault();
                  void onSaveMeeting(kind);
                }}
                className="mt-4 space-y-4"
              >
                <div className="grid grid-cols-1 gap-4">
                  <div>
                    <label htmlFor={`meeting-date-${kind}`} className={detailLabelCls}>Tanggal & Waktu</label>
                    <input
                      id={`meeting-date-${kind}`}
                      type="datetime-local"
                      required
                      value={draft.scheduledAt}
                      onChange={e => setMeetingDrafts(current => ({
                        ...current,
                        [kind]: { ...current[kind], scheduledAt: e.target.value },
                      }))}
                      className={detailInputCls}
                    />
                  </div>

                  {kind === 'regular' && (
                    <div>
                      <label htmlFor={`meeting-location-${kind}`} className={detailLabelCls}>Lokasi Meeting</label>
                      <input
                        id={`meeting-location-${kind}`}
                        type="text"
                        value={draft.location}
                        onChange={e => setMeetingDrafts(current => ({
                          ...current,
                          regular: { ...current.regular, location: e.target.value },
                        }))}
                        placeholder="Contoh: kantor, kafe, atau alamat"
                        className={detailInputCls}
                      />
                    </div>
                  )}

                  {kind === 'zoom' && (
                    <div>
                      <label htmlFor={`meeting-zoom-url-${kind}`} className={detailLabelCls}>Link Zoom</label>
                      <input
                        id={`meeting-zoom-url-${kind}`}
                        type="url"
                        value={draft.zoomUrl}
                        onChange={e => setMeetingDrafts(current => ({
                          ...current,
                          zoom: { ...current.zoom, zoomUrl: e.target.value },
                        }))}
                        placeholder="https://zoom.us/j/..."
                        className={detailInputCls}
                      />
                      {validZoomUrl && (
                        <a href={draft.zoomUrl} target="_blank" rel="noopener noreferrer" className="mt-2 inline-flex items-center gap-1.5 text-xs font-semibold text-brand-accent hover:underline">
                          <ExternalLink className="h-3.5 w-3.5" /> Buka link Zoom
                        </a>
                      )}
                    </div>
                  )}

                  <div>
                    <label htmlFor={`meeting-notes-${kind}`} className={detailLabelCls}>Catatan / Hasil Meeting</label>
                    <textarea
                      id={`meeting-notes-${kind}`}
                      value={draft.resultNotes}
                      onChange={e => setMeetingDrafts(current => ({
                        ...current,
                        [kind]: { ...current[kind], resultNotes: e.target.value },
                      }))}
                      rows={3}
                      placeholder="Tuliskan hasil pembahasan, keputusan, dan tindak lanjut..."
                      className={`${detailInputCls} resize-y`}
                    />
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-end gap-2 pt-2 border-t border-slate-100">
                  {meeting && (
                    <button
                      type="button"
                      onClick={() => void onDeleteMeeting(kind)}
                      className="inline-flex min-h-10 items-center gap-1.5 rounded-xl border border-red-200 bg-white px-3 text-xs font-bold text-red-600 transition-colors hover:bg-red-50"
                    >
                      <Trash2 className="h-4 w-4" /> Hapus
                    </button>
                  )}
                  {draft.scheduledAt && (
                    <button
                      type="button"
                      onClick={() => onShareMeeting(kind)}
                      className="inline-flex min-h-10 items-center gap-1.5 rounded-xl bg-[#25D366] px-3 text-xs font-bold text-white shadow-sm transition-colors hover:bg-[#1EBA59]"
                    >
                      <MessageCircle className="h-4 w-4" /> Bagikan WhatsApp
                    </button>
                  )}
                  <button
                    type="submit"
                    disabled={savingMeetingKind !== null}
                    className="inline-flex min-h-10 items-center gap-1.5 rounded-xl bg-brand-accent px-4 text-xs font-bold text-white shadow-sm transition-colors hover:bg-brand-accent-hover disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    <SaveIcon className="h-4 w-4" />
                    {savingMeetingKind === kind ? 'Menyimpan...' : meeting ? 'Perbarui & Sinkronkan Kalender' : 'Simpan & Tambahkan ke Kalender'}
                  </button>
                </div>
              </form>
            ))}
          </div>
        );
      })}
    </div>
  </section>
);
