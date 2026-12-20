import React from 'react';
import { Check, ListTodo, MessageCircle, Pencil, Plus, Save, Trash2, X } from 'lucide-react';
import { Project, Profile, Client } from '../../../../types';
import { ChevronRightIcon, ClockIcon, MapPinIcon, FolderKanbanIcon } from '../../../../constants';
import { generateProjectBriefing } from '../../utils/projectCalendar';
import ProjectBriefingModal from '../ProjectBriefingModal';
import { getEventColor } from '../../utils/calendarHelpers';
import { ClientAvatar } from './ClientAvatar';

interface CalendarEventFormState {
    projectName: string;
    projectType: string;
    date: string;
    startTime: string;
    endTime: string;
    location?: string;
    image: string;
    notes: string;
}

export interface EventPanelProps {
    isOpen: boolean;
    mode: 'detail' | 'edit';
    selectedEvent: Project | null;
    eventForm: CalendarEventFormState;
    clients: Client[];
    profile: Profile;
    canDelete: boolean;
    onClose: () => void;
    onSetMode: (mode: 'detail' | 'edit') => void;
    onFormChange: (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => void;
    onSubmit: (e: React.FormEvent) => void;
    onDelete: () => void;
    onNavigateToProject?: (projectId: string) => void;
    onNavigateToClient?: (clientId: string) => void;
    canEditProjectNotes: boolean;
    onSaveProjectNotes: (notes: string) => Promise<void>;
    onTaskToggle?: (taskId: string, completed: boolean) => void;
    onTaskAdd?: (taskName: string) => void;
    onTaskDelete?: (taskId: string) => void;
}

export const EventPanel: React.FC<EventPanelProps> = ({
    isOpen,
    mode,
    selectedEvent,
    eventForm,
    clients,
    profile,
    canDelete,
    onClose,
    onSetMode,
    onFormChange,
    onSubmit,
    onDelete,
    onNavigateToProject,
    onNavigateToClient,
    canEditProjectNotes,
    onSaveProjectNotes,
    onTaskToggle,
    onTaskAdd,
    onTaskDelete,
}) => {
    const [activeTab, setActiveTab] = React.useState<'info' | 'notes'>('info');
    const [taskDraft, setTaskDraft] = React.useState('');
    const [projectNotesDraft, setProjectNotesDraft] = React.useState('');
    const [isEditingProjectNotes, setIsEditingProjectNotes] = React.useState(false);
    const [isSavingProjectNotes, setIsSavingProjectNotes] = React.useState(false);
    const [projectNotesMessage, setProjectNotesMessage] = React.useState('');
    const [isTeamBriefingOpen, setIsTeamBriefingOpen] = React.useState(false);

    React.useEffect(() => {
        if (!isOpen) setActiveTab('info');
    }, [isOpen]);

    React.useEffect(() => {
        setProjectNotesDraft(selectedEvent?.notes || '');
        setIsEditingProjectNotes(false);
    }, [selectedEvent?.id, selectedEvent?.notes]);

    React.useEffect(() => {
        setProjectNotesMessage('');
    }, [selectedEvent?.id]);

    const tasks = selectedEvent?.tasks || [];
    const completedTaskCount = tasks.filter(task => task.completed).length;
    const taskProgress = tasks.length ? Math.round((completedTaskCount / tasks.length) * 100) : 0;
    const handleAddTask = (e: React.FormEvent) => {
        e.preventDefault();
        const taskName = taskDraft.trim();
        if (!taskName || !onTaskAdd) return;
        onTaskAdd(taskName);
        setTaskDraft('');
    };

    const handleProjectNotesSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsSavingProjectNotes(true);
        setProjectNotesMessage('');
        try {
            await onSaveProjectNotes(projectNotesDraft);
            setIsEditingProjectNotes(false);
            setProjectNotesMessage('Keterangan berhasil disimpan.');
        } catch {
            setProjectNotesMessage('Keterangan gagal disimpan. Silakan coba lagi.');
        } finally {
            setIsSavingProjectNotes(false);
        }
    };

