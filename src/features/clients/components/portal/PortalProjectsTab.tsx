import React, { useEffect, useMemo, useState } from 'react';
import { Profile, Project } from '../../../../types';
import { CheckCircleIcon, ChevronRightIcon } from '../../../../constants';
import { formatPortalDate, getDisplayProgress } from './portalUtils';

export const PortalProjectsTab: React.FC<{
  projects: Project[];
  profile: Profile;
}> = ({ projects = [], profile }) => {
  const safeProjects = useMemo(() => projects || [], [projects]);
  const safeStatusConfig = profile?.projectStatusConfig || [];

  const [selectedId, setSelectedId] = useState<string | null>(safeProjects[0]?.id || null);

  useEffect(() => {
    if (!selectedId && safeProjects.length > 0) setSelectedId(safeProjects[0].id);
  }, [safeProjects, selectedId]);

  const selectedProject = useMemo(() => safeProjects.find(p => p.id === selectedId) || safeProjects[0], [safeProjects, selectedId]);
  const displayProgress = useMemo(() => selectedProject ? getDisplayProgress(selectedProject, safeStatusConfig) : 0, [selectedProject, safeStatusConfig]);

  return (
    <div className="space-y-5">
      {/* Project selector */}
      {projects.length > 1 && (
        <div className="portal-card rounded-2xl p-4 portal-animate portal-animate-1">
          <p className="text-[9px] font-black uppercase tracking-widest text-slate-400 mb-2">Pilih Acara</p>
          <div className="relative">
            <select
              value={selectedId || ''}
              onChange={e => setSelectedId(e.target.value)}
              className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-bold text-slate-800 appearance-none focus:outline-none focus:ring-2 focus:ring-violet-400 cursor-pointer"
            >
              {projects.map(p => <option key={p.id} value={p.id}>{p.projectName}</option>)}
            </select>
            <ChevronRightIcon className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 rotate-90 text-slate-400 pointer-events-none" />
          </div>
        </div>
      )}

      {!selectedProject ? (
        <div className="portal-card rounded-2xl p-8 text-center portal-animate">
          <p className="text-xs sm:text-sm font-bold text-slate-400">Pilih acara untuk melihat detailnya</p>
        </div>
      ) : (
        <div className="space-y-3.5">
          {/* Header card */}
          <div className="portal-card rounded-2xl overflow-hidden portal-animate portal-animate-1 h-fit">
            <div className="bg-zinc-900 p-3.5 sm:p-4">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="text-[9px] font-black uppercase tracking-widest text-white/50 mb-0.5">Detail Acara</p>
                  <h3 className="text-base sm:text-lg font-black text-white leading-tight truncate">{selectedProject.projectName}</h3>
                </div>
                <span className="text-xs text-white/70 font-semibold shrink-0">{formatPortalDate(selectedProject.date)}</span>
              </div>
              <p className="text-xs text-white/60 mt-1 truncate">{selectedProject.location}</p>

              {/* Progress */}
              <div className="mt-2.5">
                <div className="flex justify-between text-[10px] font-bold text-white/50 mb-1">
                  <span>Progres Pengerjaan</span>
                  <span>{displayProgress}%</span>
                </div>
                <div className="h-1.5 bg-white/10 rounded-full overflow-hidden">
                  <div className="h-full bg-white rounded-full transition-all duration-1000" style={{ width: `${displayProgress}%` }} />
                </div>
              </div>
            </div>

            {/* Stats row */}
            <div className="grid grid-cols-2 divide-x divide-zinc-100">
              {[
                { label: 'Status', value: selectedProject.status, color: 'text-zinc-800' },
                { label: 'Tahapan', value: `${safeStatusConfig.length} Langkah`, color: 'text-zinc-800' },
              ].map(s => (
                <div key={s.label} className="px-3 py-2 text-center">
                  <p className="text-[9px] font-black uppercase tracking-widest text-zinc-400">{s.label}</p>
                  <p className={`text-xs font-black mt-0.5 ${s.color}`}>{s.value}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Journey roadmap */}
          <div className="portal-card rounded-2xl p-4 sm:p-5 portal-animate portal-animate-2">
            <p className="text-[10px] font-black uppercase tracking-widest text-zinc-400 mb-3">Perjalanan Acara</p>

            <div className="relative pl-8">
              <div className="absolute left-2.5 top-2 bottom-2 w-px bg-zinc-200" />
              <div className="absolute left-2.5 top-2 w-px progress-bar transition-all duration-1000" style={{ height: `${displayProgress}%`, maxHeight: 'calc(100% - 16px)' }} />

              <div className="space-y-3">
                {safeStatusConfig
                  .filter(s => s.name !== 'Dibatalkan' || selectedProject.status === 'Dibatalkan')
                  .map((sc, idx) => {
                    const stageIdx = safeStatusConfig.findIndex(s => s.name === selectedProject.status);
                    const isCurrent = selectedProject.status === sc.name;
                    const isPast = idx < stageIdx;
                    const isFuture = idx > stageIdx;

                    return (
                      <div key={sc.id} className="relative">
                        <div className={`absolute -left-5.5 top-1 w-4 h-4 rounded-full border-2 border-white shadow-sm z-10 flex items-center justify-center ${isPast ? 'timeline-dot-done' : isCurrent ? 'timeline-dot-current' : 'timeline-dot-future'
                          }`}>
                          {isPast && <CheckCircleIcon className="w-2.5 h-2.5 text-white" />}
                          {isCurrent && <div className="w-1.5 h-1.5 rounded-full bg-white" />}
                        </div>

                        <div className={`rounded-xl border p-3 transition-all h-fit ${isCurrent ? 'bg-white border-zinc-300 shadow-sm ring-1 ring-zinc-200' :
                          isPast ? 'bg-zinc-50 border-zinc-100 opacity-70' :
                            'bg-transparent border-transparent opacity-40'
                          }`}>
                          <div className="flex items-center justify-between gap-2">
                            <div className="flex items-center gap-2 min-w-0">
                              <span className={`text-[9px] font-black uppercase tracking-widest shrink-0 ${isCurrent ? 'text-zinc-600' : 'text-zinc-400'}`}>Tahap {idx + 1}</span>
                              <h4 className={`font-black text-sm leading-tight truncate ${isCurrent ? 'text-zinc-900' : isPast ? 'text-zinc-600' : 'text-zinc-400'}`}>{sc.name}</h4>
                              {isCurrent && <span className="px-1.5 py-0.5 bg-zinc-900 text-white rounded-full text-[8px] font-black uppercase tracking-wider shrink-0">Aktif</span>}
                            </div>
                            {sc.subStatuses.length > 0 && (
                              <span className="text-[9px] font-bold text-zinc-400 bg-zinc-100 px-2 py-0.5 rounded-full shrink-0">
                                {sc.subStatuses.filter(s => selectedProject.confirmedSubStatuses?.includes(s.name)).length}/{sc.subStatuses.length}
                              </span>
                            )}
                          </div>

                          {sc.subStatuses.length > 0 && !isFuture && (
                            <div className="mt-2 grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                              {sc.subStatuses.map(sub => {
                                const isConfirmed = selectedProject.confirmedSubStatuses?.includes(sub.name);
                                const isActive = selectedProject.activeSubStatuses?.includes(sub.name) && isCurrent;
                                return (
                                  <div key={sub.name} className={`flex items-start gap-2 p-2 rounded-lg text-xs ${isConfirmed ? 'bg-zinc-100 opacity-60' :
                                    isActive ? 'bg-zinc-100 border border-zinc-300' :
                                      'bg-zinc-50'
                                    }`}>
                                    <div className={`mt-0.5 w-3.5 h-3.5 rounded-full flex-shrink-0 flex items-center justify-center ${isConfirmed ? 'bg-zinc-600' :
                                      isActive ? 'bg-zinc-900 shadow-sm' :
                                        'border-2 border-zinc-300 bg-white'
                                      }`}>
                                      {isConfirmed && <CheckCircleIcon className="w-2 h-2 text-white" />}
                                      {isActive && <div className="w-1.5 h-1.5 rounded-full bg-white" />}
                                    </div>
                                    <div className="min-w-0">
                                      <p className={`font-bold leading-tight ${isActive ? 'text-zinc-900' : isConfirmed ? 'text-zinc-400 line-through' : 'text-zinc-700'}`}>{sub.name}</p>
                                      {sub.note && <p className="text-[10px] text-zinc-400 mt-0.5 leading-snug">{sub.note}</p>}
                                      {selectedProject.clientSubStatusNotes?.[sub.name] && (
                                        <p className="text-[10px] text-zinc-600 font-bold mt-1 bg-white rounded-lg px-2 py-0.5 border border-zinc-200">
                                          &quot;{selectedProject.clientSubStatusNotes[sub.name]}&quot;
                                        </p>
                                      )}
                                    </div>
                                  </div>
                                );
                              })}
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
