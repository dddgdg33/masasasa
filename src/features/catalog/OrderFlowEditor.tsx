import React, { useEffect, useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { ArrowDown, ArrowUp, Loader2, Plus, Save, Trash2 } from 'lucide-react';
import { PackageOrderFlowStep } from '../../types';
import {
  createPackageOrderFlowStep,
  deletePackageOrderFlowStep,
  updatePackageOrderFlowStep,
} from '../../services/packageOrderFlow';
import { usePackageOrderFlowQuery } from '../../hooks/queries';
import { useSupabaseRealtimeRefresh } from '../../hooks/useSupabaseRealtimeRefresh';

interface OrderFlowEditorProps {
  showNotification: (message: string, duration?: number) => void;
}

interface FlowDraft {
  id: string | null;
  title: string;
  description: string;
  detailTitle: string;
  detail: string;
}

const emptyDraft = (): FlowDraft => ({
  id: null,
  title: '',
  description: '',
  detailTitle: '',
  detail: '',
});

const toDraft = (step: PackageOrderFlowStep): FlowDraft => ({
  id: step.id,
  title: step.title,
  description: step.description,
  detailTitle: step.detailTitle,
  detail: step.detail,
});

const inputClass =
  'w-full rounded-lg border border-brand-border bg-white px-3 py-2 text-sm text-brand-text-primary outline-none transition focus:border-brand-accent focus:ring-2 focus:ring-brand-accent/20';

const iconButtonClass =
  'flex h-9 w-9 items-center justify-center rounded-lg border border-brand-border text-brand-text-secondary transition hover:border-brand-accent hover:text-brand-accent disabled:opacity-40 disabled:hover:border-brand-border disabled:hover:text-brand-text-secondary';

/**
 * Editor "Alur Pemesanan" — konten global yang tampil di bagian bawah halaman
 * publik /katalog-paket. Perubahan disimpan sekaligus lewat tombol Simpan.
 */
const OrderFlowEditor: React.FC<OrderFlowEditorProps> = ({ showNotification }) => {
  const queryClient = useQueryClient();
  const { data: steps = [], isLoading } = usePackageOrderFlowQuery();
  const [drafts, setDrafts] = useState<FlowDraft[]>([]);
  const [removedIds, setRemovedIds] = useState<string[]>([]);
  const [dirty, setDirty] = useState(false);
  const [saving, setSaving] = useState(false);

  useSupabaseRealtimeRefresh('package-order-flow', ['package_order_flow'], () =>
    queryClient.invalidateQueries({ queryKey: ['packageOrderFlow'] }),
  );

  // Sinkronkan draft dari server selama belum ada perubahan lokal yang tertunda.
  useEffect(() => {
    if (dirty) return;
    setDrafts(steps.map(toDraft));
    setRemovedIds([]);
  }, [steps, dirty]);

  const updateDraft = <K extends keyof FlowDraft>(index: number, key: K, value: FlowDraft[K]) => {
    setDirty(true);
    setDrafts(current => current.map((draft, i) => (i === index ? { ...draft, [key]: value } : draft)));
  };

  const addStep = () => {
    setDirty(true);
    setDrafts(current => [...current, emptyDraft()]);
  };

  const removeStep = (index: number) => {
    setDirty(true);
    setDrafts(current => {
      const target = current[index];
      if (target?.id) setRemovedIds(ids => [...ids, target.id as string]);
      return current.filter((_, i) => i !== index);
    });
  };

  const moveStep = (index: number, delta: number) => {
    setDirty(true);
    setDrafts(current => {
      const target = index + delta;
      if (target < 0 || target >= current.length) return current;
      const next = [...current];
      [next[index], next[target]] = [next[target], next[index]];
      return next;
    });
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      for (const id of removedIds) {
        await deletePackageOrderFlowStep(id);
      }
      for (let index = 0; index < drafts.length; index += 1) {
        const draft = drafts[index];
        const payload = {
          stepOrder: index + 1,
          title: draft.title.trim(),
          description: draft.description.trim(),
          detailTitle: draft.detailTitle.trim(),
          detail: draft.detail.trim(),
        };
        if (draft.id) {
          await updatePackageOrderFlowStep(draft.id, payload);
        } else {
          await createPackageOrderFlowStep(payload);
        }
      }
      setDirty(false);
      setRemovedIds([]);
      await queryClient.invalidateQueries({ queryKey: ['packageOrderFlow'] });
      showNotification('Alur pemesanan berhasil disimpan.');
    } catch (saveError) {
      console.error('[OrderFlow] Save failed:', saveError);
      showNotification('Gagal menyimpan alur pemesanan.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <section className="mt-8 rounded-2xl border border-brand-border bg-white p-5 sm:p-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="text-lg font-bold text-brand-text-primary">Alur Pemesanan</h2>
          <p className="mt-1 text-sm text-brand-text-secondary">
            Konten global untuk semua paket, tampil di bagian bawah halaman publik{' '}
            <span className="font-semibold">/katalog-paket</span>.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={addStep}
            className="inline-flex items-center gap-1.5 rounded-xl border border-brand-border bg-white px-3.5 py-2.5 text-sm font-semibold text-brand-text-primary transition hover:border-brand-accent hover:text-brand-accent"
          >
            <Plus className="h-4 w-4" /> Tambah langkah
          </button>
          <button
            type="button"
            onClick={handleSave}
            disabled={saving || !dirty}
            className="inline-flex items-center gap-1.5 rounded-xl bg-brand-accent px-4 py-2.5 text-sm font-semibold text-white transition hover:opacity-90 disabled:opacity-60"
          >
            {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
            Simpan
          </button>
        </div>
      </div>

      <div className="mt-4 space-y-4">
        {isLoading && drafts.length === 0 ? (
          <div className="flex items-center justify-center py-10 text-brand-text-secondary">
            <Loader2 className="mr-2 h-5 w-5 animate-spin" /> Memuat alur pemesanan...
          </div>
        ) : drafts.length === 0 ? (
          <div className="rounded-xl border border-dashed border-brand-border p-6 text-center text-sm text-brand-text-secondary">
            Belum ada langkah. Klik "Tambah langkah" untuk membuat yang pertama.
          </div>
        ) : (
          drafts.map((draft, index) => (
            <div key={draft.id ?? `new-${index}`} className="rounded-xl border border-brand-border p-4">
              <div className="flex items-start gap-3">
                <span className="mt-1.5 w-7 flex-shrink-0 text-sm font-bold tabular-nums text-brand-text-secondary">
                  {String(index + 1).padStart(2, '0')}
                </span>
                <div className="min-w-0 flex-1 space-y-3">
                  <input
                    type="text"
                    value={draft.title}
                    onChange={event => updateDraft(index, 'title', event.target.value)}
                    placeholder="Judul langkah, mis. Pilih paket & bayar DP 50%."
                    className={inputClass}
                  />
                  <textarea
                    rows={2}
                    value={draft.description}
                    onChange={event => updateDraft(index, 'description', event.target.value)}
                    placeholder="Ringkasan singkat langkah"
                    className={inputClass}
                  />
                  <input
                    type="text"
                    value={draft.detailTitle}
                    onChange={event => updateDraft(index, 'detailTitle', event.target.value)}
                    placeholder="Judul penjelasan rinci (opsional), mis. Payment Flow"
                    className={inputClass}
                  />
                  <textarea
                    rows={3}
                    value={draft.detail}
                    onChange={event => updateDraft(index, 'detail', event.target.value)}
                    placeholder="Penjelasan rinci (opsional). Pisahkan paragraf dengan baris baru."
                    className={inputClass}
                  />
                </div>
                <div className="flex flex-col gap-1">
                  <button
                    type="button"
                    onClick={() => moveStep(index, -1)}
                    disabled={index === 0}
                    aria-label="Naikkan langkah"
                    className={iconButtonClass}
                  >
                    <ArrowUp className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => moveStep(index, 1)}
                    disabled={index === drafts.length - 1}
                    aria-label="Turunkan langkah"
                    className={iconButtonClass}
                  >
                    <ArrowDown className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => removeStep(index)}
                    aria-label="Hapus langkah"
                    className="flex h-9 w-9 items-center justify-center rounded-lg border border-brand-danger/30 text-brand-danger transition hover:bg-brand-danger/10"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </section>
  );
};

export default OrderFlowEditor;
