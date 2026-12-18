import React from 'react';
import { PackageOrderFlowStep } from '../../types';

interface OrderFlowSectionProps {
  steps: PackageOrderFlowStep[];
}

const splitParagraphs = (text: string) =>
  text
    .split(/\n+/)
    .map(line => line.trim())
    .filter(Boolean);

/**
 * "Alur Pemesanan" global di halaman publik /katalog-paket.
 * Setiap langkah menampilkan deskripsi singkat; penjelasan rinci (bila ada)
 * selalu ditampilkan terbuka, tanpa perlu diklik.
 */
const OrderFlowSection: React.FC<OrderFlowSectionProps> = ({ steps }) => {
  if (steps.length === 0) return null;

  return (
    <section className="mt-10">
      <h2 className="text-lg font-bold text-slate-900 sm:text-xl">Alur Pemesanan</h2>
      <p className="mt-1 text-sm text-slate-500">
        Tahapan pemesanan dan ketentuan kerja sama di Masa Poto.
      </p>

      <div className="mt-4 space-y-4">
        {steps.map((step, index) => {
          const paragraphs = splitParagraphs(step.detail);
          return (
            <div
              key={step.id}
              className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"
            >
              <div className="flex gap-4 p-5">
                <span className="text-2xl font-extrabold leading-none tabular-nums text-slate-300">
                  {String(step.stepOrder || index + 1).padStart(2, '0')}
                </span>
                <div className="min-w-0 flex-1">
                  <h3 className="text-base font-bold text-slate-900">{step.title}</h3>
                  {step.description && (
                    <p className="mt-1 text-sm leading-relaxed text-slate-600">{step.description}</p>
                  )}
                </div>
              </div>

              {paragraphs.length > 0 && (
                <div className="border-t border-slate-100 bg-slate-50 px-5 py-4">
                  {step.detailTitle && (
                    <h4 className="text-[11px] font-bold uppercase tracking-[0.14em] text-slate-500">
                      {step.detailTitle}
                    </h4>
                  )}
                  <div className="mt-2 space-y-2">
                    {paragraphs.map((paragraph, paragraphIndex) => (
                      <p key={paragraphIndex} className="text-[13px] leading-relaxed text-slate-600">
                        {paragraph}
                      </p>
                    ))}
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
};

export default OrderFlowSection;
