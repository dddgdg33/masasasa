import React, { useEffect, useState } from 'react';
import { Client, ClientFeedback } from '../../../../types';
import { StarIcon } from '../../../../constants';
import { createClientFeedback, updateClientFeedback } from '../../../../services/clientFeedback';
import { supabase } from '../../../../lib/supabaseClient';
import { getSatisfactionFromRating } from './portalUtils';
import { appAlert } from '../../../../shared/ui/ConfirmDialog';

export const PortalFeedbackTab: React.FC<{
  client: Client;
  setClientFeedback: React.Dispatch<React.SetStateAction<ClientFeedback[]>>;
  showNotification: (message: string) => void;
}> = ({ client, setClientFeedback, showNotification }) => {
  const [rating, setRating] = useState(0);
  const [feedbackText, setFeedbackText] = useState('');
  const [existingFeedbackId, setExistingFeedbackId] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    let mounted = true;
    void (async () => {
      if (!client?.name) return;
      try {
        const { data } = await supabase
          .from('client_feedback')
          .select('*')
          .eq('client_name', client.name)
          .order('date', { ascending: false })
          .limit(1)
          .maybeSingle();
        if (data && mounted) {
          setExistingFeedbackId(data.id);
          setRating(data.rating || 0);
          setFeedbackText(data.feedback || '');
        }
      } catch (err) {
        console.warn('Could not check existing feedback:', err);
      }
    })();
    return () => {
      mounted = false;
    };
  }, [client?.name]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (rating === 0) {
      appAlert('Mohon berikan peringkat.');
      return;
    }
    setIsSubmitting(true);
    try {
      const payload = {
        clientName: client.name,
        rating,
        satisfaction: getSatisfactionFromRating(rating),
        feedback: feedbackText,
        date: new Date().toISOString(),
      };
      if (existingFeedbackId) {
        const updated = await updateClientFeedback(existingFeedbackId, payload);
        setClientFeedback(prev => prev.map(f => f.id === existingFeedbackId ? updated : f));
        showNotification('Terima kasih! Ulasan Anda telah diperbarui.');
      } else {
        const created = await createClientFeedback(payload as Omit<ClientFeedback, 'id'>);
        setExistingFeedbackId(created.id);
        setClientFeedback(prev => [created, ...prev]);
        showNotification('Terima kasih! Masukan Anda telah tersimpan.');
      }
    } catch (err) {
      console.error('[ClientPortal] Feedback save failed:', err);
      showNotification('Gagal menyimpan masukan. Coba lagi.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const labels = ['', 'Buruk', 'Kurang', 'Cukup', 'Bagus', 'Luar Biasa'];

  return (
    <div className="portal-card rounded-3xl p-5 sm:p-6 portal-animate portal-animate-1">
      <div className="mb-6">
        <h3 className="text-base font-black text-slate-800">{existingFeedbackId ? 'Ubah Testimoni' : 'Berikan Testimoni'}</h3>
        <p className="text-xs text-slate-500">{existingFeedbackId ? 'Perbarui penilaian Anda' : 'Berbagi pengalaman bersama kami'}</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Star rating */}
        <div>
          <p className="text-[9px] font-black uppercase tracking-widest text-slate-400 mb-3">Tingkat Kepuasan</p>
          <div className="flex items-center gap-3">
            {[1, 2, 3, 4, 5].map(star => (
              <button
                key={star}
                type="button"
                onClick={() => setRating(star)}
                className="transition-all hover:scale-125 active:scale-95"
              >
                <StarIcon className={`w-10 h-10 transition-all ${rating >= star
                  ? 'text-amber-400 fill-amber-400 drop-shadow-[0_0_10px_rgba(251,191,36,0.5)]'
                  : 'text-slate-200 fill-slate-200'
                  }`} />
              </button>
            ))}
            {rating > 0 && (
              <span className="text-sm font-black text-amber-600 ml-1">{labels[rating]}</span>
            )}
          </div>
        </div>

        {/* Textarea */}
        <div>
          <p className="text-[9px] font-black uppercase tracking-widest text-slate-400 mb-2">Testimoni Anda</p>
          <textarea
            value={feedbackText}
            onChange={e => setFeedbackText(e.target.value)}
            placeholder="Tuliskan pengalaman berkesan Anda bersama kami…"
            rows={5}
            className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl text-sm text-slate-800 placeholder-slate-300 font-medium focus:outline-none focus:ring-2 focus:ring-zinc-400 focus:border-zinc-300 transition-all resize-none"
          />
        </div>

        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full py-4 bg-zinc-900 text-white font-black rounded-2xl shadow-lg hover:scale-[1.02] active:scale-95 transition-all disabled:opacity-50 disabled:hover:scale-100 flex items-center justify-center gap-2"
        >
          {isSubmitting ? 'Menyimpan…' : (
            <>{existingFeedbackId ? 'Perbarui Testimoni' : 'Kirim Testimoni'}</>
          )}
        </button>
      </form>
    </div>
  );
};
