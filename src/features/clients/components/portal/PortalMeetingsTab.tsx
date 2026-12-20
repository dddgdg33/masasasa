import React, { useEffect, useState } from 'react';
import { Project } from '../../../../types';
import { CalendarIcon, LinkIcon } from '../../../../constants';
import { listProjectMeetings, parseProjectMeetingNotes, type ProjectMeeting } from '../../../../services/calendarEvents';
import { supabase } from '../../../../lib/supabaseClient';

export const PortalMeetingsTab: React.FC<{ projects: Project[] }> = ({ projects }) => {
  const [meetings, setMeetings] = useState<Array<{ meeting: ProjectMeeting; projectName: string }>>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    let active = true;
    let requestSequence = 0;

    const loadMeetings = async () => {
      const requestId = ++requestSequence;
      setIsLoading(true);
      setError(false);
      try {
        const results = await Promise.all(projects.map(async project => ({
          projectName: project.projectName,
          meetings: await listProjectMeetings(project.id),
        })));
        if (!active || requestId !== requestSequence) return;
        setMeetings(results
          .flatMap(result => result.meetings.map(meeting => ({ meeting, projectName: result.projectName })))
          .sort((a, b) => a.meeting.event.startAt.localeCompare(b.meeting.event.startAt)));
      } catch (loadError) {
        if (!active || requestId !== requestSequence) return;
        console.error('[ClientPortal][meetings.load] Failed to load client project meetings:', loadError);
        setError(true);
      } finally {
        if (active && requestId === requestSequence) setIsLoading(false);
      }
    };

    void loadMeetings();
    const channel = supabase
      .channel(`client-portal-meetings-${projects.map(project => project.id).join('-').slice(0, 120)}`)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'calendar_events' }, payload => {
        const changedRow = (payload.eventType === 'DELETE' ? payload.old : payload.new) as { notes?: string };
        const meeting = parseProjectMeetingNotes(changedRow?.notes || '');
        if (meeting && projects.some(project => project.id === meeting.projectId)) {
          void loadMeetings();
        }
      })
      .subscribe(status => {
        if (status === 'CHANNEL_ERROR' || status === 'TIMED_OUT') {
          console.warn('[ClientPortal][meetings.realtime] Subscription failed:', status);
        }
      });

    return () => {
      active = false;
      void supabase.removeChannel(channel);
    };
  }, [projects]);

  return (
    <div className="space-y-4">
      <div className="portal-card rounded-2xl p-5 sm:p-6">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-xl bg-zinc-100 flex items-center justify-center shrink-0">
            <CalendarIcon className="w-5 h-5 text-zinc-700" />
          </div>
          <div>
            <h2 className="text-base font-black text-zinc-900">Jadwal Meeting</h2>
            <p className="text-xs text-zinc-500 mt-1">Meeting dan Zoom yang dijadwalkan untuk acara Anda.</p>
          </div>
        </div>
      </div>

      {isLoading ? (
        <div className="portal-card rounded-2xl p-8 text-center text-sm font-semibold text-zinc-500">
          Memuat jadwal meeting...
        </div>
      ) : error ? (
        <div className="portal-card rounded-2xl p-6 text-center text-sm font-semibold text-red-700" role="alert">
          Jadwal meeting gagal dimuat. Silakan muat ulang halaman.
        </div>
      ) : meetings.length === 0 ? (
        <div className="portal-card rounded-2xl p-8 text-center">
          <CalendarIcon className="w-8 h-8 mx-auto text-zinc-300" />
          <p className="text-sm font-bold text-zinc-700 mt-3">Belum ada jadwal meeting</p>
          <p className="text-xs text-zinc-500 mt-1">Jadwal dari tim kami akan tampil di sini setelah dibuat.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {meetings.map(({ meeting, projectName }) => {
            const { event, metadata } = meeting;
            const startTime = event.startAt.match(/T(\d{2}:\d{2})/)?.[1];
            const endTime = event.endAt.match(/T(\d{2}:\d{2})/)?.[1];
            const date = event.date || event.startAt.slice(0, 10);
            const parsedDate = new Date(`${date}T00:00:00`);
            const weekdays = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
            const months = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
            const dateLabel = `${weekdays[parsedDate.getDay()]} ${parsedDate.getDate()} ${months[parsedDate.getMonth()]} ${parsedDate.getFullYear()}`;
            const isZoom = metadata.kind === 'zoom';

            return (
              <article key={event.id} className="portal-card rounded-2xl p-4 sm:p-5">
                <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3">
                  <div className="min-w-0">
                    <span className="inline-flex items-center rounded-full bg-zinc-100 px-2.5 py-1 text-[9px] font-black uppercase tracking-wider text-zinc-600">
                      {isZoom ? 'Zoom Meeting' : 'Meeting Pengantin'}
                    </span>
                    <h3 className="mt-2 text-sm sm:text-base font-black text-zinc-900">{event.title}</h3>
                    <p className="mt-1 text-xs font-semibold text-zinc-500">{projectName}</p>
                  </div>
                  <div className="sm:text-right shrink-0">
                    <p className="text-xs font-bold text-zinc-800">{dateLabel}</p>
                    <p className="text-xs text-zinc-500 mt-1">
                      {startTime || 'Waktu belum dicantumkan'}{endTime ? ` – ${endTime}` : ''}
                    </p>
                  </div>
                </div>

                {(metadata.location || event.location || (isZoom && metadata.zoomUrl)) && (
                  <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-zinc-100 pt-3">
                    {(metadata.location || event.location) && (
                      <p className="text-xs text-zinc-600">
                        <span className="font-bold text-zinc-800">Lokasi:</span> {metadata.location || event.location}
                      </p>
                    )}
                    {isZoom && metadata.zoomUrl && (
                      <a
                        href={metadata.zoomUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 text-xs font-bold text-zinc-900 underline underline-offset-2"
                      >
                        <LinkIcon className="w-3.5 h-3.5" />
                        Buka Link Zoom
                      </a>
                    )}
                  </div>
                )}

                {metadata.resultNotes && (
                  <div className="mt-3 rounded-xl bg-zinc-50 border border-zinc-100 p-3">
                    <p className="text-[9px] font-black uppercase tracking-widest text-zinc-400 mb-1">Catatan meeting</p>
                    <p className="text-xs leading-relaxed text-zinc-700 whitespace-pre-wrap">{metadata.resultNotes}</p>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
};
