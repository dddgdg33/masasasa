import { useEffect, useState } from 'react';
import { Client, Profile, Project } from '../../../types';
import {
  createCalendarEvent,
  deleteCalendarEvent,
  encodeProjectMeetingNotes,
  listProjectMeetings,
  ProjectMeeting,
  ProjectMeetingKind,
  updateCalendarEvent,
} from '../../../services/calendarEvents';

export interface MeetingDraft {
  scheduledAt: string;
  zoomUrl: string;
  location: string;
  resultNotes: string;
}

interface UseProjectMeetingsParams {
  selectedProject: Project | null;
  clients: Client[];
  profile: Profile;
  showNotification: (message: string) => void;
  onOpenSharePreview: (data: { title: string; message: string; phone?: string | null }) => void;
}

export function useProjectMeetings({
  selectedProject,
  clients,
  profile,
  showNotification,
  onOpenSharePreview,
}: UseProjectMeetingsParams) {
  const [projectMeetings, setProjectMeetings] = useState<ProjectMeeting[]>([]);
  const [isLoadingMeetings, setIsLoadingMeetings] = useState(false);
  const [savingMeetingKind, setSavingMeetingKind] = useState<ProjectMeetingKind | null>(null);
  const [justSavedMeetingKind, setJustSavedMeetingKind] = useState<ProjectMeetingKind | null>(null);
  const [meetingCardOpen, setMeetingCardOpen] = useState<Record<ProjectMeetingKind, boolean>>({
    regular: false,
    zoom: false,
  });
  const [meetingDrafts, setMeetingDrafts] = useState<Record<ProjectMeetingKind, MeetingDraft>>({
    regular: { scheduledAt: '', zoomUrl: '', location: '', resultNotes: '' },
    zoom: { scheduledAt: '', zoomUrl: '', location: '', resultNotes: '' },
  });

  useEffect(() => {
    const projectId = selectedProject?.id;
    if (!projectId) {
      setProjectMeetings([]);
      return;
    }

    let isCurrent = true;
    setIsLoadingMeetings(true);
    listProjectMeetings(projectId)
      .then(meetings => {
        if (!isCurrent) return;
        setProjectMeetings(meetings);
        setMeetingDrafts({
          regular: {
            scheduledAt: meetings.find(meeting => meeting.metadata.kind === 'regular')?.event.startAt.slice(0, 16) || '',
            zoomUrl: '',
            location: meetings.find(meeting => meeting.metadata.kind === 'regular')?.metadata.location || '',
            resultNotes: meetings.find(meeting => meeting.metadata.kind === 'regular')?.metadata.resultNotes || '',
          },
          zoom: {
            scheduledAt: meetings.find(meeting => meeting.metadata.kind === 'zoom')?.event.startAt.slice(0, 16) || '',
            zoomUrl: meetings.find(meeting => meeting.metadata.kind === 'zoom')?.metadata.zoomUrl || '',
            location: meetings.find(meeting => meeting.metadata.kind === 'zoom')?.metadata.location || '',
            resultNotes: meetings.find(meeting => meeting.metadata.kind === 'zoom')?.metadata.resultNotes || '',
          },
        });
      })
      .catch(error => {
        if (!isCurrent) return;
        console.error('[Projects][meetings.load] Failed to load project meetings:', error);
        showNotification('Gagal memuat jadwal meeting. Coba muat ulang detail acara.');
      })
      .finally(() => {
        if (isCurrent) setIsLoadingMeetings(false);
      });

    return () => {
      isCurrent = false;
    };
  }, [selectedProject?.id, showNotification]);

  const handleSaveMeeting = async (kind: ProjectMeetingKind) => {
    if (!selectedProject) return;
    const draft = meetingDrafts[kind];
    if (!draft.scheduledAt) {
      showNotification('Pilih tanggal dan waktu meeting terlebih dahulu.');
      return;
    }
    if (kind === 'zoom' && draft.zoomUrl && !/^https?:\/\//i.test(draft.zoomUrl.trim())) {
      showNotification('Link Zoom harus menggunakan alamat yang diawali https:// atau http://.');
      return;
    }

    const startDate = new Date(draft.scheduledAt);
    if (Number.isNaN(startDate.getTime())) {
      showNotification('Tanggal dan waktu meeting tidak valid.');
      return;
    }
    const endDate = new Date(startDate);
    endDate.setHours(endDate.getHours() + 1);
    const toLocalDateTime = (date: Date) =>
      `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}T${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}:00`;
    const existing = projectMeetings.find(meeting => meeting.metadata.kind === kind);
    const titlePrefix = kind === 'zoom' ? 'Zoom Meeting' : 'Meeting Pengantin';
    const payload = {
      title: `${titlePrefix}: ${selectedProject.clientName}`,
      eventType: selectedProject.projectType,
      date: draft.scheduledAt.slice(0, 10),
      startAt: `${draft.scheduledAt}:00`,
      endAt: toLocalDateTime(endDate),
      allDay: false,
      location: draft.location.trim() || undefined,
      notes: encodeProjectMeetingNotes({
        projectId: selectedProject.id,
        kind,
        zoomUrl: kind === 'zoom' ? draft.zoomUrl.trim() : '',
        location: draft.location.trim(),
        resultNotes: draft.resultNotes.trim(),
      }),
    };

    setSavingMeetingKind(kind);
    try {
      if (existing) {
        await updateCalendarEvent(existing.event.id, payload);
      } else {
        await createCalendarEvent(payload);
      }
      const meetings = await listProjectMeetings(selectedProject.id);
      setProjectMeetings(meetings);
      setJustSavedMeetingKind(kind);
      showNotification(`${titlePrefix} berhasil disimpan dan ditambahkan ke kalender.`);
    } catch (error) {
      console.error('[Projects][meetings.save] Failed to save project meeting:', error);
      showNotification(`Gagal menyimpan ${titlePrefix.toLowerCase()}. Coba lagi.`);
    } finally {
      setSavingMeetingKind(null);
    }
  };

  const handleDeleteMeeting = async (kind: ProjectMeetingKind) => {
    const meeting = projectMeetings.find(item => item.metadata.kind === kind);
    if (!meeting) return;
    try {
      await deleteCalendarEvent(meeting.event.id);
      setProjectMeetings(items => items.filter(item => item.event.id !== meeting.event.id));
      setMeetingDrafts(drafts => ({
        ...drafts,
        [kind]: { scheduledAt: '', zoomUrl: '', location: '', resultNotes: '' },
      }));
      showNotification('Jadwal meeting berhasil dihapus dari kalender.');
    } catch (error) {
      console.error('[Projects][meetings.delete] Failed to delete project meeting:', error);
      showNotification('Gagal menghapus jadwal meeting. Coba lagi.');
    }
  };

  const handleShareMeeting = (kind: ProjectMeetingKind) => {
    if (!selectedProject) return;
    const client = clients.find(item => item.id === selectedProject.clientId);
    const phone = client?.whatsapp || client?.phone;
    if (!phone) {
      showNotification('Nomor WhatsApp pengantin tidak ditemukan.');
      return;
    }

    const draft = meetingDrafts[kind];
    if (!draft.scheduledAt) {
      showNotification('Simpan tanggal dan waktu meeting sebelum membagikannya.');
      return;
    }

    const date = new Date(draft.scheduledAt);
    const meetingDate = Number.isNaN(date.getTime())
      ? draft.scheduledAt
      : date.toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
    const meetingTime = Number.isNaN(date.getTime())
      ? ''
      : date.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });
    const meetingType = kind === 'zoom' ? 'Zoom Meeting' : 'Meeting Pengantin';
    const template = profile.chatTemplates?.find(item =>
      kind === 'zoom' ? /zoom|meeting|jadwal/i.test(item.title) : /meeting|jadwal/i.test(item.title),
    )?.template;
    const details = [
      `Jadwal: ${meetingDate}${meetingTime ? ` pukul ${meetingTime}` : ''}`,
      draft.location.trim() ? `Lokasi: ${draft.location.trim()}` : '',
      kind === 'zoom' && draft.zoomUrl.trim() ? `Link meeting: ${draft.zoomUrl.trim()}` : '',
    ].filter(Boolean).join('\n');
    const defaultMessage = [
      `Halo Kak ${selectedProject.clientName},`,
      '',
      `Kami ingin menginformasikan jadwal ${meetingType} untuk acara ${selectedProject.projectName}:`,
      details,
      '',
      'Mohon konfirmasi apakah jadwal tersebut sesuai. Terima kasih.',
    ].join('\n');
    const values: Record<string, string> = {
      clientName: selectedProject.clientName,
      projectName: selectedProject.projectName,
      meetingType,
      meetingDate,
      meetingTime,
      meetingLocation: draft.location.trim(),
      location: draft.location.trim() || selectedProject.location || '',
      zoomLink: draft.zoomUrl.trim(),
      meetingNotes: draft.resultNotes.trim(),
    };
    let message = (template || defaultMessage).replace(/\{([^}]+)\}/g, (placeholder, key: string) =>
      Object.prototype.hasOwnProperty.call(values, key) ? values[key] : placeholder,
    );
    if (!message.includes(meetingDate) && !message.includes(draft.scheduledAt)) {
      message = `${message.trim()}\n\n${details}`;
    } else if (kind === 'zoom' && draft.zoomUrl.trim() && !message.includes(draft.zoomUrl.trim())) {
      message = `${message.trim()}\nLink meeting: ${draft.zoomUrl.trim()}`;
    }

    onOpenSharePreview({ title: `Bagikan ${meetingType}: ${selectedProject.projectName}`, message, phone });
  };

  const dismissSavedMeeting = () => setJustSavedMeetingKind(null);

  return {
    projectMeetings,
    isLoadingMeetings,
    savingMeetingKind,
    justSavedMeetingKind,
    dismissSavedMeeting,
    meetingCardOpen,
    setMeetingCardOpen,
    meetingDrafts,
    setMeetingDrafts,
    handleSaveMeeting,
    handleDeleteMeeting,
    handleShareMeeting,
  };
}
