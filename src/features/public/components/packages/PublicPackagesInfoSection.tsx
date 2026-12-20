import React from 'react';
import { CheckCircle2 } from 'lucide-react';
import { PackageTermItem, WorkflowItem } from '../../../../types';

export const PublicPackageTermsContent: React.FC<{
    activePackageTerms: PackageTermItem[];
    rawTermsAndConditions?: string;
}> = ({ activePackageTerms, rawTermsAndConditions }) => {
    if (activePackageTerms && activePackageTerms.length > 0) {
        return (
            <>
                {activePackageTerms.map((section, sIdx) => (
                    <div key={section.id || sIdx} className="border border-brand-border/80 bg-brand-bg/40 rounded-xl p-3.5 space-y-2.5">
                        <h4 className="font-semibold text-brand-text-light text-sm flex items-center gap-2 workflow-label">
                            <span className="w-5 h-5 rounded-md bg-brand-accent/20 text-brand-accent flex items-center justify-center text-xs font-semibold">
                                {sIdx + 1}
                            </span>
                            <span>{section.title}</span>
                        </h4>
                        <ul className="space-y-1.5 pl-7 text-sm text-brand-text-secondary workflow-copy">
                            {section.items.map((item, itemIdx) => (
                                <li key={itemIdx} className="flex items-start gap-2">
                                    <CheckCircle2 className="w-3.5 h-3.5 text-brand-accent shrink-0 mt-0.5" />
                                    <span className="leading-snug">{item}</span>
                                </li>
                            ))}
                        </ul>
                    </div>
                ))}
            </>
        );
    }

    if (rawTermsAndConditions && rawTermsAndConditions.trim() !== '') {
        const emojiRegex = /^(📜|📅|💰|📦|⏱|➕)\s/;
        return (
            <div>
                {rawTermsAndConditions.split('\n').map((line, index) => {
                    if (line.trim() === '') return <div key={index} className="h-4" />;
                    if (emojiRegex.test(line)) {
                        return <h3 key={index} className="text-lg font-semibold text-gradient mt-4 mb-2">{line}</h3>;
                    }
                    if (line.trim().startsWith('- ')) {
                        return <p key={index} className="ml-4 text-brand-text-primary">{line.trim().substring(2)}</p>;
                    }
                    return <p key={index} className="text-brand-text-primary">{line}</p>;
                })}
            </div>
        );
    }

    return (
        <p className="text-brand-text-secondary text-center py-8">
            Syarat dan ketentuan paket belum diatur oleh vendor.
        </p>
    );
};

export const PublicWorkflowContent: React.FC<{ activeWorkflows: WorkflowItem[] }> = ({ activeWorkflows }) => {
    if (activeWorkflows && activeWorkflows.length > 0) {
        return (
            <>
                {activeWorkflows.map((wf, wfIdx) => (
                    <div key={wf.id || wfIdx} className="border border-brand-border rounded-xl overflow-hidden bg-brand-bg/40">
                        <div className="w-full flex justify-between items-center text-left p-3 workflow-trigger">
                            <div className="flex items-center gap-2">
                                <span className="w-5 h-5 rounded-md bg-brand-accent/20 text-brand-accent flex items-center justify-center text-xs font-semibold">
                                    {wfIdx + 1}
                                </span>
                                <h4 className="font-semibold text-brand-text-light text-sm workflow-label">
                                    {wf.title}
                                </h4>
                            </div>
                            <span className="text-[10px] bg-brand-surface text-brand-text-secondary px-2 py-0.5 rounded-full border border-brand-border workflow-meta">
                                {wf.timeline.length} Tahapan
                            </span>
                        </div>
                        <div className="p-3 pt-1 space-y-2 border-t border-brand-border/60">
                            {wf.timeline.map((item, itemIdx) => (
                                <div key={itemIdx} className="flex items-start gap-2.5 text-sm text-brand-text-secondary workflow-copy">
                                    <span className="w-4 h-4 rounded-full bg-brand-accent/15 text-brand-accent flex items-center justify-center text-[10px] font-semibold mt-0.5 shrink-0">
                                        {itemIdx + 1}
                                    </span>
                                    <span className="leading-snug">{item}</span>
                                </div>
                            ))}
                        </div>
                    </div>
                ))}
            </>
        );
    }

    return (
        <p className="text-brand-text-secondary text-center py-8">
            Workflow layanan belum diatur oleh vendor.
        </p>
    );
};

interface PublicPackagesInfoSectionProps {
    activePackageTerms: PackageTermItem[];
    rawTermsAndConditions?: string;
    isTermsOpen: boolean;
    onToggleTerms: () => void;
}

export const PublicPackagesInfoSection: React.FC<PublicPackagesInfoSectionProps> = ({
    activePackageTerms,
    rawTermsAndConditions,
    isTermsOpen,
    onToggleTerms,
}) => (
    <section className="mb-12 md:mb-16 widget-animate" style={{ animationDelay: '200ms' }}>
        {/* ── Syarat & Ketentuan Paket ── */}
        <div
            className="p-3 md:p-4 sm:p-6"
            onClick={onToggleTerms}
        >
            <div className={`transition-all duration-500 ease-in-out grid ${isTermsOpen ? 'grid-rows-[1fr] mt-4 opacity-100' : 'grid-rows-[0fr] opacity-0'}`}>
                <div className="overflow-hidden">
                    <div className="max-h-96 overflow-y-auto pr-1 space-y-3">
                        <PublicPackageTermsContent
                            activePackageTerms={activePackageTerms}
                            rawTermsAndConditions={rawTermsAndConditions}
                        />
                    </div>
                </div>
            </div>
        </div>
    </section>
);
