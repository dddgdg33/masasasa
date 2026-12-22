import React from 'react';
import { ClientPortalProps, Profile } from '../../../types';
import HelpBox from '../../../shared/ui/HelpBox';
import PackageTermsDisplay from '../../packages/components/PackageTermsDisplay';
import { getPackageTerms } from '../../packages/packageTerms';
import WorkflowDisplay from '../../packages/components/WorkflowDisplay';
import { getWorkflows } from '../../packages/workflows';
import { useClientPortal } from '../hooks/useClientPortal';
import { formatPortalDate, PORTAL_STYLES } from './portal/portalUtils';
import { PortalDashboardTab } from './portal/PortalDashboardTab';
import { PortalProjectsTab } from './portal/PortalProjectsTab';
import { PortalMeetingsTab } from './portal/PortalMeetingsTab';
import { PortalGalleryTab } from './portal/PortalGalleryTab';
import { PortalFinanceTab } from './portal/PortalFinanceTab';
import { PortalFeedbackTab } from './portal/PortalFeedbackTab';
import { PortalDocumentViewerModal } from './portal/PortalDocumentViewerModal';

const ClientPortal: React.FC<ClientPortalProps> = ({
  accessId,
  clients = [],
  projects = [],
  transactions = [],
  setClientFeedback,
  showNotification,
  userProfile,
  packages = [],
}) => {
  const profile = userProfile || ({} as Profile);
  const {
    client,
    isVendorClient,
    clientProjects,
    portalTransactions,
    isFetchingDirect,
    hasAttemptedDirectFetch,
    viewingDocument,
    setViewingDocument,
    activeTab,
    setActiveTab,
    tabs,
  } = useClientPortal({ accessId, clients, projects });

  // Portal publik mengambil transaksi sendiri lewat RPC; prop `transactions`
  // dari dataset global hanya fallback untuk konteks staf.
  const effectiveTransactions = portalTransactions.length > 0 ? portalTransactions : transactions;

  if (!client) {
    if (accessId && (isFetchingDirect || !hasAttemptedDirectFetch)) {
      return (
        <div className="flex items-center justify-center min-h-screen portal-page">
          <style>{PORTAL_STYLES}</style>
          <div className="flex flex-col items-center gap-4 text-center">
            <div className="relative w-12 h-12">
              <div className="absolute inset-0 rounded-full border-4 border-zinc-200" />
              <div className="absolute inset-0 rounded-full border-4 border-transparent border-t-zinc-800 animate-spin" />
            </div>
            <p className="text-sm font-semibold text-slate-500 animate-pulse">Memuat Portal Pengantin…</p>
          </div>
        </div>
      );
    }
    return (
      <div className="flex items-center justify-center min-h-screen portal-page px-4">
        <style>{PORTAL_STYLES}</style>
        <div className="portal-card rounded-3xl p-10 text-center max-w-md w-full">
          <h1 className="text-2xl font-black text-slate-800">Portal Tidak Ditemukan</h1>
          <p className="mt-2 text-sm text-slate-500 leading-relaxed">Tautan portal yang Anda buka tidak valid atau sudah tidak aktif.</p>
          <a href="#/home" className="mt-6 inline-flex items-center gap-2 px-6 py-3 bg-zinc-900 text-white rounded-2xl text-sm font-bold shadow-lg hover:scale-105 transition-transform">
            Kembali ke Beranda
          </a>
        </div>
      </div>
    );
  }

  return (
    <div className="portal-page">
      <style>{PORTAL_STYLES}</style>

      {/* HERO BANNER */}
      <div
        className="hero-gradient relative overflow-hidden"
        style={profile.publicPageConfig?.backgroundImages?.portalPengantin ? { backgroundImage: `url(${profile.publicPageConfig.backgroundImages.portalPengantin})` } : undefined}
      >
        <div className="portal-hero-overlay absolute inset-0 bg-black/60 pointer-events-none" />
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute -top-20 -right-20 w-96 h-96 bg-white/5 rounded-full blur-3xl" />
          <div className="absolute -bottom-20 -left-20 w-64 h-64 bg-white/5 rounded-full blur-3xl" />
        </div>

        <div className="relative max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-14">
          <div className="flex flex-col sm:flex-row sm:items-center gap-4 sm:gap-6">
            {client.avatarUrl && (
              <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-3xl overflow-hidden bg-white/10 border-2 border-white/20 flex items-center justify-center flex-shrink-0 shadow-xl">
                <img src={client.avatarUrl} alt={`${client.name} avatar`} className="w-full h-full object-cover" loading="lazy" decoding="async" />
              </div>
            )}

            <div className="flex-1 min-w-0">
              <p className="text-white/75 text-xs font-semibold uppercase tracking-widest mb-1">{profile?.companyName || ''}</p>
              <h1 className="text-2xl sm:text-3xl font-black text-white leading-tight">
                Halo, <span className="text-zinc-300">{(client.name || 'Pengantin').split(/[\s&]/)[0]}!</span>
              </h1>
              <p className="text-white/85 text-sm mt-1 font-medium">Selamat datang di portal pernikahan Anda</p>

              <div className="mt-3 sm:mt-4 flex flex-wrap gap-2">
                {clientProjects.length > 0 && (
                  <span className="inline-flex items-center px-3 py-1 rounded-full bg-white/10 border border-white/15 text-white text-xs font-semibold">
                    {clientProjects.length} Acara
                  </span>
                )}
                {clientProjects.some(p => p.paymentStatus === 'Lunas') && (
                  <span className="inline-flex items-center px-3 py-1 rounded-full bg-white/10 border border-white/15 text-zinc-200 text-xs font-semibold">
                    Lunas
                  </span>
                )}
                <span className="inline-flex items-center px-3 py-1 rounded-full bg-white/10 border border-white/15 text-white text-xs font-semibold">
                  Terdaftar sejak {formatPortalDate(client.since)}
                </span>
              </div>
            </div>

            <div className="flex-shrink-0">
              <HelpBox variant="public" phone={profile?.phone || '085693994277'} buttonOnly />
            </div>
          </div>
        </div>
      </div>

      {/* TAB NAV */}
      <div className="sticky top-0 z-20 bg-white/90 backdrop-blur-xl border-b border-zinc-200 shadow-sm">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="portal-tab-navigation flex gap-1 py-2 overflow-x-auto scrollbar-hide">
            {tabs.map(tab => (
              <button
                key={tab.key}
                onClick={() => {
                  setActiveTab(tab.key);
                  if (window.innerWidth <= 640) {
                    window.scrollTo({ top: 0, behavior: 'instant' });
                  }
                }}
                className={`portal-tab-button flex-shrink-0 inline-flex items-center px-4 py-2 rounded-xl text-xs font-bold transition-all duration-200 ${
                  activeTab === tab.key
                    ? tab.active
                    : 'text-zinc-500 hover:text-zinc-800 hover:bg-zinc-100'
                }`}
              >
                <span>{tab.label}</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* TAB CONTENT */}
      <div className="portal-tab-content max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {activeTab === 'beranda' && !isVendorClient && <PortalDashboardTab projects={clientProjects} profile={profile} packages={packages} />}
        {activeTab === 'proyek' && <PortalProjectsTab projects={clientProjects} profile={profile} />}
        {activeTab === 'meeting' && <PortalMeetingsTab projects={clientProjects} />}
        {activeTab === 'dokumen' && <PortalGalleryTab projects={clientProjects} />}
        {activeTab === 'keuangan' && !isVendorClient && <PortalFinanceTab projects={clientProjects} transactions={effectiveTransactions} onViewDocument={setViewingDocument} />}
        {activeTab === 'syarat-paket' && !isVendorClient && (
          <PackageTermsDisplay
            terms={getPackageTerms(profile.publicPageConfig?.packageTerms)}
            packageName={Array.from(new Set(clientProjects.map(project =>
              packages.find(pkg => pkg.id === project.packageId)?.name || project.packageName,
            ).filter((name): name is string => !!name))).join(', ') || undefined}
            showHeader={false}
          />
        )}
        {activeTab === 'workflow' && !isVendorClient && (
          <WorkflowDisplay
            workflows={getWorkflows(profile.publicPageConfig)}
            projectName={clientProjects.map(project => project.projectName).filter(Boolean).join(', ') || undefined}
            showHeader={false}
          />
        )}
        {activeTab === 'testimoni' && <PortalFeedbackTab client={client} setClientFeedback={setClientFeedback} showNotification={showNotification} />}
      </div>

      <PortalDocumentViewerModal
        viewingDocument={viewingDocument}
        onClose={() => setViewingDocument(null)}
        profile={profile}
        packages={packages}
        client={client}
        projects={clientProjects}
        transactions={effectiveTransactions}
      />
    </div>
  );
};

export default ClientPortal;
