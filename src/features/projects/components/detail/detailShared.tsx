import React from 'react';

export const DOCUMENTATION_REMINDER_TITLE = 'Pengingat Persiapan Dokumentasi';
export const DOCUMENTATION_REMINDER_TEMPLATE = `Kak, Aku izin mengingatkan persiapan dokumentasi yang perlu disiapkan untuk hari H 😊🙏🏻

1. Mohon dipersiapkan:
  - Keepsake/undangan
  - Cincin
  - Accessories lainnya jika ada dan ingin di shoot
2. Jika ada moodboard atau referensi foto dan video, mohon dikirimkan ke mimin maksimal H-1 sebelum acara.
3. Jika ada request backsound untuk video durasi teaser 1 menit dan cinematic clip 3 menit, mohon dikirimkan ke mimin maksimal H-1 sebelum acara. Dikarenakan tidak ada revisi untuk pemilihan backsound.

Jika seluruh poin di atas sudah aman, kakak tinggal fokus mempersiapkan diri dan menikmati momen menuju hari bahagia yaa. Terimakasih 😊🙏🏻`;

export const detailInputCls =
  'w-full px-3 py-2.5 rounded-xl border border-brand-border bg-brand-input text-brand-text-primary text-sm focus:outline-none focus:ring-2 focus:ring-brand-accent/50 focus:border-brand-accent transition-all';
export const detailLabelCls = 'block text-[10px] font-bold uppercase tracking-wider text-brand-text-secondary mb-1.5';

export const InfoField: React.FC<{ label: string; children: React.ReactNode; className?: string }> = ({
  label,
  children,
  className = '',
}) => (
  <div className={`flex flex-col gap-1 p-2.5 sm:p-3.5 rounded-xl bg-[#F8FAFC] border border-slate-200/90 ${className}`}>
    <span className="text-[10px] font-bold uppercase tracking-wider text-[#5A6A85]">{label}</span>
    <span className="text-xs sm:text-sm font-bold text-[#2A3547] break-words leading-snug">
      {children || <span className="text-slate-400">—</span>}
    </span>
  </div>
);

export const SectionHeading: React.FC<{ title: string; action?: React.ReactNode }> = ({ title, action }) => (
  <div className="flex items-center justify-between mb-2.5 sm:mb-3.5 mt-4 sm:mt-6 first:mt-0">
    <h3 className="text-xs sm:text-sm font-extrabold text-[#2A3547] uppercase tracking-wider flex items-center gap-2">
      <span className="w-1.5 h-4 rounded-full bg-brand-accent inline-block" />
      {title}
    </h3>
    {action}
  </div>
);

export const SectionCard: React.FC<{ children: React.ReactNode; title?: string }> = ({ children, title }) => (
  <div className="bg-white p-3.5 sm:p-5 rounded-xl sm:rounded-2xl border border-slate-200 shadow-[0_4px_12px_rgba(0,0,0,0.03)]">
    {title && (
      <h4 className="text-xs sm:text-sm font-bold text-[#2A3547] pb-2.5 mb-3.5 border-b border-slate-200">{title}</h4>
    )}
    {children}
  </div>
);
