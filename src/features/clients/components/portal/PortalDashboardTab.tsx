import React, { useMemo } from 'react';
import { Package, Profile, Project } from '../../../../types';
import { formatDisplayCurrency, formatPortalDate, getDisplayProgress } from './portalUtils';

export const PortalDashboardTab: React.FC<{
  projects: Project[];
  profile: Profile;
  packages: Package[];
}> = ({ projects = [], profile, packages = [] }) => {
  const safeProjects = useMemo(() => projects || [], [projects]);
  const safePackages = useMemo(() => packages || [], [packages]);
  const safeStatusConfig = profile?.projectStatusConfig || [];

  const activeProject = useMemo(() => safeProjects.find(p => p.status !== 'Selesai' && p.status !== 'Dibatalkan'), [safeProjects]);
  const displayProgress = useMemo(() => activeProject ? getDisplayProgress(activeProject, safeStatusConfig) : 0, [activeProject, safeStatusConfig]);
  const upcomingProject = useMemo(
    () => safeProjects.filter(p => new Date(p.date) >= new Date()).sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())[0],
    [safeProjects],
  );
  const activePackage = useMemo(() => activeProject ? safePackages.find(pk => pk.id === activeProject.packageId) || null : null, [activeProject, safePackages]);
  const durationSelection = activeProject && 'durationSelection' in activeProject
    ? (activeProject as Project & { durationSelection?: string }).durationSelection
    : undefined;

  const financial = useMemo(() => ({
    totalValue: safeProjects.reduce((s, p) => s + (p.totalCost || 0), 0),
    totalPaid: safeProjects.reduce((s, p) => s + (p.amountPaid || 0), 0),
    totalDue: safeProjects.reduce((s, p) => s + ((p.totalCost || 0) - (p.amountPaid || 0)), 0),
  }), [safeProjects]);

  return (
    <div className="space-y-5">
      {/* Upcoming event banner */}
      {upcomingProject && (
        <div className="portal-card rounded-3xl overflow-hidden portal-animate portal-animate-1">
          <div className="bg-zinc-900 px-5 py-2.5">
            <p className="text-[10px] font-black uppercase tracking-widest text-white/60">Acara Mendatang</p>
          </div>
          <div className="p-5 flex flex-col sm:flex-row items-start sm:items-center gap-4">
            <div className="flex-1 min-w-0">
              <p className="font-black text-lg text-zinc-900 truncate">{upcomingProject.projectName}</p>
              <p className="text-sm text-zinc-500 mt-0.5">{upcomingProject.location}</p>
            </div>
            <div className="px-5 py-3 rounded-2xl bg-zinc-900 text-white text-center flex-shrink-0">
              <p className="text-[9px] font-black uppercase tracking-widest opacity-50">Tanggal</p>
              <p className="text-sm font-bold mt-0.5">{formatPortalDate(upcomingProject.date)}</p>
            </div>
          </div>
        </div>
      )}

      {/* Finance summary */}
      <div className="grid grid-cols-3 gap-3 portal-animate portal-animate-2">
        {[
          { label: 'Total Package', value: formatDisplayCurrency(financial.totalValue) },
          { label: 'Terbayar', value: formatDisplayCurrency(financial.totalPaid) },
          { label: 'Sisa Pembayaran', value: formatDisplayCurrency(financial.totalDue) },
        ].map(item => (
          <div key={item.label} className="portal-card rounded-2xl p-4 flex flex-col justify-center">
            <p className="text-[9px] font-black uppercase tracking-widest text-zinc-400">{item.label}</p>
            <p className="text-sm font-black text-zinc-900 mt-1 leading-tight">{item.value}</p>
          </div>
        ))}
      </div>

      {/* Progress card */}
      {activeProject && (
        <div className="portal-card rounded-3xl p-5 sm:p-6 portal-animate portal-animate-3">
          <div className="flex items-center justify-between mb-5">
            <div>
              <p className="text-sm font-black text-zinc-900">Progres Acara</p>
              <p className="text-xs text-zinc-500">{activeProject.projectName}</p>
            </div>
            <span className="text-2xl font-black text-zinc-900 tabular-nums">{displayProgress}%</span>
          </div>

          <div className="h-3 w-full bg-zinc-100 rounded-full overflow-hidden border border-zinc-200">
            <div className="h-full progress-bar rounded-full transition-all duration-1000" style={{ width: `${displayProgress}%` }} />
          </div>

          <div className="flex items-center justify-between mt-3">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-zinc-100 border border-zinc-200 text-[10px] font-bold text-zinc-700 uppercase tracking-wider">
              <span className="w-1.5 h-1.5 rounded-full bg-zinc-600 inline-block animate-pulse" />
              {activeProject.status}
            </span>
            <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider">
              {displayProgress >= 100 ? 'Selesai' : displayProgress >= 75 ? 'Hampir Selesai' : 'On Going'}
            </span>
          </div>
        </div>
      )}

      {/* Package detail */}
      {activeProject && (
        <div className="portal-card rounded-3xl p-5 sm:p-6 portal-animate portal-animate-4">
          <div className="mb-5">
            <p className="text-sm font-black text-zinc-900">Rincian Package</p>
            <p className="text-xs text-zinc-500">Detail pesanan Anda</p>
          </div>

          <div className="bg-zinc-50 rounded-2xl p-4 border border-zinc-200">
            <p className="text-[9px] font-black uppercase tracking-widest text-zinc-500 mb-1">Paket Terpilih</p>
            <p className="text-base font-black text-zinc-900">{activeProject.packageName || activePackage?.name || 'Custom Package'}</p>
            {durationSelection && (
              <p className="text-xs font-medium text-zinc-500 mt-1">Durasi: {durationSelection}</p>
            )}
          </div>

          {/* Package items */}
          {activePackage && (activePackage.digitalItems?.length > 0 || activePackage.physicalItems?.length > 0) && (
            <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
              {activePackage.digitalItems?.length > 0 && (
                <div className="bg-zinc-50 border border-zinc-200 rounded-2xl p-4">
                  <p className="text-[9px] font-black uppercase tracking-widest text-zinc-500 mb-3">Layanan Digital</p>
                  <ul className="space-y-2">
                    {activePackage.digitalItems.map((it, i) => (
                      <li key={i} className="flex items-center gap-2 text-xs font-semibold text-zinc-700">
                        <span className={`w-1.5 h-1.5 rounded-full flex-shrink-0 ${activeProject.completedDigitalItems?.includes(it) ? 'bg-zinc-800' : 'bg-zinc-400'}`} />
                        <span className={activeProject.completedDigitalItems?.includes(it) ? 'line-through text-zinc-400' : ''}>{it}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
              {activePackage.physicalItems?.length > 0 && (
                <div className="bg-zinc-50 border border-zinc-200 rounded-2xl p-4">
                  <p className="text-[9px] font-black uppercase tracking-widest text-zinc-500 mb-3">Item Fisik / Vendor</p>
                  <ul className="space-y-2">
                    {activePackage.physicalItems.map((it, i) => (
                      <li key={i} className="flex items-center gap-2 text-xs font-semibold text-zinc-700">
                        <span className="w-1.5 h-1.5 rounded-full bg-zinc-400 flex-shrink-0" />{it.name}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
