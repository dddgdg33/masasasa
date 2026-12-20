import React, { useEffect, useState, useCallback, useRef } from 'react';
import { AlertTriangle, CheckCircle2, HelpCircle, Info, X, XCircle } from 'lucide-react';

export interface ConfirmDialogOptions {
  title?: string;
  message: string;
  confirmLabel?: string;
  cancelLabel?: string;
  variant?: 'danger' | 'default';
}

export type AppToastVariant = 'info' | 'success' | 'warning' | 'error';

interface ToastEntry {
  id: number;
  message: string;
  variant: AppToastVariant;
}

interface PendingConfirm {
  options: ConfirmDialogOptions;
  resolve: (confirmed: boolean) => void;
}

type ConfirmListener = (pending: PendingConfirm | null) => void;
type ToastListener = (toasts: ToastEntry[]) => void;

const queue: PendingConfirm[] = [];
let activePending: PendingConfirm | null = null;
const confirmListeners = new Set<ConfirmListener>();

let nextToastId = 1;
let activeToasts: ToastEntry[] = [];
const toastListeners = new Set<ToastListener>();

function notifyConfirm() {
  for (const listener of confirmListeners) {
    listener(activePending);
  }
}

function notifyToasts() {
  for (const listener of toastListeners) {
    listener(activeToasts);
  }
}

function showNext() {
  activePending = queue.shift() ?? null;
  notifyConfirm();
}

function inferToastVariant(message: string): AppToastVariant {
  const lower = message.toLowerCase();
  if (
    lower.includes('gagal') ||
    lower.includes('error') ||
    lower.includes('tidak valid') ||
    lower.includes('tidak boleh') ||
    lower.includes('tidak dapat') ||
    lower.includes('tidak bisa') ||
    lower.includes('tidak mencukupi') ||
    lower.includes('kesalahan') ||
    lower.includes('salah')
  ) {
    return 'error';
  }
  if (
    lower.includes('berhasil') ||
    lower.includes('tersimpan') ||
    lower.includes('disalin') ||
    lower.includes('sukses')
  ) {
    return 'success';
  }
  if (
    lower.includes('wajib') ||
    lower.includes('harus') ||
    lower.includes('mohon') ||
    lower.includes('pilih') ||
    lower.includes('isi ') ||
    lower.includes('minimal') ||
    lower.includes('maksimal') ||
    lower.includes('peringatan')
  ) {
    return 'warning';
  }
  return 'info';
}

/**
 * Displays a non-blocking in-app notification toast instead of native `window.alert`.
 */
export function appAlert(message: string, variant?: AppToastVariant, durationMs = 4500): void {
  const text = String(message ?? '').trim();
  if (!text) return;

  if (toastListeners.size === 0) {
    if (typeof console !== 'undefined') {
      console.warn('[appAlert]', text);
    }
    return;
  }

  const resolvedVariant = variant ?? inferToastVariant(text);
  const id = nextToastId++;
  activeToasts = [...activeToasts.slice(-3), { id, message: text, variant: resolvedVariant }];
  notifyToasts();

  window.setTimeout(() => {
    activeToasts = activeToasts.filter((item) => item.id !== id);
    notifyToasts();
  }, durationMs);
}

/**
 * Opens an accessible, non-blocking confirmation modal and resolves to `true`
 * when the user confirms or `false` when cancelled/dismissed.
 * Falls back to `window.confirm` only if no `<ConfirmDialogHost />` is mounted.
 */
export function confirmDialog(input: string | ConfirmDialogOptions): Promise<boolean> {
  const options: ConfirmDialogOptions = typeof input === 'string' ? { message: input } : input;

  if (confirmListeners.size === 0) {
    if (typeof window !== 'undefined' && typeof window.confirm === 'function') {
      return Promise.resolve(window.confirm(options.message));
    }
    return Promise.resolve(false);
  }

  return new Promise<boolean>((resolve) => {
    const entry: PendingConfirm = { options, resolve };
    if (!activePending) {
      activePending = entry;
      notifyConfirm();
    } else {
      queue.push(entry);
    }
  });
}

const TOAST_STYLES: Record<AppToastVariant, { container: string; icon: React.ReactNode }> = {
  success: {
    container: 'border-emerald-200 bg-emerald-50 text-emerald-900',
    icon: <CheckCircle2 className="w-5 h-5 shrink-0 text-emerald-600" />,
  },
  warning: {
    container: 'border-amber-200 bg-amber-50 text-amber-900',
    icon: <AlertTriangle className="w-5 h-5 shrink-0 text-amber-600" />,
  },
  error: {
    container: 'border-red-200 bg-red-50 text-red-900',
    icon: <XCircle className="w-5 h-5 shrink-0 text-red-600" />,
  },
  info: {
    container: 'border-blue-200 bg-blue-50 text-blue-900',
    icon: <Info className="w-5 h-5 shrink-0 text-[#5D87FF]" />,
  },
};

