import { CalendarEvent, PaymentStatus, Profile, Project } from '../../../types';
import { parseProjectMeetingNotes } from '../../../services/calendarEvents';

export const weekdays = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];
export const weekdaysFull = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
export const hours = Array.from({ length: 24 }, (_, i) => `${i.toString().padStart(2, '0')}:00`);

export const eventTypeColors: Record<string, string> = {
    'Meeting Pengantin': '#2563eb', // blue-600
    'Survey Lokasi': '#16a34a',     // green-600
    'Libur': '#475569',             // slate-600
    'Workshop': '#9333ea',          // purple-600
    'Lainnya': '#ca8a04',           // yellow-600
};

export interface CalendarEventColumn {
    index: number;
    count: number;
}

export const getEventColor = (event: Project, profile: Profile): string => {
    const isInternalEvent = profile.eventTypes?.includes(event.projectType);
    if (isInternalEvent) {
        return eventTypeColors[event.projectType] || '#64748b';
    }
    return profile.projectStatusConfig?.find(status => status.name === event.status)?.color || '#64748b';
};

const calendarEventToProject = (event: CalendarEvent): Project => {
    const date = event.date || (typeof event.startAt === 'string' ? event.startAt.slice(0, 10) : '');
    const startTime = event.allDay ? undefined : event.startAt?.match(/T(\d{2}:\d{2})/)?.[1];
    const endTime = event.allDay ? undefined : event.endAt?.match(/T(\d{2}:\d{2})/)?.[1];

    return {
        id: event.id,
        projectName: event.title,
        clientName: '',
        clientId: 'INTERNAL',
        projectType: event.eventType,
        packageName: '',
        packageId: '',
        addOns: [],
        date,
        location: event.location || '',
        progress: 0,
        status: event.status,
        totalCost: 0,
        amountPaid: 0,
        paymentStatus: PaymentStatus.BELUM_BAYAR,
        notes: event.notes,
        image: event.image,
        startTime,
        endTime,
        tasks: event.tasks,
    };
};

export const calendarEventToCalendarProject = (
    event: CalendarEvent,
    projects: Project[],
): Project => {
    const meeting = parseProjectMeetingNotes(event.notes);
    if (!meeting) return calendarEventToProject(event);

    const sourceProject = projects.find(project => project.id === meeting.projectId);
    if (!sourceProject) return calendarEventToProject(event);

    const timeFromDateTime = (value: string) => value.match(/T(\d{2}:\d{2})/)?.[1];
    const meetingName = meeting.kind === 'zoom' ? 'Zoom Meeting' : 'Meeting Pengantin';
    return {
        ...sourceProject,
        id: event.id,
        projectName: `${meetingName} — ${sourceProject.projectName}`,
        date: event.date || event.startAt.slice(0, 10),
        startTime: event.allDay ? undefined : timeFromDateTime(event.startAt),
        endTime: event.allDay ? undefined : timeFromDateTime(event.endAt),
        location: meeting.location || event.location || '',
        image: event.image,
        notes: [
            meeting.resultNotes,
            meeting.kind === 'zoom' && meeting.zoomUrl ? `Link Zoom: ${meeting.zoomUrl}` : '',
        ].filter(Boolean).join('\n\n') || undefined,
    };
};

export const getEventTiming = (event: Project): { start: number; end: number } => {
    const parseTime = (value: string | undefined, fallback: number) => {
        if (!value) return fallback;
        const [eventHours, minutes] = value.split(':').map(Number);
        return Number.isFinite(eventHours) && Number.isFinite(minutes)
            ? eventHours * 60 + minutes
            : fallback;
    };

    const start = event.startTime ? parseTime(event.startTime, 0) : 0;
    const requestedEnd = event.startTime
        ? parseTime(event.endTime, start + 60)
        : start + 60;
    const end = requestedEnd > start ? requestedEnd : start + 60;

    return { start, end: Math.max(end, start + 30) };
};

export const getCompactEventTitle = (event: Project): string =>
    event.projectType.toLowerCase().includes('meeting')
        ? event.projectType
        : event.projectName;

export const getEventColumnLayout = (events: Project[]): Map<string, CalendarEventColumn> => {
    const intervals = events.map(event => {
        const { start, end } = getEventTiming(event);
        return { event, start, end };
    }).sort((a, b) => a.start - b.start || a.end - b.end);

    const layout = new Map<string, CalendarEventColumn>();
    let group: typeof intervals = [];
    let groupEnd = -1;

    const assignGroup = () => {
        if (group.length === 0) return;
        const laneEnds: number[] = [];
        const assignments: { id: string; index: number }[] = [];

        group.forEach(({ event, start, end }) => {
            let lane = laneEnds.findIndex(laneEnd => laneEnd <= start);
            if (lane === -1) lane = laneEnds.length;
            laneEnds[lane] = end;
            assignments.push({ id: event.id, index: lane });
        });

        assignments.forEach(({ id, index }) => layout.set(id, { index, count: laneEnds.length }));
        group = [];
        groupEnd = -1;
    };

    intervals.forEach(interval => {
        if (group.length > 0 && interval.start >= groupEnd) assignGroup();
        group.push(interval);
        groupEnd = Math.max(groupEnd, interval.end);
    });
    assignGroup();

    return layout;
};