    return (
        <>
        <div
            className={mode === 'detail'
                ? `fixed inset-0 z-[60] flex items-center justify-center bg-black/50 p-3 backdrop-blur-sm ${isOpen && selectedEvent ? '' : 'hidden'}`
                : `flex-shrink-0 border-l border-brand-border/30 flex flex-col bg-brand-surface/80 backdrop-blur-xl transform transition-transform duration-300 ease-in-out z-20 ${isOpen ? 'fixed inset-x-3 top-16 bottom-20 w-[calc(100vw-1.5rem)] translate-x-0 shadow-[-10px_0_30px_-15px_rgba(0,0,0,0.1)] md:relative md:inset-auto md:w-[400px]' : 'fixed left-full top-16 bottom-20 w-[calc(100vw-1.5rem)] translate-x-0 pointer-events-none md:absolute md:left-auto md:right-0 md:top-0 md:bottom-0 md:w-[400px] md:translate-x-full'}`}
            onClick={mode === 'detail' ? onClose : undefined}
            role={mode === 'detail' && isOpen ? 'dialog' : undefined}
            aria-modal={mode === 'detail' && isOpen ? true : undefined}
            aria-label={mode === 'detail' ? `Detail agenda ${selectedEvent?.projectName || ''}` : undefined}
        >
            <div
                className={mode === 'detail'
                    ? 'flex max-h-[calc(100dvh-1.5rem)] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-brand-border/50 bg-brand-surface text-brand-text-primary shadow-2xl'
                    : 'contents'}
                onClick={e => e.stopPropagation()}
            >
            <div className="p-4 border-b border-brand-border/40 bg-white/40 flex items-center justify-between shrink-0">
                <h3 className="font-semibold text-brand-text-light text-base sm:text-lg">{mode === 'detail' ? 'Detail Acara Agenda' : (selectedEvent ? 'Edit Acara Agenda' : 'Buat Agenda')}</h3>
                <button onClick={onClose} aria-label={mode === 'detail' ? 'Tutup detail agenda' : 'Tutup panel acara'} className="mobile-touch-target mobile-touch-target-icon flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-brand-accent/20 bg-brand-accent/10 text-brand-accent hover:bg-brand-accent/20 transition-colors">
                    {mode === 'detail' ? <X className="h-5 w-5" /> : <ChevronRightIcon className="w-5 h-5" />}
                </button>
            </div>
            <div className="overflow-hidden flex-1 flex flex-col min-h-0">
                {mode === 'detail' && selectedEvent ? (
                    <div className="flex-1 flex flex-col animate-fade-in h-full min-h-0">
                        <div className="flex border-b border-brand-border/40 bg-white/50 px-2 pt-2 gap-1 shrink-0">
                            <button onClick={() => setActiveTab('info')} className={`mobile-touch-target min-h-11 px-3 sm:px-4 py-2 text-sm font-semibold border-b-2 transition-colors ${activeTab === 'info' ? 'border-brand-accent text-brand-accent' : 'border-transparent text-brand-text-secondary hover:text-brand-text-primary'}`}>Acara</button>
                            <button onClick={() => setActiveTab('notes')} className={`mobile-touch-target min-h-11 px-3 sm:px-4 py-2 text-sm font-semibold border-b-2 transition-colors ${activeTab === 'notes' ? 'border-brand-accent text-brand-accent' : 'border-transparent text-brand-text-secondary hover:text-brand-text-primary'}`}>Keterangan</button>
                        </div>

                        <div className="flex-1 overflow-y-auto custom-scrollbar bg-white/30 min-h-0">
                            {activeTab === 'info' && (
                                <div className="p-4 sm:p-6">
                                    {selectedEvent.image && <div className="relative h-48 w-full -mx-6 -mt-6 mb-6"><img src={selectedEvent.image} alt={selectedEvent.projectName} className="w-full h-full object-cover" loading="lazy" decoding="async" /><div className="absolute inset-x-0 bottom-0 h-2/3 bg-gradient-to-t from-black/60 to-transparent"></div></div>}
                                    <h3 className="break-words text-lg font-semibold text-brand-text-light sm:text-xl">{selectedEvent.projectName}</h3>
                                    <span className={`mt-2 rounded-full px-2 py-0.5 text-xs font-medium ${selectedEvent.projectType.length > 24 ? 'hidden sm:inline-block' : 'inline-block'}`} style={{ backgroundColor: `${getEventColor(selectedEvent, profile)}30`, color: getEventColor(selectedEvent, profile) }}>{selectedEvent.projectType}</span>
                                    {selectedEvent.clientId !== 'INTERNAL' && selectedEvent.clientName && (
                                        <div className="mt-4 p-4 bg-white/50 rounded-2xl border border-brand-border/40 flex items-center justify-between shadow-sm cursor-pointer hover:bg-white/80 transition-colors" onClick={() => onNavigateToClient && onNavigateToClient(selectedEvent.clientId || '')}>
                                            <div className="flex items-center gap-3">
                                                <ClientAvatar client={clients.find(client => client.id === selectedEvent.clientId)} name={selectedEvent.clientName} className="w-10 h-10 text-sm" />
                                                <div>
                                                    <p className="text-xs text-brand-text-secondary uppercase tracking-wider font-semibold">Pengantin</p>
                                                    <p className="font-semibold text-brand-text-light">{selectedEvent.clientName}</p>
                                                </div>
                                            </div>
                                            <ChevronRightIcon className="w-5 h-5 text-brand-text-secondary" />
                                        </div>
                                    )}
                                    {selectedEvent.clientId === 'INTERNAL' ? (
                                        <div className="mt-6 space-y-5 text-sm">
                                            <div className="flex items-start gap-4"><ClockIcon className="w-5 h-5 text-brand-text-secondary flex-shrink-0 mt-0.5" /><p className="text-brand-text-primary font-medium">{(() => { const _d = new Date(selectedEvent.date); const _wd = ['Minggu','Senin','Selasa','Rabu','Kamis','Jumat','Sabtu']; const _mo = ['Januari','Februari','Maret','April','Mei','Juni','Juli','Agustus','September','Oktober','November','Desember']; return `${_wd[_d.getDay()]} ${_d.getDate()} ${_mo[_d.getMonth()]}`; })()} <br /><span className="text-brand-text-secondary">{selectedEvent.startTime && selectedEvent.endTime ? `${selectedEvent.startTime} - ${selectedEvent.endTime}` : 'Sepanjang hari'}</span></p></div>
                                            {selectedEvent.location && (<div className="flex items-start gap-4"><MapPinIcon className="w-5 h-5 text-brand-text-secondary flex-shrink-0 mt-0.5" /><p className="text-brand-text-primary font-medium">{selectedEvent.location}</p></div>)}
                                        </div>
                                    ) : (
                                        <div className="mt-6 space-y-6">
                                            <section>
                                                <h4 className="mb-3 text-sm font-semibold uppercase tracking-wider text-brand-text-secondary">Informasi Utama</h4>
                                                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                                                    <div><p className="text-xs text-brand-text-secondary">Pengantin</p><p className="text-sm font-medium text-brand-text-primary">{selectedEvent.clientName || '—'}</p></div>
                                                    <div><p className="text-xs text-brand-text-secondary">Lokasi / Kota</p><p className="text-sm font-medium text-brand-text-primary">{selectedEvent.location || '—'}</p></div>
                                                    <div><p className="text-xs text-brand-text-secondary">Tanggal Acara</p><p className="text-sm font-medium text-brand-text-primary">{new Intl.DateTimeFormat('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }).format(new Date(selectedEvent.date))}</p></div>
                                                    <div><p className="text-xs text-brand-text-secondary">Alamat Lengkap / Gedung</p><p className="text-sm font-medium text-brand-text-primary">{selectedEvent.address || '—'}</p></div>
                                                    <div className="sm:col-span-2">
                                                        <p className="text-xs text-brand-text-secondary">Google Maps</p>
                                                        {selectedEvent.googleMapsLink ? (
                                                            <a href={selectedEvent.googleMapsLink} target="_blank" rel="noopener noreferrer" className="break-all text-sm font-medium text-brand-accent hover:underline">Buka lokasi di Google Maps</a>
                                                        ) : <p className="text-sm font-medium text-brand-text-primary">—</p>}
                                                    </div>
                                                    <div><p className="text-xs text-brand-text-secondary">Jam Mulai</p><p className="text-sm font-medium text-brand-text-primary">{selectedEvent.startTime || '—'}</p></div>
                                                    <div><p className="text-xs text-brand-text-secondary">Jam Selesai</p><p className="text-sm font-medium text-brand-text-primary">{selectedEvent.endTime || '—'}</p></div>
                                                </div>
                                            </section>

                                            <section>
                                                <h4 className="mb-3 text-sm font-semibold uppercase tracking-wider text-brand-text-secondary">File &amp; Tautan Penting</h4>
                                                <div className="space-y-2">
                                                    {[
                                                        { title: 'Brief / Moodboard', description: 'Link internal untuk tim', url: selectedEvent.driveLink, emptyText: 'Belum ada' },
                                                        { title: 'File dari Pengantin', description: 'Foto / dokumen diterima dari pengantin', url: selectedEvent.clientDriveLink, emptyText: 'Belum ada' },
                                                        { title: 'File Jadi (Hasil Akhir)', description: 'Link hasil dokumentasi untuk dikirim ke pengantin', url: selectedEvent.finalDriveLink, emptyText: 'Belum tersedia' },
                                                    ].map(file => (
                                                        <div key={file.title} className="flex items-center justify-between gap-3 rounded-xl border border-brand-border/40 bg-white/50 p-3">
                                                            <div className="min-w-0">
                                                                <p className="text-xs font-semibold text-brand-text-primary">{file.title}</p>
                                                                <p className="mt-0.5 text-xs text-brand-text-secondary">{file.description}</p>
                                                            </div>
                                                            {file.url ? (
                                                                <a href={file.url} target="_blank" rel="noopener noreferrer" className="shrink-0 rounded-lg border border-brand-border/50 bg-white px-3 py-1.5 text-xs font-semibold text-brand-accent hover:bg-brand-bg">Buka</a>
                                                            ) : <span className="shrink-0 text-xs italic text-brand-text-secondary">{file.emptyText}</span>}
                                                        </div>
                                                    ))}
                                                </div>
                                            </section>
                                        </div>
                                    )}

                                    {canDelete && (
                                        <section className="mt-6 rounded-2xl border border-brand-accent/20 bg-gradient-to-br from-white to-brand-accent/5 p-4 shadow-sm">
                                            <div className="flex items-start justify-between gap-3">
                                                <div className="flex items-center gap-2.5">
                                                    <span className="flex h-9 w-9 items-center justify-center rounded-xl grad-brand text-white">
                                                        <ListTodo className="h-5 w-5" />
                                                    </span>
                                                    <div>
                                                        <h4 className="font-bold text-brand-text-light">To-Do List</h4>
                                                        <p className="text-xs text-brand-text-secondary">Daftar tugas agenda ini</p>
                                                    </div>
                                                </div>
                                                <span className="shrink-0 rounded-full bg-brand-accent px-2.5 py-1 text-xs font-bold text-white">
                                                    {completedTaskCount}/{tasks.length} selesai
                                                </span>
                                            </div>
                                            <div className="mt-4 h-1.5 overflow-hidden rounded-full bg-[#E8EDF6]" role="progressbar" aria-label="Progres To-Do List" aria-valuemin={0} aria-valuemax={100} aria-valuenow={taskProgress}>
                                                <div className="h-full rounded-full bg-brand-accent transition-all" style={{ width: `${taskProgress}%` }} />
                                            </div>

                                            <div className="mt-3 space-y-2">
                                                {tasks.map(task => (
                                                    <div key={task.id} className={`flex items-center gap-2.5 rounded-xl border px-3 py-2.5 transition-colors ${task.completed ? 'border-[#E4EAF2] bg-[#F7F9FC]' : 'border-[#E3EAF5] bg-white hover:border-brand-accent/30'}`}>
                                                        <input
                                                            id={`calendar-task-${selectedEvent.id}-${task.id}`}
                                                            type="checkbox"
                                                            checked={task.completed}
                                                            onChange={(e) => onTaskToggle?.(task.id, e.target.checked)}
                                                            aria-label={`Tandai "${task.name}" ${task.completed ? 'belum selesai' : 'selesai'}`}
                                                            className="h-5 w-5 shrink-0 cursor-pointer rounded border-2 border-[#AAB8CC] text-brand-accent accent-brand-accent focus:ring-2 focus:ring-brand-accent/30"
                                                        />
                                                        <label htmlFor={`calendar-task-${selectedEvent.id}-${task.id}`} className={`min-w-0 flex-1 cursor-pointer break-words text-sm font-medium ${task.completed ? 'text-brand-text-secondary line-through' : 'text-brand-text-primary'}`}>
                                                            {task.name}
                                                        </label>
                                                        <button
                                                            type="button"
                                                            onClick={() => onTaskDelete?.(task.id)}
                                                            aria-label={`Hapus tugas ${task.name}`}
                                                            title="Hapus tugas"
                                                            className="mobile-touch-target mobile-touch-target-icon flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border border-red-100 bg-red-50 text-red-500 transition-colors hover:border-red-200 hover:bg-red-100 focus:outline-none focus:ring-2 focus:ring-red-300"
                                                        >
                                                            <Trash2 className="h-4 w-4" />
                                                        </button>
                                                    </div>
                                                ))}
                                                {tasks.length === 0 && (
                                                    <div className="rounded-xl border border-dashed border-[#CCD7E8] bg-white/70 px-3 py-4 text-center">
                                                        <p className="text-sm font-medium text-brand-text-secondary">Belum ada tugas</p>
                                                        <p className="mt-1 text-xs text-brand-text-secondary/80">Tambahkan tugas pertama untuk agenda ini.</p>
                                                    </div>
                                                )}
                                            </div>

                                            <form onSubmit={handleAddTask} className="mt-3 flex gap-2">
                                                <input
                                                    type="text"
                                                    value={taskDraft}
                                                    onChange={(e) => setTaskDraft(e.target.value)}
                                                    placeholder="Tulis tugas baru..."
                                                    aria-label="Tugas baru"
                                                    className="input-field min-w-0 flex-1 bg-white px-3 py-2 text-sm"
                                                />
                                                <button
                                                    type="submit"
                                                    disabled={!taskDraft.trim() || !onTaskAdd}
                                                    className="mobile-touch-target inline-flex min-h-11 shrink-0 items-center justify-center gap-1.5 rounded-xl bg-brand-accent px-3 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-brand-accent-hover focus:outline-none focus:ring-2 focus:ring-brand-accent/40 disabled:cursor-not-allowed disabled:bg-brand-accent/40 disabled:shadow-none"
                                                >
                                                    <Plus className="h-4 w-4" />
                                                    Tambah
                                                </button>
                                            </form>
                                            {tasks.length > 0 && completedTaskCount === tasks.length && (
                                                <p className="mt-3 flex items-center gap-1.5 text-xs font-semibold text-emerald-600">
                                                    <Check className="h-4 w-4" /> Semua tugas selesai
                                                </p>
                                            )}
                                        </section>
                                    )}
                                </div>
                            )}

                            {activeTab === 'notes' && (
                                <div className="p-4 sm:p-6">
                                    <h4 className="font-semibold text-brand-text-light mb-4 text-sm uppercase tracking-wider text-brand-text-secondary">Keterangan</h4>
                                    {selectedEvent.clientId === 'INTERNAL' ? (
                                        <form onSubmit={onSubmit} className="space-y-3">
                                            <textarea
                                                name="notes"
                                                value={eventForm.notes}
                                                onChange={onFormChange}
                                                rows={4}
                                                placeholder="Tulis keterangan acara..."
                                                aria-label="Keterangan acara"
                                                className="input-field w-full bg-white/80 custom-scrollbar"
                                            />
                                            <button type="submit" className="button-primary">Simpan Keterangan</button>
                                        </form>
                                    ) : canEditProjectNotes ? (
                                        <div className="space-y-3">
                                            {isEditingProjectNotes ? (
                                                <form onSubmit={handleProjectNotesSubmit} className="space-y-3">
                                                    <textarea
                                                        value={projectNotesDraft}
                                                        onChange={e => setProjectNotesDraft(e.target.value)}
                                                        rows={4}
                                                        placeholder="Tulis keterangan acara..."
                                                        aria-label="Keterangan acara"
                                                        className="input-field w-full bg-white/80 custom-scrollbar"
                                                    />
                                                    <div className="flex flex-wrap gap-2">
                                                        <button
                                                            type="button"
                                                            disabled={isSavingProjectNotes}
                                                            onClick={() => {
                                                                setProjectNotesDraft(selectedEvent.notes || '');
                                                                setProjectNotesMessage('');
                                                                setIsEditingProjectNotes(false);
                                                            }}
                                                            className="button-secondary inline-flex items-center gap-1.5 disabled:cursor-not-allowed disabled:opacity-60"
                                                        >
                                                            <X className="h-4 w-4" /> Batal
                                                        </button>
                                                        <button type="submit" disabled={isSavingProjectNotes} className="button-primary inline-flex items-center gap-1.5 disabled:cursor-not-allowed disabled:opacity-60">
                                                            <Save className="h-4 w-4" />
                                                            {isSavingProjectNotes ? 'Menyimpan...' : 'Simpan Keterangan'}
                                                        </button>
                                                    </div>
                                                </form>
                                            ) : (
                                                <>
                                                    {selectedEvent.notes ? (
                                                        <p className="whitespace-pre-wrap text-sm text-brand-text-primary">{selectedEvent.notes}</p>
                                                    ) : (
                                                        <p className="text-sm italic text-brand-text-secondary">Belum ada keterangan.</p>
                                                    )}
                                                    <button type="button" onClick={() => setIsEditingProjectNotes(true)} className="button-secondary inline-flex items-center gap-1.5">
                                                        <Pencil className="h-4 w-4" /> Edit Keterangan
                                                    </button>
                                                </>
                                            )}
                                            {projectNotesMessage && <p role="status" className="text-sm text-brand-text-secondary">{projectNotesMessage}</p>}
                                        </div>
                                    ) : onNavigateToProject && !selectedEvent.id.endsWith('-deadline') ? (
                                        <div>
                                            {selectedEvent.notes ? (
                                                <p className="mb-4 text-sm text-brand-text-primary whitespace-pre-wrap">{selectedEvent.notes}</p>
                                            ) : (
                                                <p className="mb-4 text-sm text-brand-text-secondary italic">Belum ada keterangan.</p>
                                            )}
                                            <button onClick={() => onNavigateToProject(selectedEvent.id)} className="button-secondary">
                                                Tambah Keterangan di Halaman Acara Agenda
                                            </button>
                                        </div>
                                    ) : selectedEvent.notes ? (
                                        <p className="text-sm text-brand-text-primary whitespace-pre-wrap">{selectedEvent.notes}</p>
                                    ) : (
                                        <p className="text-sm text-brand-text-secondary italic">Belum ada keterangan.</p>
                                    )}
                                </div>
                            )}
                        </div>

                        <div className="p-4 sm:p-6 border-t border-brand-border/40 space-y-2 shrink-0 bg-white/30">
                            {selectedEvent.clientId !== 'INTERNAL' && !selectedEvent.id.endsWith('-deadline') && (
                                <button
                                    type="button"
                                    onClick={() => setIsTeamBriefingOpen(true)}
                                    className="button-secondary w-full inline-flex items-center justify-center gap-2 !border-emerald-700 !bg-emerald-600 !text-white hover:!bg-emerald-700"
                                >
                                    <MessageCircle className="h-4 w-4" /> Chat Briefing Acara Pernikahan
                                </button>
                            )}
                            {selectedEvent.clientId === 'INTERNAL' ? (
                                <button onClick={() => onSetMode('edit')} className="button-primary w-full">Edit Detail Acara Agenda</button>
                            ) : onNavigateToProject && !selectedEvent.id.endsWith('-deadline') ? (
                                <button onClick={() => onNavigateToProject(selectedEvent.id)} className="button-primary w-full inline-flex items-center justify-center gap-2">
                                    <FolderKanbanIcon className="w-5 h-5" /> Edit di Halaman Acara Agenda
                                </button>
                            ) : (
                                <button onClick={() => onSetMode('edit')} className="button-primary w-full">Lihat Detail (Baca Saja)</button>
                            )}
                            {selectedEvent.clientId === 'INTERNAL' && (
                                <button
                                    onClick={onDelete}
                                    className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-sm font-semibold text-red-600 transition-colors hover:bg-red-100"
                                >
                                    <Trash2 className="h-4 w-4" /> Hapus Agenda
                                </button>
                            )}
                            {!profile.eventTypes?.includes(selectedEvent.projectType) && (
                                <p className="text-xs text-brand-text-secondary mt-2 text-center">Acara Agenda pengantin hanya dapat diedit di halamannya langsung.</p>
                            )}
                        </div>
                    </div>
                ) : (
                    <div className="p-6 relative bg-white/30 h-full overflow-y-auto custom-scrollbar">
                        <form onSubmit={onSubmit} className="space-y-5 animate-fade-in form-compact">
                            <div className="input-group"><input type="text" id="eventName" name="projectName" value={eventForm.projectName} onChange={onFormChange} className="input-field bg-white/80" placeholder=" " required /><label htmlFor="eventName" className="input-label">Nama Acara Agenda</label></div>
                            <div className="input-group"><select name="projectType" id="projectType" value={eventForm.projectType} onChange={onFormChange} className="input-field bg-white/80">{(profile.eventTypes || []).map(type => <option key={type} value={type}>{type}</option>)}</select><label htmlFor="projectType" className="input-label">Jenis Acara Agenda</label></div>
                            <div className="input-group"><input type="date" id="eventDate" name="date" value={eventForm.date} onChange={onFormChange} className="input-field bg-white/80" placeholder=" " required /><label htmlFor="eventDate" className="input-label">Tanggal</label></div>
                            <div className="grid grid-cols-2 gap-4"><div className="input-group"><input type="time" id="startTime" name="startTime" value={eventForm.startTime} onChange={onFormChange} className="input-field bg-white/80" placeholder=" " /><label htmlFor="startTime" className="input-label">Mulai</label></div><div className="input-group"><input type="time" id="endTime" name="endTime" value={eventForm.endTime} onChange={onFormChange} className="input-field bg-white/80" placeholder=" " /><label htmlFor="endTime" className="input-label">Selesai</label></div></div>
                            <div className="input-group"><input type="text" id="eventLocation" name="location" value={eventForm.location || ''} onChange={onFormChange} className="input-field bg-white/80" placeholder=" " /><label htmlFor="eventLocation" className="input-label">Lokasi (Opsional)</label></div>
                            <div className="input-group"><input type="url" id="imageUrl" name="image" value={eventForm.image} onChange={onFormChange} className="input-field bg-white/80" placeholder=" " /><label htmlFor="imageUrl" className="input-label">URL Gambar Sampul (Opsional)</label></div>
                            <div className="input-group"><textarea name="notes" id="eventNotes" value={eventForm.notes} onChange={onFormChange} className="input-field bg-white/80 custom-scrollbar" rows={3} placeholder=" "></textarea><label htmlFor="eventNotes" className="input-label">Keterangan</label></div>
                            <div className="flex justify-end gap-3 pt-6 pb-2 border-t border-brand-border/40">
                                {selectedEvent && canDelete && (
                                    <button type="button" onClick={onDelete} className="text-red-500 hover:text-red-600 hover:bg-red-50 px-3 py-2 rounded-lg text-sm font-semibold transition-colors mr-auto">Hapus</button>
                                )}
                                <button type="button" onClick={mode === 'edit' && selectedEvent ? () => onSetMode('detail') : onClose} className="button-secondary shadow-sm">Batal</button>
                                <button type="submit" className="button-primary shadow-md">{selectedEvent ? 'Update Acara Agenda' : 'Simpan Acara Agenda'}</button>
                            </div>
                        </form>
                    </div>
                )}
            </div>
        </div>
        </div>
        {selectedEvent && (
            <ProjectBriefingModal
                isOpen={isTeamBriefingOpen}
                onClose={() => setIsTeamBriefingOpen(false)}
                project={selectedEvent}
                briefingData={generateProjectBriefing(selectedEvent, profile)}
            />
        )}
        </>
    );
};