export const ConfirmDialogHost: React.FC = () => {
  const [pending, setPending] = useState<PendingConfirm | null>(activePending);
  const [toasts, setToasts] = useState<ToastEntry[]>(activeToasts);
  const confirmButtonRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    confirmListeners.add(setPending);
    toastListeners.add(setToasts);
    setPending(activePending);
    setToasts(activeToasts);
    return () => {
      confirmListeners.delete(setPending);
      toastListeners.delete(setToasts);
    };
  }, []);

  const settle = useCallback((result: boolean) => {
    const current = activePending;
    if (!current) return;
    current.resolve(result);
    showNext();
  }, []);

  const dismissToast = useCallback((id: number) => {
    activeToasts = activeToasts.filter((item) => item.id !== id);
    notifyToasts();
  }, []);

  useEffect(() => {
    if (!pending) return;

    const timer = window.setTimeout(() => {
      confirmButtonRef.current?.focus();
    }, 0);

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        settle(false);
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => {
      window.clearTimeout(timer);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [pending, settle]);

  const {
    title = 'Konfirmasi Tindakan',
    message = '',
    confirmLabel = 'Lanjutkan',
    cancelLabel = 'Batal',
    variant = 'danger',
  } = pending?.options ?? {};

  const isDanger = variant === 'danger';

  return (
    <>
      {toasts.length > 0 && (
        <div
          className="fixed top-4 right-4 z-[1100] flex flex-col gap-2.5 max-w-sm w-[calc(100vw-2rem)] pointer-events-none"
          style={{ top: 'calc(1rem + var(--safe-area-inset-top, 0px))' }}
          aria-live="polite"
        >
          {toasts.map((toast) => {
            const style = TOAST_STYLES[toast.variant];
            return (
              <div
                key={toast.id}
                role="status"
                className={`pointer-events-auto flex items-start gap-3 rounded-xl border px-4 py-3 shadow-lg backdrop-blur-sm animate-fade-in ${style.container}`}
              >
                <span className="mt-0.5">{style.icon}</span>
                <p className="flex-1 text-sm font-medium leading-snug whitespace-pre-line break-words">
                  {toast.message}
                </p>
                <button
                  type="button"
                  onClick={() => dismissToast(toast.id)}
                  className="shrink-0 rounded-lg p-1 opacity-70 hover:opacity-100 transition-opacity cursor-pointer"
                  aria-label="Tutup notifikasi"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            );
          })}
        </div>
      )}

      {pending && (
        <div
          className="fixed inset-0 z-[1050] flex items-center justify-center bg-slate-900/50 backdrop-blur-[2px] p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="confirm-dialog-title"
          aria-describedby="confirm-dialog-message"
          onClick={() => settle(false)}
        >
          <div
            className="w-full max-w-md rounded-2xl bg-white border border-[#EAEFF4] shadow-2xl p-6 animate-scale-in"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start gap-3.5">
              <div
                className={`shrink-0 w-10 h-10 rounded-xl flex items-center justify-center ${
                  isDanger ? 'bg-red-50 text-red-600' : 'bg-blue-50 text-[#5D87FF]'
                }`}
              >
                {isDanger ? <AlertTriangle className="w-5 h-5" /> : <HelpCircle className="w-5 h-5" />}
              </div>
              <div className="min-w-0 flex-1">
                <h3
                  id="confirm-dialog-title"
                  className="text-base font-bold text-[#2A3547] leading-snug"
                >
                  {title}
                </h3>
                <p
                  id="confirm-dialog-message"
                  className="mt-1.5 text-sm text-[#5A6A85] leading-relaxed whitespace-pre-line"
                >
                  {message}
                </p>
              </div>
            </div>

            <div className="mt-6 flex flex-col-reverse sm:flex-row sm:justify-end gap-2.5">
              <button
                type="button"
                onClick={() => settle(false)}
                className="min-h-[44px] px-4 py-2.5 rounded-xl border border-[#EAEFF4] bg-white hover:bg-slate-50 text-sm font-semibold text-[#5A6A85] transition-colors cursor-pointer"
              >
                {cancelLabel}
              </button>
              <button
                ref={confirmButtonRef}
                type="button"
                onClick={() => settle(true)}
                className={`min-h-[44px] px-4 py-2.5 rounded-xl text-sm font-semibold text-white transition-colors cursor-pointer ${
                  isDanger
                    ? 'bg-red-600 hover:bg-red-700'
                    : 'bg-[#5D87FF] hover:bg-[#4570EA]'
                }`}
              >
                {confirmLabel}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

