import { Project } from '../../../types';

export function exportCalendarIcs(filteredEvents: Project[]): boolean {
    if (filteredEvents.length === 0) {
        return false;
    }

    let icsContent = 'BEGIN:VCALENDAR\nVERSION:2.0\nPRODID:-//Atter//Calendar//EN\n';

    filteredEvents.forEach(event => {
        const startDate = event.date.replace(/-/g, '');
        let startTime = '000000';
        let endTime = '235959';

        if (event.startTime) {
            startTime = event.startTime.replace(':', '') + '00';
        }
        if (event.endTime) {
            endTime = event.endTime.replace(':', '') + '00';
        } else if (event.startTime) {
            const endH = parseInt(event.startTime.split(':')[0], 10) + 1;
            endTime = endH.toString().padStart(2, '0') + event.startTime.split(':')[1] + '00';
        }

        const isAllDay = !event.startTime;

        icsContent += 'BEGIN:VEVENT\n';
        icsContent += `UID:${event.id}@atter\n`;
        if (isAllDay) {
            icsContent += `DTSTART;VALUE=DATE:${startDate}\n`;
        } else {
            icsContent += `DTSTART:${startDate}T${startTime}\n`;
            icsContent += `DTEND:${startDate}T${endTime}\n`;
        }
        icsContent += `SUMMARY:${event.projectName}\n`;
        if (event.location) icsContent += `LOCATION:${event.location}\n`;
        if (event.notes) icsContent += `DESCRIPTION:${event.notes.replace(/\n/g, '\\n')}\n`;
        icsContent += 'END:VEVENT\n';
    });

    icsContent += 'END:VCALENDAR';

    const blob = new Blob([icsContent], { type: 'text/calendar;charset=utf-8' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `atter_calendar_${new Date().toISOString().split('T')[0]}.ics`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    return true;
}
