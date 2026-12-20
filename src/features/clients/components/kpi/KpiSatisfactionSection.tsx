import React, { useMemo } from 'react';
import { ClientFeedback, SatisfactionLevel } from '../../../../types';
import {
    CheckCircleIcon,
    FrownIcon,
    MehIcon,
    PlusIcon,
    Share2Icon,
    SmileIcon,
    StarIcon,
    ThumbsUpIcon,
} from '../../../../constants';
import { ModernStatCard } from '../../../../components/modernize/ModernStatCard';
import { MobileCollapsibleSection } from '../../../../shared/ui/MobileProgressiveDisclosure';
import { SatisfactionBadge, StarRatingDisplay } from './KpiSharedBadges';
import { ClientKpiStatModalKey, SatisfactionCounts } from './kpiTypes';

interface KpiSatisfactionSectionProps {
    avgRating: number;
    totalFeedback: number;
    satisfactionCounts: SatisfactionCounts;
    filteredFeedback: ClientFeedback[];
    onOpenShareModal: () => void;
    onOpenFeedbackModal: () => void;
    onOpenStatModal: (key: ClientKpiStatModalKey) => void;
}

export const KpiSatisfactionSection: React.FC<KpiSatisfactionSectionProps> = ({
    avgRating,
    totalFeedback,
    satisfactionCounts,
    filteredFeedback,
    onOpenShareModal,
    onOpenFeedbackModal,
    onOpenStatModal,
}) => {
    const satisfactionConfig = useMemo(
        () => [
            {
                key: 'very-satisfied' as const,
                level: SatisfactionLevel.VERY_SATISFIED,
                label: 'Sangat Puas',
                icon: <SmileIcon className="w-5 h-5" />,
                colorVariant: 'green' as const,
                barColor: 'bg-emerald-500',
                count: satisfactionCounts[SatisfactionLevel.VERY_SATISFIED],
            },
            {
                key: 'satisfied' as const,
                level: SatisfactionLevel.SATISFIED,
                label: 'Puas',
                icon: <ThumbsUpIcon className="w-5 h-5" />,
                colorVariant: 'blue' as const,
                barColor: 'bg-sky-500',
                count: satisfactionCounts[SatisfactionLevel.SATISFIED],
            },
            {
                key: 'neutral' as const,
                level: SatisfactionLevel.NEUTRAL,
                label: 'Biasa Saja',
                icon: <MehIcon className="w-5 h-5" />,
                colorVariant: 'orange' as const,
                barColor: 'bg-amber-500',
                count: satisfactionCounts[SatisfactionLevel.NEUTRAL],
            },
            {
                key: 'unsatisfied' as const,
                level: SatisfactionLevel.UNSATISFIED,
                label: 'Tidak Puas',
                icon: <FrownIcon className="w-5 h-5" />,
                colorVariant: 'red' as const,
                barColor: 'bg-red-500',
                count: satisfactionCounts[SatisfactionLevel.UNSATISFIED],
            },
        ],
        [satisfactionCounts],
    );

    const actionRecommendations = useMemo(() => {
        const recs = [];
        if (satisfactionCounts[SatisfactionLevel.UNSATISFIED] > 0) {
            recs.push({
                id: 'follow-up',
                icon: <FrownIcon className="w-5 h-5 text-white" />,
                bg: 'bg-red-600',
                fg: 'text-white',
                sub: 'text-white/85',
                title: 'Tindak Lanjuti Testimoni Negatif',
                text: `${satisfactionCounts[SatisfactionLevel.UNSATISFIED]} pengantin tidak puas. Segera hubungi mereka.`,
            });
        }
        if (satisfactionCounts[SatisfactionLevel.VERY_SATISFIED] > 2) {
            recs.push({
                id: 'testimonials',
                icon: <SmileIcon className="w-5 h-5 text-white" />,
                bg: 'bg-emerald-600',
                fg: 'text-white',
                sub: 'text-white/85',
                title: 'Manfaatkan Testimoni Positif',
                text: 'Banyak ulasan sangat puas. Minta izin untuk dipublikasikan di sosial media.',
            });
        }
        if (satisfactionCounts[SatisfactionLevel.NEUTRAL] > 0) {
            recs.push({
                id: 'analyze',
                icon: <MehIcon className="w-5 h-5 text-slate-950" />,
                bg: 'bg-amber-500',
                fg: 'text-slate-950',
                sub: 'text-slate-900/80',
                title: 'Analisis Masukan Netral',
                text: 'Pelajari masukan netral untuk menemukan area yang bisa ditingkatkan.',
            });
        }
        return recs;
    }, [satisfactionCounts]);

    return (
        <MobileCollapsibleSection
            title="Analisis Kepuasan & Testimoni"
            subtitle={`Rating rata-rata ${avgRating.toFixed(1)}/5 dari ${totalFeedback} ulasan`}
            badge={`★ ${avgRating.toFixed(1)}`}
            defaultOpen={true}
        >
            <div className="bg-brand-surface rounded-2xl border border-brand-border p-5 widget-animate" style={{ animationDelay: '380ms' }}>
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
                    <div>
                        <h4 className="text-base font-bold text-gradient">Analisis Kepuasan Pengantin</h4>
                        <p className="text-xs text-brand-text-secondary mt-0.5">{totalFeedback} total testimoni dikumpulkan</p>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                        <button onClick={onOpenShareModal} className="button-secondary inline-flex items-center gap-1.5 text-sm">
                            <Share2Icon className="w-4 h-4" /> Bagikan Form
                        </button>
                        <button onClick={onOpenFeedbackModal} className="button-primary inline-flex items-center gap-1.5 text-sm">
                            <PlusIcon className="w-4 h-4" /> Tambah Masukan
                        </button>
                    </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 mb-6">
                    <div className="flex flex-col items-center justify-center bg-brand-bg rounded-2xl border border-brand-border/40 p-5">
                        <p className="text-5xl font-black text-brand-text-light mb-1">{avgRating.toFixed(1)}</p>
                        <StarRatingDisplay rating={Math.round(avgRating)} />
                        <p className="text-xs text-brand-text-secondary mt-2">{totalFeedback > 0 ? `Dari ${totalFeedback} testimoni` : 'Belum ada testimoni'}</p>
                    </div>

                    <div className="lg:col-span-2 flex flex-col justify-center gap-3">
                        {satisfactionConfig.map(s => {
                            const pct = totalFeedback > 0 ? (s.count / totalFeedback) * 100 : 0;
                            return (
                                <button key={s.key} onClick={() => onOpenStatModal(s.key)} className="group text-left focus:outline-none">
                                    <div className="flex items-center gap-3">
                                        <div className="flex items-center gap-2 w-32 shrink-0">
                                            <span className="text-brand-text-secondary">{s.icon}</span>
                                            <span className="text-xs font-medium text-brand-text-secondary truncate">{s.label}</span>
                                        </div>
                                        <div className="flex-1 h-2.5 bg-brand-bg rounded-full overflow-hidden">
                                            <div
                                                className={`h-full rounded-full transition-all duration-700 ${s.barColor} group-hover:opacity-80`}
                                                style={{ width: `${pct}%` }}
                                            />
                                        </div>
                                        <span className="text-sm font-bold text-brand-text-light w-8 text-right shrink-0">{s.count}</span>
                                    </div>
                                </button>
                            );
                        })}
                    </div>
                </div>

                <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-6">
                    {satisfactionConfig.map(s => {
                        const variantMap: Record<string, 'primary' | 'secondary' | 'success' | 'warning' | 'error'> = {
                            green: 'success',
                            blue: 'primary',
                            orange: 'warning',
                            red: 'error',
                        };
                        return (
                            <div key={s.key} className="cursor-pointer" onClick={() => onOpenStatModal(s.key)}>
                                <ModernStatCard
                                    icon={s.icon}
                                    title={s.label}
                                    value={s.count.toString()}
                                    iconColorVariant={variantMap[s.colorVariant] || 'primary'}
                                    subtitle="Klik untuk detail"
                                />
                            </div>
                        );
                    })}
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-5 gap-5 pt-5 border-t border-brand-border">
                    <div className="lg:col-span-2">
                        <h5 className="text-sm font-bold text-brand-text-light mb-3 flex items-center gap-2">
                            <span className="w-1.5 h-4 rounded-full bg-brand-accent inline-block" />
                            Rekomendasi Aksi
                        </h5>
                        <div className="space-y-2">
                            {actionRecommendations.length > 0 ? (
                                actionRecommendations.map(rec => (
                                    <div key={rec.id} className={`p-3 rounded-xl ${rec.bg} flex items-start gap-3`}>
                                        <div className="shrink-0 mt-0.5">{rec.icon}</div>
                                        <div>
                                            <p className={`text-xs font-bold ${rec.fg}`}>{rec.title}</p>
                                            <p className={`text-[11px] ${rec.sub} mt-0.5 leading-relaxed`}>{rec.text}</p>
                                        </div>
                                    </div>
                                ))
                            ) : (
                                <div className="flex flex-col items-center justify-center py-10 text-center">
                                    <CheckCircleIcon className="w-8 h-8 text-emerald-600 mb-2" />
                                    <p className="text-sm font-medium text-brand-text-light">Semua baik-baik saja!</p>
                                    <p className="text-xs text-brand-text-secondary mt-1">Tidak ada rekomendasi khusus saat ini.</p>
                                </div>
                            )}
                        </div>
                    </div>

                    <div className="lg:col-span-3">
                        <h5 className="text-sm font-bold text-brand-text-light mb-3 flex items-center gap-2">
                            <span className="w-1.5 h-4 rounded-full bg-brand-accent inline-block" />
                            Masukan Terbaru
                        </h5>
                        <div className="space-y-2 max-h-[420px] overflow-y-auto pr-1 custom-scrollbar">
                            {filteredFeedback.slice(0, 10).map(item => (
                                <div key={item.id} className="bg-brand-bg rounded-xl border border-brand-border/40 p-3 hover:border-brand-border transition-colors">
                                    <div className="flex items-start justify-between gap-2 mb-2">
                                        <div className="min-w-0">
                                            <p className="font-semibold text-sm text-brand-text-light truncate">{item.clientName}</p>
                                            <div className="flex items-center gap-2 mt-1">
                                                <SatisfactionBadge satisfaction={item.satisfaction} />
                                                <StarRatingDisplay rating={item.rating} size="sm" />
                                            </div>
                                        </div>
                                        <p className="text-[10px] text-brand-text-secondary shrink-0 mt-0.5">
                                            {new Date(item.date).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })}
                                        </p>
                                    </div>
                                    <p className="text-xs text-brand-text-secondary leading-relaxed border-t border-brand-border/40 pt-2 mt-1 italic">
                                        "{item.feedback}"
                                    </p>
                                </div>
                            ))}
                            {filteredFeedback.length === 0 && (
                                <div className="flex flex-col items-center justify-center py-12 text-center">
                                    <StarIcon className="w-8 h-8 text-brand-text-secondary mb-2" />
                                    <p className="text-sm font-medium text-brand-text-light">Belum ada masukan</p>
                                    <p className="text-xs text-brand-text-secondary mt-1">Bagikan form ke pengantin untuk mulai mengumpulkan testimoni.</p>
                                </div>
                            )}
                            {filteredFeedback.length > 10 && (
                                <p className="text-center text-xs text-brand-text-secondary mt-2">Menampilkan 10 dari {filteredFeedback.length} testimoni terbaru</p>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </MobileCollapsibleSection>
    );
};
