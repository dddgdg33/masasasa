import React, { useState } from 'react';
import { Profile, Project, ProjectStatusConfig, SubStatusConfig } from '../../../types';
import { generateUUID } from '../../../utils/uuid';
import Modal from '../../../shared/ui/Modal';
import { PencilIcon, PlusIcon, Trash2Icon } from '../../../constants';
import { upsertProfile } from '../../../services/profile';
import { appAlert, confirmDialog } from '../../../shared/ui/ConfirmDialog';

interface ProjectStatusManagerProps {
    config: ProjectStatusConfig[];
    onConfigChange: (newConfig: ProjectStatusConfig[]) => void;
    projects: Project[];
    profile: Profile;
    onAddDefaultStatuses?: () => void;
}

const INITIAL_FORM_STATE = {
    name: '',
    color: '#64748b',
    note: '',
    defaultProgress: undefined as number | undefined,
    subStatuses: [] as SubStatusConfig[],
};

const ProjectStatusManager: React.FC<ProjectStatusManagerProps> = ({
    config,
    onConfigChange,
    projects,
    profile,
    onAddDefaultStatuses,
}) => {
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [isDeleting, setIsDeleting] = useState(false);
    const [modalMode, setModalMode] = useState<'add' | 'edit'>('add');
    const [selectedStatus, setSelectedStatus] = useState<ProjectStatusConfig | null>(null);
    const [form, setForm] = useState(INITIAL_FORM_STATE);

    const handleOpenModal = (mode: 'add' | 'edit', status?: ProjectStatusConfig) => {
        setModalMode(mode);
        if (mode === 'edit' && status) {
            setSelectedStatus(status);
            setForm({
                name: status.name,
                color: status.color,
                note: status.note,
                defaultProgress: (status as any).defaultProgress,
                subStatuses: [...status.subStatuses],
            });
        } else {
            setSelectedStatus(null);
            setForm(INITIAL_FORM_STATE);
        }
        setIsModalOpen(true);
    };

    const handleCloseModal = () => setIsModalOpen(false);

    const handleFormChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        if (name === 'defaultProgress') {
            const num = value === '' ? undefined : Math.max(0, Math.min(100, Math.round(Number(value))));
            setForm(prev => ({ ...prev, [name]: num }));
        } else {
            setForm(prev => ({ ...prev, [name]: value }));
        }
    };

    const handleSubStatusChange = (index: number, e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        const newSubStatuses = [...form.subStatuses];
        newSubStatuses[index] = { ...newSubStatuses[index], [name]: value };
        setForm(prev => ({ ...prev, subStatuses: newSubStatuses }));
    };

    const addSubStatus = () => {
        setForm(prev => ({ ...prev, subStatuses: [...prev.subStatuses, { name: '', note: '' }] }));
    };

    const removeSubStatus = (index: number) => {
        const newSubStatuses = [...form.subStatuses];
        newSubStatuses.splice(index, 1);
        setForm(prev => ({ ...prev, subStatuses: newSubStatuses }));
    };

    const persistConfig = async (nextConfig: ProjectStatusConfig[], actionLabel: string) => {
        try {
            await upsertProfile({ id: profile.id, projectStatusConfig: nextConfig } as any);
        } catch (err: any) {
            console.error(`[Settings] ${actionLabel} project status config failed:`, err);
            onConfigChange(config);
            const verb = actionLabel === 'Save' ? 'menyimpan' : actionLabel === 'Update' ? 'mengupdate' : 'menghapus';
            appAlert(`Gagal ${verb} Progres Acara Pernikahan Pengantin: ` + (err?.message || 'Coba lagi.'));
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (isSubmitting) return;
        setIsSubmitting(true);
        try {
            const filteredSubStatuses = form.subStatuses.filter(sub => sub.name.trim() !== '');
            if (modalMode === 'add') {
                const newStatus: ProjectStatusConfig = {
                    id: generateUUID(),
                    ...form,
                    subStatuses: filteredSubStatuses,
                };
                const newConfig = [...config, newStatus];
                onConfigChange(newConfig);
                await persistConfig(newConfig, 'Save');
            } else if (selectedStatus) {
                const updatedConfig = config.map(status =>
                    status.id === selectedStatus.id
                        ? { ...status, ...form, subStatuses: filteredSubStatuses }
                        : status,
                );
                onConfigChange(updatedConfig);
                await persistConfig(updatedConfig, 'Update');
            }
            handleCloseModal();
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleDelete = async (statusId: string) => {
        if (isDeleting) return;
        const status = config.find(item => item.id === statusId);
        if (!status) return;

        const isUsed = projects.some(project => project.status === status.name);
        if (isUsed) {
            appAlert(`Status "${status.name}" tidak dapat dihapus karena sedang digunakan oleh Acara Pernikahan.`);
            return;
        }

        if (await confirmDialog(`Yakin ingin menghapus status "${status.name}"?`)) {
            const previousConfig = config;
            const newConfig = config.filter(item => item.id !== statusId);
            onConfigChange(newConfig);
            setIsDeleting(true);
            try {
                await persistConfig(newConfig, 'Delete');
            } catch (err) {
                console.error('[ProjectStatusManager] Failed to delete status:', err);
                onConfigChange(previousConfig);
                appAlert('Gagal menghapus status di database. Perubahan dibatalkan.');
            } finally {
                setIsDeleting(false);
            }
        }
    };

    return (
        <div>
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 mb-4 md:mb-6">
                <h3 className="text-sm md:text-lg font-semibold text-brand-text-light">Manajemen Progres Acara Pernikahan Pengantin</h3>
                <div className="flex flex-wrap gap-2 w-full sm:w-auto">
                    {onAddDefaultStatuses && (
                        <button onClick={onAddDefaultStatuses} className="button-secondary inline-flex items-center gap-1.5 text-xs px-3 py-2 md:text-sm md:px-4 md:py-2.5">
                            + Tambah dari saran default
                        </button>
                    )}
                    <button onClick={() => handleOpenModal('add')} className="button-primary inline-flex items-center gap-1.5 w-full sm:w-auto text-xs px-3 py-2 md:text-sm md:px-4 md:py-2.5">
                        <PlusIcon className="w-4 h-4 md:w-5 md:h-5" /> Tambah Status
                    </button>
                </div>
            </div>
            <div className="space-y-2 md:space-y-4">
                {config.map(status => (
                    <div key={status.id} className="px-2.5 py-2 sm:p-3 md:p-4 bg-brand-bg rounded-lg">
                        <div className="flex justify-between items-center">
                            <div className="flex items-center gap-2 md:gap-3">
                                <span className="w-2.5 h-2.5 md:w-4 md:h-4 rounded-full flex-shrink-0" style={{ backgroundColor: status.color }}></span>
                                <span className="font-semibold text-sm md:text-base text-brand-text-light leading-tight">{status.name}</span>
                            </div>
                            <div className="flex items-center gap-1 md:gap-2">
                                <button onClick={() => handleOpenModal('edit', status)} disabled={isSubmitting || isDeleting} title="Edit Status" aria-label="Edit Status" className="p-1 md:p-2 !min-h-0 !h-auto text-brand-text-secondary hover:bg-brand-input rounded-full disabled:opacity-50"><PencilIcon className="w-3.5 h-3.5 md:w-5 md:h-5" /></button>
                                <button onClick={() => handleDelete(status.id)} disabled={isSubmitting || isDeleting} title="Hapus Status" aria-label="Hapus Status" className="p-1 md:p-2 !min-h-0 !h-auto text-brand-text-secondary hover:bg-brand-input rounded-full disabled:opacity-50"><Trash2Icon className="w-3.5 h-3.5 md:w-5 md:h-5" /></button>
                            </div>
                        </div>
                        {status.subStatuses.length > 0 && (
                            <div className="mt-1.5 md:mt-3 pt-1.5 md:pt-3 border-t border-brand-border/50 pl-4 md:pl-7 space-y-1 md:space-y-2">
                                {status.subStatuses.map((sub, index) => (
                                    <div key={index}><p className="text-xs md:text-sm font-medium text-brand-text-primary leading-tight">{sub.name}</p><p className="text-[10px] md:text-xs text-brand-text-secondary leading-tight">{sub.note}</p></div>
                                ))}
                            </div>
                        )}
                    </div>
                ))}
            </div>

            <Modal isOpen={isModalOpen} onClose={handleCloseModal} title={modalMode === 'add' ? 'Tambah Status Baru' : `Edit Status: ${selectedStatus?.name}`}>
                <form onSubmit={handleSubmit} className="space-y-4 form-compact form-compact--ios-scale">
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                        <div className="input-group md:col-span-2"><input type="text" id="name" name="name" value={form.name} onChange={handleFormChange} className="input-field" required placeholder=" " /><label htmlFor="name" className="input-label">Nama Status</label></div>
                        <div className="input-group"><input type="color" id="color" name="color" value={form.color} onChange={handleFormChange} className="input-field !p-1 h-12" /><label htmlFor="color" className="input-label">Warna</label></div>
                        <div className="input-group"><input type="number" min={0} max={100} id="defaultProgress" name="defaultProgress" value={form.defaultProgress ?? ''} onChange={handleFormChange} className="input-field" placeholder=" " /><label htmlFor="defaultProgress" className="input-label">Default Progress (%)</label></div>
                    </div>
                    <div className="input-group"><textarea id="note" name="note" value={form.note} onChange={e => setForm(p => ({ ...p, note: e.target.value }))} className="input-field" rows={2} placeholder=" " /><label htmlFor="note" className="input-label">Catatan/Deskripsi Status</label></div>

                    <div>
                        <h4 className="text-base font-semibold text-brand-text-light mb-2">Sub-Status</h4>
                        <div className="space-y-3 max-h-48 overflow-y-auto pr-2">
                            {form.subStatuses.map((sub, index) => (
                                <div key={index} className="p-3 bg-brand-bg rounded-lg grid grid-cols-1 md:grid-cols-2 gap-3 items-center">
                                    <div className="input-group !mt-0"><input type="text" name="name" value={sub.name} onChange={e => handleSubStatusChange(index, e)} placeholder="Nama Sub-Status" className="input-field !p-2 !text-sm" /></div>
                                    <div className="flex items-center gap-2">
                                        <div className="input-group flex-grow !mt-0"><input type="text" name="note" value={sub.note} onChange={e => handleSubStatusChange(index, e)} placeholder="Catatan" className="input-field !p-2 !text-sm" /></div>
                                        <button type="button" onClick={() => removeSubStatus(index)} className="p-2 text-brand-danger hover:bg-brand-danger/10 rounded-full"><Trash2Icon className="w-4 h-4" /></button>
                                    </div>
                                </div>
                            ))}
                        </div>
                        <button type="button" onClick={addSubStatus} className="text-sm font-semibold text-brand-accent hover:underline mt-2">+ Tambah Sub-Status</button>
                    </div>

                    <div className="flex justify-end gap-3 pt-6 border-t border-brand-border">
                        <button type="button" onClick={handleCloseModal} className="button-secondary">Batal</button>
                        <button type="submit" disabled={isSubmitting} className="button-primary">{isSubmitting ? 'Menyimpan...' : (modalMode === 'add' ? 'Simpan Status' : 'Update Status')}</button>
                    </div>
                </form>
            </Modal>
        </div>
    );
};

export default ProjectStatusManager;
