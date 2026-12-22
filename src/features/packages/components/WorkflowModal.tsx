import React, { useState, useEffect, useRef } from 'react';
import { WorkflowItem, Profile, PublicPageConfig } from '../../../types';
import { getWorkflows } from '../workflows';
import { getProfile } from '../../../services/profile';
import {
    List,
    X,
    Plus,
    Trash2,
    Copy,
    Check
} from 'lucide-react';
import { appAlert, confirmDialog } from '../../../shared/ui/ConfirmDialog';
import { AutoResizeTextarea } from '../../../shared/ui/AutoResizeTextarea';

interface WorkflowModalProps {
    isOpen: boolean;
    onClose: () => void;
    profile: Profile;
    onSaveWorkflows: (workflows: WorkflowItem[]) => Promise<void>;
    showNotification: (message: string) => void;
}

const STANDARD_TIMELINE = "Konsep & Konsultasi Awal → H-60\nSurvey Lokasi & Rundown → H-30\nTechnical Meeting Tim → H-7\nPelaksanaan Acara → Hari H\nSerah Terima Hasil → H+14";

export const WorkflowModal: React.FC<WorkflowModalProps> = ({
    isOpen,
    onClose,
    profile,
    onSaveWorkflows,
    showNotification,
}) => {
    const [workflows, setWorkflows] = useState<WorkflowItem[]>([]);
    const [isSaving, setIsSaving] = useState(false);
    const [errorMsg, setErrorMsg] = useState('');
    const wasOpen = useRef(false);
    const savingRef = useRef(false);

    // Initialize workflows from profile or defaults
    useEffect(() => {
        if (!isOpen) {
            wasOpen.current = false;
            return;
        }
        if (wasOpen.current) return;
        wasOpen.current = true;

        let cancelled = false;

        const applyConfig = (config?: PublicPageConfig) => {
            if (cancelled) return;
            setWorkflows(getWorkflows(config));
        };

        if (
            profile.publicPageConfig?.workflows?.length ||
            profile.publicPageConfig?.weddingWorkflow?.title ||
            profile.publicPageConfig?.smallEventWorkflow?.title
        ) {
            applyConfig(profile.publicPageConfig);
        } else {
            getProfile()
                .then((fresh) => applyConfig(fresh?.publicPageConfig))
                .catch(() => applyConfig(undefined));
        }

        setErrorMsg('');
        return () => {
            cancelled = true;
        };
    }, [isOpen, profile.publicPageConfig]);

    if (!isOpen) return null;

    const updateWorkflowTitle = (id: string, title: string) => {
        if (errorMsg) setErrorMsg('');
        setWorkflows(prev => prev.map(w => (w.id === id ? { ...w, title } : w)));
    };

    const updateWorkflowTimeline = (id: string, raw: string) => {
        if (errorMsg) setErrorMsg('');
        setWorkflows(prev => prev.map(w => (w.id === id ? { ...w, timeline: raw.split('\n') } : w)));
    };

    const handleAddWorkflow = () => {
        setErrorMsg('');
        setWorkflows(prev => [...prev, { id: `wf-${Date.now()}`, title: '', timeline: [''] }]);
    };

    const handleDuplicate = (wf: WorkflowItem) => {
        const newWf: WorkflowItem = {
            id: `wf-${Date.now()}`,
            title: `${wf.title} (Salinan)`,
            timeline: [...wf.timeline]
        };
        setWorkflows(prev => [...prev, newWf]);
        showNotification(`Workflow "${newWf.title}" ditambahkan ke daftar. Klik Simpan Semua Workflow untuk menyimpan.`);
    };

    const handleDelete = async (wfId: string, title: string) => {
        if (workflows.length <= 1) {
            appAlert('Minimal harus memiliki 1 workflow template.');
            return;
        }
        if (await confirmDialog(`Hapus workflow "${title || 'tanpa judul'}"?`)) {
            setWorkflows(prev => prev.filter(w => w.id !== wfId));
            showNotification(`Workflow "${title || 'tanpa judul'}" dihapus dari daftar. Klik Simpan Semua Workflow untuk menyimpan.`);
        }
    };

    const handleSaveAll = async () => {
        if (workflows.length === 0) {
            appAlert('Minimal harus ada 1 workflow.');
            return;
        }

        const sanitized = workflows.map(w => ({
            ...w,
            title: w.title.trim(),
            timeline: w.timeline.map(line => line.trim()).filter(line => line.length > 0),
        }));

        const invalid = sanitized.findIndex(w => !w.title || w.timeline.length === 0);
        if (invalid !== -1) {
            setErrorMsg(`Workflow #${invalid + 1} harus punya judul dan minimal 1 tahapan timeline.`);
            return;
        }

        if (savingRef.current) return;
        savingRef.current = true;

        setIsSaving(true);
        try {
            await onSaveWorkflows(sanitized);
            onClose();
        } catch (err) {
            console.error('Error saving workflows:', err);
            appAlert('Gagal menyimpan workflow. Silakan coba lagi.');
        } finally {
            savingRef.current = false;
            setIsSaving(false);
        }
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/60 backdrop-blur-sm animate-fade-in overflow-y-auto">
            <div className="bg-white rounded-2xl border border-[#EAEFF4] shadow-2xl max-w-2xl w-full p-4 sm:p-6 space-y-4 animate-scale-up my-auto max-h-[92vh] flex flex-col">
                {/* Header */}
                <div className="flex items-center justify-between pb-3 border-b border-[#EAEFF4]">
                    <div className="flex items-center gap-2.5">
                        <div className="w-9 h-9 rounded-xl grad-orange flex items-center justify-center text-white">
                            <List className="w-5 h-5" />
                        </div>
                        <div>
                            <div className="flex items-center gap-2">
                                <h3 className="font-bold text-base sm:text-lg text-[#2A3547]">
                                    Kelola Workflow & Timeline
                                </h3>
                                <span className="text-[11px] font-bold solid-orange text-white px-2 py-0.5 rounded-full">
                                    {workflows.length} Template
                                </span>
                            </div>
                            <p className="text-xs text-[#5A6A85] mt-0.5">
                                Atur judul dan tahapan timeline alur kerja yang tampil di halaman katalog publik.
                            </p>
                        </div>
                    </div>
                    <button
                        type="button"
                        onClick={onClose}
                        className="p-1.5 rounded-lg text-[#5A6A85] hover:text-[#2A3547] hover:bg-[#F4F6F9] transition-colors cursor-pointer"
                    >
                        <X className="w-5 h-5" />
                    </button>
                </div>

                {/* Content Body */}
                <div className="space-y-3 overflow-y-auto flex-1 pr-1">
                    <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-[#5A6A85] uppercase tracking-wider">
                            Daftar Workflow Aktif ({workflows.length})
                        </span>
                        <button
                            type="button"
                            onClick={handleAddWorkflow}
                            className="px-3 py-1.5 rounded-xl bg-brand-accent hover:bg-brand-accent-hover text-white font-semibold text-xs transition-all flex items-center gap-1.5 shadow-brand-accent/20 cursor-pointer"
                        >
                            <Plus className="w-3.5 h-3.5" />
                            <span>Tambah Workflow Baru</span>
                        </button>
                    </div>

                    {errorMsg && (
                        <div className="p-2.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-medium">
                            {errorMsg}
                        </div>
                    )}

                    {/* Editable Workflow List */}
                    <div className="space-y-3">
                        {workflows.map((wf, idx) => (
                            <div
                                key={wf.id || idx}
                                className="bg-white rounded-xl border border-[#EAEFF4] hover:border-orange-600/50 p-3.5 sm:p-4 space-y-3 transition-all shadow-sm"
                            >
                                <div className="flex items-center justify-between gap-2">
                                    <div className="flex items-center gap-2">
                                        <span className="w-5 h-5 rounded-md solid-orange text-white font-bold text-xs flex items-center justify-center flex-shrink-0">
                                            {idx + 1}
                                        </span>
                                        <span className="text-[10px] font-bold text-[#5A6A85] uppercase tracking-wider">
                                            Workflow {idx + 1}
                                        </span>
                                    </div>
                                    <div className="flex items-center gap-1 flex-shrink-0">
                                        <button
                                            type="button"
                                            onClick={() => handleDuplicate(wf)}
                                            className="p-1.5 rounded-lg text-[#5A6A85] hover:text-green-600 hover:bg-green-600/10 transition-colors"
                                            title="Duplikasi workflow"
                                        >
                                            <Copy className="w-4 h-4" />
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => handleDelete(wf.id, wf.title)}
                                            className="p-1.5 rounded-lg text-[#5A6A85] hover:text-red-600 hover:bg-red-600/10 transition-colors"
                                            title="Hapus workflow"
                                        >
                                            <Trash2 className="w-4 h-4" />
                                        </button>
                                    </div>
                                </div>

                                <div>
                                    <label className="block text-xs font-bold text-[#2A3547] mb-1.5 uppercase tracking-wider">
                                        Judul Workflow / Layanan <span className="text-rose-500">*</span>
                                    </label>
                                    <input
                                        type="text"
                                        value={wf.title}
                                        onChange={(e) => updateWorkflowTitle(wf.id, e.target.value)}
                                        placeholder="Contoh: Wedding Timeline, Lamaran & Sangjit Timeline, Acara Resepsi..."
                                        className="w-full px-3.5 py-2.5 rounded-xl border border-[#EAEFF4] bg-white focus:border-brand-accent text-sm text-[#2A3547] font-medium outline-none transition-all placeholder:text-[#5A6A85]/50"
                                    />
                                </div>

                                <div>
                                    <div className="flex items-center justify-between mb-1.5">
                                        <label className="block text-xs font-bold text-[#2A3547] uppercase tracking-wider">
                                            Tahapan Timeline (1 baris per langkah) <span className="text-rose-500">*</span>
                                        </label>
                                        <span className="text-[10px] text-[#5A6A85]">
                                            {wf.timeline.filter(line => line.trim().length > 0).length} langkah
                                        </span>
                                    </div>
                                    <AutoResizeTextarea
                                        value={wf.timeline.join('\n')}
                                        onChange={(e) => updateWorkflowTimeline(wf.id, e.target.value)}
                                        placeholder={"Konsep Acara Pernikahan / Awal → H-90\nPemilihan Vendor / Detail → H-60\nPersiapan Final (Technical Meeting) → H-14\nPelaksanaan Acara Pernikahan → Hari H\nPenyelesaian / Review Akhir → H+7\nSerah Terima Dokumentasi / Laporan → H+30"}
                                        className="w-full min-h-[8rem] px-3.5 py-2.5 rounded-xl border border-[#EAEFF4] bg-white focus:border-brand-accent text-xs sm:text-sm font-mono text-[#2A3547] outline-none transition-all resize-none overflow-hidden leading-relaxed"
                                    />
                                    <div className="flex flex-wrap items-center gap-1.5 mt-2">
                                        <span className="text-[10px] font-semibold text-[#5A6A85]">Contoh cepat:</span>
                                        <button
                                            type="button"
                                            onClick={() => updateWorkflowTimeline(wf.id, STANDARD_TIMELINE)}
                                            className="text-[10px] px-2 py-0.5 rounded-md bg-brand-accent/10 text-brand-accent hover:bg-brand-accent/20 font-medium transition-colors"
                                        >
                                            + Format H-Minus Standar
                                        </button>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Footer */}
                <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2.5 pt-3 border-t border-[#EAEFF4]">
                    <div className="flex items-center gap-2">
                        <button
                            type="button"
                            onClick={onClose}
                            className="flex-1 sm:flex-initial py-2.5 px-4 rounded-xl border border-[#EAEFF4] bg-white hover:bg-[#F4F6F9] text-[#5A6A85] font-semibold text-xs transition-colors cursor-pointer"
                        >
                            Batal
                        </button>
                        <button
                            type="button"
                            onClick={handleSaveAll}
                            disabled={isSaving}
                            className="flex-1 sm:flex-initial py-2.5 px-5 rounded-xl bg-orange-600 hover:bg-orange-700 text-white font-semibold text-xs transition-all shadow-orange-600/25 disabled:opacity-50 flex items-center justify-center gap-2 cursor-pointer"
                        >
                            {isSaving ? (
                                <span>Menyimpan...</span>
                            ) : (
                                <>
                                    <Check className="w-4 h-4" />
                                    <span>Simpan Semua Workflow</span>
                                </>
                            )}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};
