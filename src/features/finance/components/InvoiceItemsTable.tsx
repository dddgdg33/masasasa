import React from 'react';
import { formatCurrency } from '../../../utils/formatters';
import { Package, PhysicalItem, Project } from '../../../types';

interface InvoiceItemsTableProps {
  project: Project;
  safePackages: Package[];
  safeAddOns: NonNullable<Project['addOns']>;
  safeAdditionalPackages: NonNullable<Project['additionalPackages']>;
  safeCustomCosts: NonNullable<Project['customCosts']>;
  packagePrice: number;
  displayTeam: string;
  displayDigitalItems: string[];
  displayPhysicalItems: PhysicalItem[];
}

export const InvoiceItemsTable: React.FC<InvoiceItemsTableProps> = ({
  project,
  safePackages,
  safeAddOns,
  safeAdditionalPackages,
  safeCustomCosts,
  packagePrice,
  displayTeam,
  displayDigitalItems,
  displayPhysicalItems,
}) => (
  <div className="invoice-table-wrapper mb-2.5 sm:mb-6">
    <table className="invoice-table-tight w-full text-left">
      <colgroup>
        <col style={{ width: '8%' }} />
        <col style={{ width: '68%' }} />
        <col style={{ width: '24%' }} />
      </colgroup>
      <thead>
        <tr className="bg-slate-100 border-b border-black print:bg-slate-50">
          <th className="px-1.5 py-1 sm:px-3 sm:py-2 text-center text-[7px] sm:text-[10px] font-black text-black uppercase tracking-widest border-r border-black">No</th>
          <th className="px-1.5 py-1 sm:px-3 sm:py-2 text-[7px] sm:text-[10px] font-black text-black uppercase tracking-widest border-r border-black">Deskripsi Produk / Layanan</th>
          <th className="px-1.5 py-1 sm:px-3 sm:py-2 text-right text-[7px] sm:text-[10px] font-black text-black uppercase tracking-widest">Total Harga</th>
        </tr>
      </thead>
      <tbody className="divide-y divide-black print:divide-black text-[8px] sm:text-[12px]">
        <tr className="align-top bg-white">
          <td className="px-1.5 py-1 sm:px-3 sm:py-2 text-center text-slate-800 font-medium border-r border-black align-top">1</td>
          <td className="px-1.5 py-1 sm:px-3 sm:py-2 border-r border-black align-top">
            <div className="invoice-desc-box m-0 p-0 block">
              <p className="invoice-item-title invoice-item-title-main font-bold text-slate-800 text-[8.5px] sm:text-[13px] print:text-black m-0 p-0">{project.packageName}</p>
              {displayTeam && (
                <p className="invoice-item-sub text-[7px] sm:text-[10px] text-slate-500 leading-tight flex items-start gap-1">
                  <span className="shrink-0">•</span>
                  <span>{displayTeam}</span>
                </p>
              )}
              {displayDigitalItems.length > 0 ? (
                <div className="mt-0.5 sm:mt-1 space-y-0 sm:space-y-0.5">
                  {displayDigitalItems.map((item, idx) => (
                    <p key={idx} className="invoice-item-sub text-[7px] sm:text-[10px] text-slate-500 leading-tight flex items-start gap-1">
                      <span className="shrink-0">•</span>
                      <span>{item}</span>
                    </p>
                  ))}
                </div>
              ) : (
                <p className="invoice-item-sub text-[7px] sm:text-[10px] text-slate-500 mt-0.5 italic">Package utama layanan profesional</p>
              )}

              {displayPhysicalItems.length > 0 && (
                <div className="mt-1 pt-1 sm:mt-1.5 sm:pt-1.5 border-t border-slate-200 space-y-0 sm:space-y-0.5">
                  <p className="invoice-item-tag text-[6.5px] sm:text-[9px] font-black text-slate-500 uppercase tracking-wider mb-0.5">Vendor (Allpackage):</p>
                  {displayPhysicalItems.map((item, idx) => (
                    <p key={idx} className="invoice-item-sub text-[7px] sm:text-[10px] text-slate-500 leading-tight flex items-start gap-1">
                      <span className="shrink-0">•</span>
                      <span>{item.name}</span>
                    </p>
                  ))}
                </div>
              )}
            </div>
          </td>
          <td className="px-1.5 py-1 sm:px-3 sm:py-2 text-right font-bold text-slate-800 text-[8px] sm:text-[12px] whitespace-nowrap print:text-black align-top">{formatCurrency(packagePrice)}</td>
        </tr>
        {safeAdditionalPackages.map((packageItem, idx) => {
          const additionalPackage = safePackages.find(item => item.id === packageItem.id || item.name === packageItem.name);
          const deliverables = [
            ...(additionalPackage?.digitalItems || []),
            ...(additionalPackage?.physicalItems || []).map(item => item.name),
          ].filter(Boolean);

          return (
            <tr key={packageItem.id || `additional-package-${idx}`} className="align-top bg-white">
              <td className="px-1.5 py-1 sm:px-3 sm:py-2 text-center text-slate-800 font-medium border-r border-black align-top">{2 + idx}</td>
              <td className="px-1.5 py-1 sm:px-3 sm:py-2 border-r border-black align-top">
                <div className="invoice-desc-box m-0 p-0 block">
                  <p className="invoice-item-title invoice-item-title-main font-bold text-slate-800 text-[8.5px] sm:text-[13px] print:text-black m-0 p-0">{packageItem.name || additionalPackage?.name}</p>
                  {deliverables.length > 0 && (
                    <div className="mt-0.5 sm:mt-1 space-y-0 sm:space-y-0.5">
                      {deliverables.map((item, itemIndex) => (
                        <p key={`${packageItem.id}-${itemIndex}`} className="invoice-item-sub text-[7px] sm:text-[10px] text-slate-500 leading-tight flex items-start gap-1">
                          <span className="shrink-0">•</span>
                          <span>{item}</span>
                        </p>
                      ))}
                    </div>
                  )}
                </div>
              </td>
              <td className="px-1.5 py-1 sm:px-3 sm:py-2 text-right font-medium text-slate-800 text-[8px] sm:text-[12px] whitespace-nowrap print:text-black align-top">{formatCurrency(Number(packageItem.price) || 0)}</td>
            </tr>
          );
        })}
        {safeAddOns.map((addon, idx) => (
          <tr key={addon.id || idx} className="align-top bg-white">
            <td className="px-1.5 py-1 sm:px-3 sm:py-2 text-center text-slate-800 font-medium border-r border-black align-top">{2 + safeAdditionalPackages.length + idx}</td>
            <td className="px-1.5 py-1 sm:px-3 sm:py-2 border-r border-black align-top">
              <div className="invoice-desc-box m-0 p-0 block">
                <p className="invoice-item-title font-medium text-slate-800 text-[8px] sm:text-[12px] print:text-black m-0 p-0">{addon.name}</p>
                <span className="invoice-item-tag block text-[6.5px] sm:text-[9px] text-slate-500 uppercase font-bold tracking-tight mt-0.5">Add-on Item</span>
              </div>
            </td>
            <td className="px-1.5 py-1 sm:px-3 sm:py-2 text-right font-medium text-slate-800 text-[8px] sm:text-[12px] whitespace-nowrap print:text-black align-top">{formatCurrency(addon.price)}</td>
          </tr>
        ))}
        {Number(project.transportCost) > 0 && (
          <tr className="align-top bg-white">
            <td className="px-1.5 py-1 sm:px-3 sm:py-2 text-center text-slate-800 font-medium border-r border-black align-top">{safeAdditionalPackages.length + safeAddOns.length + 2}</td>
            <td className="px-1.5 py-1 sm:px-3 sm:py-2 border-r border-black align-top">
              <div className="invoice-desc-box m-0 p-0 block">
                <p className="invoice-item-title font-medium text-slate-800 text-[8px] sm:text-[12px] print:text-black m-0 p-0">Biaya Transport</p>
                <span className="invoice-item-tag block text-[6.5px] sm:text-[9px] text-slate-500 uppercase font-bold tracking-tight mt-0.5">Logistik & Operasional</span>
              </div>
            </td>
            <td className="px-1.5 py-1 sm:px-3 sm:py-2 text-right font-medium text-slate-800 text-[8px] sm:text-[12px] whitespace-nowrap print:text-black align-top">{formatCurrency(Number(project.transportCost))}</td>
          </tr>
        )}
        {safeCustomCosts.map((cost, idx) => {
          const transportOffset = (project.transportCost && Number(project.transportCost) > 0) ? 1 : 0;
          const rowNo = 2 + safeAdditionalPackages.length + safeAddOns.length + transportOffset + idx;
          return (
            <tr key={cost.id || idx} className="align-top bg-white">
              <td className="px-1.5 py-1 sm:px-3 sm:py-2 text-center text-slate-800 font-medium border-r border-black align-top">{rowNo}</td>
              <td className="px-1.5 py-1 sm:px-3 sm:py-2 border-r border-black align-top">
                <div className="invoice-desc-box m-0 p-0 block">
                  <p className="invoice-item-title font-medium text-slate-800 text-[8px] sm:text-[12px] print:text-black m-0 p-0">{cost.description}</p>
                </div>
              </td>
              <td className="px-1.5 py-1 sm:px-3 sm:py-2 text-right font-medium text-slate-800 text-[8px] sm:text-[12px] whitespace-nowrap print:text-black align-top">{formatCurrency(cost.amount)}</td>
            </tr>
          );
        })}
      </tbody>
    </table>
  </div>
);
