import { Project, ProjectStatusConfig, SatisfactionLevel, Transaction } from '../../../../types';
import { formatDateId } from '../../../../utils/formatters';

export type PortalViewingDocument =
  | { type: 'invoice'; project: Project; data: Project }
  | { type: 'receipt'; project: Project; data: Transaction };

export const formatPortalDate = (d: string) => formatDateId(d, undefined, 'Belum ditentukan');

const formatPortalCurrency = (
  amount: number,
  opts?: { showDecimals?: boolean; compact?: boolean },
) => {
  const { showDecimals = true, compact = false } = opts || {};
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: showDecimals ? 2 : 0,
    maximumFractionDigits: showDecimals ? 2 : 0,
    notation: compact ? 'compact' : 'standard',
  }).format(amount);
};

export const formatDocumentCurrency = (n: number) => formatPortalCurrency(n, { showDecimals: true });
export const formatDisplayCurrency = (n: number) => formatPortalCurrency(n, { showDecimals: false });

export const getSatisfactionFromRating = (r: number): SatisfactionLevel => {
  if (r >= 5) return SatisfactionLevel.VERY_SATISFIED;
  if (r >= 4) return SatisfactionLevel.SATISFIED;
  if (r >= 3) return SatisfactionLevel.NEUTRAL;
  return SatisfactionLevel.UNSATISFIED;
};

export const getDisplayProgress = (project: Project, config: ProjectStatusConfig[]): number => {
  if (!config?.length) return typeof project.progress === 'number' ? Math.round(project.progress) : 0;
  const raw = project.progress;
  if (typeof raw === 'number' && !Number.isNaN(raw) && raw >= 0 && raw <= 100) return Math.round(raw);
  const idx = config.findIndex(s => s.name === project.status);
  if (idx === -1) return 0;
  const sc = config[idx];
  if (sc.defaultProgress != null) return Math.min(100, Math.max(0, sc.defaultProgress));
  return Math.round(((idx + 1) / config.length) * 100);
};

export const PORTAL_STYLES = `
  /* ── base ── */
  .portal-page { background: #f4f4f5; min-height: 100vh; }

  .portal-card {
    background: #ffffff;
    border: 1px solid #e4e4e7;
    box-shadow: 0 2px 12px -4px rgba(0,0,0,0.08), 0 1px 2px rgba(0,0,0,0.04);
  }

  .portal-surface {
    background: #ffffff;
  }

  .portal-border {
    border-color: #e4e4e7;
  }

  /* ── hero ── */
  .hero-gradient { 
    background: linear-gradient(135deg, #334155, #0f172a);
  }

  /* ── tabs ── */
  .tab-active-mono {
    background: #18181b;
    color: #ffffff;
    box-shadow: 0 4px 14px -4px rgba(0,0,0,0.30);
  }

  /* ── progress bar ── */
  .progress-bar { background: #3f3f46; }

  /* ── timeline dots ── */
  .timeline-dot-done    { background: #52525b; }
  .timeline-dot-current { background: #18181b; animation: portalPulse 2s infinite; }
  .timeline-dot-future  { background: #d4d4d8; }

  @keyframes portalPulse {
    0%,100% { box-shadow: 0 0 0 0 rgba(24,24,27,0.30); }
    50%      { box-shadow: 0 0 0 8px rgba(24,24,27,0); }
  }
  @keyframes portalFadeUp {
    from { opacity:0; transform:translateY(14px); }
    to   { opacity:1; transform:translateY(0); }
  }
  .portal-animate   { animation: portalFadeUp 0.4s ease both; }
  .portal-animate-1 { animation-delay:0.05s; }
  .portal-animate-2 { animation-delay:0.10s; }
  .portal-animate-3 { animation-delay:0.15s; }
  .portal-animate-4 { animation-delay:0.20s; }
  .portal-animate-5 { animation-delay:0.25s; }

  @media (max-width: 640px) {
    .portal-page .portal-tab-content {
      scroll-margin-top: 60px;
    }

    .portal-page .portal-hero-overlay {
      background-color: rgba(0, 0, 0, 0.8);
    }

    .portal-page .portal-tab-navigation {
      display: grid;
      grid-template-columns: repeat(3, minmax(0, 1fr));
      gap: 0;
      overflow: visible;
    }

    .portal-page .portal-tab-navigation > .portal-tab-button {
      min-width: 0;
      justify-content: center;
      padding-left: 0.375rem;
      padding-right: 0.375rem;
      text-align: center;
      white-space: normal;
      line-height: 1.2;
    }

    :is(#root:not(:has(main[data-mobile-ui-scale-excluded="true"], #invoice, .invoice-document-mobile, .print-invoice, .printable-content, .pdf-viewer)), .app-modal-dialog:not(:has(#invoice, .invoice-document-mobile, .print-invoice, .printable-content, .pdf-viewer))) button:not(.bottom-nav button).portal-tab-button {
      min-height: 44px !important;
    }

    .portal-page [class*="text-[8px]"] {
      font-size: 0.65rem !important;
      line-height: 1.25 !important;
    }

    .portal-page [class*="text-[9px]"] {
      font-size: 0.7rem !important;
      line-height: 1.3 !important;
    }

    .portal-page [class*="text-[10px]"] {
      font-size: 0.76rem !important;
      line-height: 1.35 !important;
    }

    .portal-page .text-xs {
      font-size: 0.8rem !important;
      line-height: 1.4 !important;
    }
  }
`;
