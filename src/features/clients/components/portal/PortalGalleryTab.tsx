import React from 'react';
import { Project } from '../../../../types';

export const PortalGalleryTab: React.FC<{ projects: Project[] }> = ({ projects }) => {
  if (!projects || projects.length === 0) {
    return (
      <div className="portal-card rounded-3xl p-10 text-center portal-animate">
        <p className="text-sm font-black text-slate-800">Belum Ada Acara atau Berkas</p>
        <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
          Tautan Google Drive untuk dokumentasi acara Anda akan segera ditampilkan di sini setelah disiapkan oleh tim.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {projects.map((project, i) => {
        const linkItems = [
          {
            id: 'final',
            label: 'Hasil Akhir',
            sub: 'Foto & Video Final',
            url: project.finalDriveLink,
            activeStyle: 'bg-zinc-900 text-white border-zinc-800 shadow-md hover:bg-black',
            badgeText: 'File Final',
          },
          {
            id: 'brief',
            label: 'Moodboard / Brief',
            sub: 'Referensi & Arahan Tim',
            url: project.driveLink,
            activeStyle: 'bg-zinc-800 text-white border-zinc-700 shadow-md hover:bg-zinc-900',
            badgeText: 'Brief Acara',
          },
          {
            id: 'client',
            label: 'File dari Anda',
            sub: 'Materi / Unggahan Anda',
            url: project.clientDriveLink,
            activeStyle: 'bg-zinc-700 text-white border-zinc-600 shadow-md hover:bg-zinc-800',
            badgeText: 'Unggahan',
          },
        ];

        const readyLinksCount = linkItems.filter(item => Boolean(item.url)).length;

        return (
          <div
            key={project.id}
            className="portal-card rounded-3xl p-5 sm:p-6 portal-animate"
            style={{ animationDelay: `${i * 80}ms` }}
          >
            {/* Header */}
            <div className="flex items-center justify-between gap-3 mb-5">
              <div>
                <h3 className="text-sm font-black text-slate-800">File &amp; Tautan Dokumentasi</h3>
                <p className="text-xs text-slate-500 font-medium">{project.projectName}</p>
              </div>

              <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-bold border ${
                readyLinksCount > 0
                  ? 'bg-zinc-900 text-white border-zinc-900'
                  : 'bg-zinc-100 text-zinc-500 border-zinc-200'
              }`}>
                <span className={`w-1.5 h-1.5 rounded-full ${readyLinksCount > 0 ? 'bg-white' : 'bg-zinc-400'}`} />
                {readyLinksCount > 0 ? `${readyLinksCount} dari 3 Tautan Siap` : 'Menunggu Tautan'}
              </span>
            </div>

            {/* Drive link cards: uniform grid with balanced card heights */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
              {linkItems.map(link => {
                const isReady = Boolean(link.url);
                return (
                  <a
                    key={link.id}
                    href={link.url || '#'}
                    target={link.url ? '_blank' : undefined}
                    rel="noopener noreferrer"
                    className={`flex flex-col justify-between p-4 sm:p-5 rounded-2xl border transition-all duration-300 min-h-[120px] ${
                      isReady
                        ? `${link.activeStyle} hover:scale-[1.02] active:scale-[0.98] cursor-pointer`
                        : 'bg-zinc-50/80 border-dashed border-zinc-200 text-zinc-400 opacity-70 cursor-not-allowed select-none'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-md uppercase tracking-wider ${
                        isReady
                          ? 'bg-white/15 text-white'
                          : 'bg-zinc-200/80 text-zinc-500'
                      }`}>
                        {link.badgeText}
                      </span>
                    </div>

                    <div className="mt-4">
                      <p className="text-sm font-black leading-snug">{link.label}</p>
                      <p className={`text-[11px] mt-0.5 font-medium ${isReady ? 'text-white/70' : 'text-zinc-400'}`}>
                        {link.sub}
                      </p>
                      <div className="mt-3 pt-2.5 border-t border-white/10 flex items-center justify-between text-[11px] font-semibold">
                        <span className={isReady ? 'text-white font-bold' : 'text-zinc-400'}>
                          {isReady ? 'Buka Google Drive ↗' : 'Belum Ditambahkan'}
                        </span>
                        {isReady && (
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                        )}
                      </div>
                    </div>
                  </a>
                );
              })}
            </div>

            {/* Subtle contextual footer */}
            <div className="mt-4 pt-3.5 border-t border-zinc-100 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 text-[11px] text-zinc-500 font-medium">
              <span>
                Semua file tersimpan aman di Google Drive dan dapat diakses langsung tanpa batas waktu.
              </span>
              <span className="text-zinc-400 text-[10px]">
                Sinkronisasi Cloud MASSA.PHOTO
              </span>
            </div>
          </div>
        );
      })}
    </div>
  );
};
