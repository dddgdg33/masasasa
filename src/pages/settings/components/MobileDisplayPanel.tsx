import React, { useEffect, useRef, useState } from 'react';
import { RotateCcw, Save } from 'lucide-react';
import { isSupabaseConfigured } from '../../../lib/supabaseClient';
import {
    applyMobileUiScale,
    MOBILE_UI_SCALE_DEFAULT,
    MOBILE_UI_SCALE_MAX,
    MOBILE_UI_SCALE_MIN,
    normalizeMobileUiScale,
    readMobileUiScale,
    saveMobileUiScale,
} from '../../../utils/mobileUiScale';
import {
    MOBILE_UI_SCALE_SYNC_EVENT,
    saveRemoteMobileUiScale,
} from '../../../services/mobileUiScale';

const MobileDisplayPanel: React.FC = () => {
    const [savedMobileUiScale, setSavedMobileUiScale] = useState(readMobileUiScale);
    const [mobileUiScale, setMobileUiScale] = useState(savedMobileUiScale);
    const [savingMobileScale, setSavingMobileScale] = useState(false);
    const [mobileScaleError, setMobileScaleError] = useState<string | null>(null);
    const [mobileScaleMessage, setMobileScaleMessage] = useState<string | null>(null);
    const mobileScaleEditedRef = useRef(false);

    // The scale is loaded and applied globally at startup. This panel only reads
    // the current value and follows late global syncs (e.g. a session recovered
    // after the app started); it is never the trigger that activates the scale.
    useEffect(() => {
        const handleRemoteScaleSync = (event: Event) => {
            // Never clobber a value the user is currently editing.
            if (mobileScaleEditedRef.current) return;
            const scale = (event as CustomEvent<number>).detail;
            if (typeof scale !== 'number') return;
            setMobileUiScale(scale);
            setSavedMobileUiScale(scale);
        };
        window.addEventListener(MOBILE_UI_SCALE_SYNC_EVENT, handleRemoteScaleSync);
        return () => window.removeEventListener(MOBILE_UI_SCALE_SYNC_EVENT, handleRemoteScaleSync);
    }, []);

    const hasUnsavedMobileScale = Math.abs(mobileUiScale - savedMobileUiScale) > 0.0001;

    const updateMobileUiScale = (value: number) => {
        mobileScaleEditedRef.current = true;
        setMobileScaleError(null);
        setMobileScaleMessage(null);
        setMobileUiScale(value);
        applyMobileUiScale(value);
    };

    const saveMobileScale = async () => {
        const nextScale = normalizeMobileUiScale(mobileUiScale);
        setSavingMobileScale(true);
        setMobileScaleError(null);
        setMobileScaleMessage(null);
        try {
            if (isSupabaseConfigured) {
                const savedScale = await saveRemoteMobileUiScale(nextScale);
                if (savedScale === undefined) {
                    throw new Error('Supabase tidak mengembalikan hasil penyimpanan.');
                }
                saveMobileUiScale(savedScale);
                setSavedMobileUiScale(savedScale);
                setMobileUiScale(savedScale);
                setMobileScaleMessage('Preferensi disimpan ke akun Supabase ini.');
            } else {
                saveMobileUiScale(nextScale);
                setSavedMobileUiScale(nextScale);
                setMobileScaleMessage('Preferensi disimpan di browser ini saja.');
            }
            mobileScaleEditedRef.current = false;
        } catch (error) {
            setMobileScaleError(error instanceof Error ? error.message : 'Preferensi gagal disimpan ke Supabase.');
        } finally {
            setSavingMobileScale(false);
        }
    };

    return (
        <section className="space-y-5">
            <div className="rounded-md border border-brand-border bg-brand-surface p-3">
                <div className="flex items-start justify-between gap-3">
                    <div>
                        <h4 className="text-sm font-semibold text-brand-text-primary">Ukuran teks dan tampilan mobile</h4>
                        <p className="mt-1 text-xs text-brand-text-secondary">
                            Mengatur teks, harga, ikon, dan tombol pada semua halaman mobile.{' '}
                            {isSupabaseConfigured
                                ? 'Preferensi disimpan ke akun Supabase ini dan digunakan di perangkat lain.'
                                : 'Preferensi disimpan di browser ini saja karena Supabase belum dikonfigurasi.'}
                        </p>
                    </div>
                    <button
                        type="button"
                        onClick={() => updateMobileUiScale(MOBILE_UI_SCALE_DEFAULT)}
                        disabled={savingMobileScale || mobileUiScale === MOBILE_UI_SCALE_DEFAULT}
                        className="inline-flex shrink-0 items-center gap-1 rounded border border-brand-border px-2 py-1 text-xs font-medium text-brand-text-secondary hover:bg-brand-bg disabled:cursor-not-allowed disabled:opacity-40"
                    >
                        <RotateCcw className="h-3.5 w-3.5" />
                        Reset 100%
                    </button>
                </div>
                <div className="mt-3 flex items-center gap-3">
                    <span className="text-xs text-brand-text-secondary">Kecil</span>
                    <input
                        type="range"
                        aria-label="Ukuran teks dan tampilan mobile"
                        min={MOBILE_UI_SCALE_MIN}
                        max={MOBILE_UI_SCALE_MAX}
                        step={0.05}
                        value={mobileUiScale}
                        disabled={savingMobileScale}
                        onChange={event => updateMobileUiScale(Number(event.target.value))}
                        className="min-w-0 flex-1 accent-[#5D87FF]"
                    />
                    <output className="min-w-12 text-right text-sm font-bold tabular-nums text-brand-text-primary">
                        {Math.round(mobileUiScale * 100)}%
                    </output>
                </div>
                <div className="mt-1 flex justify-between text-[10px] text-brand-text-secondary">
                    <span>{Math.round(MOBILE_UI_SCALE_MIN * 100)}%</span>
                    <span>Normal</span>
                    <span>{Math.round(MOBILE_UI_SCALE_MAX * 100)}%</span>
                </div>
                <div className="mt-3 flex justify-end">
                    <button
                        type="button"
                        onClick={saveMobileScale}
                        disabled={!hasUnsavedMobileScale || savingMobileScale}
                        aria-label="Simpan skala mobile"
                        className="button-primary inline-flex items-center gap-1 px-3 py-1.5 text-xs disabled:cursor-not-allowed disabled:opacity-40"
                    >
                        <Save className="h-3.5 w-3.5" />
                        {savingMobileScale ? 'Menyimpan...' : 'Simpan'}
                    </button>
                </div>
                {mobileScaleError && <p role="alert" className="mt-2 text-xs font-medium text-red-600">Gagal menyimpan ke Supabase: {mobileScaleError}</p>}
                {mobileScaleMessage && <p role="status" className="mt-2 text-xs font-medium text-emerald-700">{mobileScaleMessage}</p>}
            </div>
        </section>
    );
};

export default MobileDisplayPanel;
