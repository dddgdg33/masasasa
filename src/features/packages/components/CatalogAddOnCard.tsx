import React, { useState } from 'react';
import { ChevronDown, ChevronUp, Copy, GripVertical, PackagePlus, Pencil, Trash2 } from 'lucide-react';
import { AddOn } from '../../../types';
import { formatCurrency } from '../../../utils/currency';

interface CatalogAddOnCardProps {
    addOn: AddOn;
    onEdit: (addOn: AddOn) => void;
    onDuplicate: (addOn: AddOn) => void;
    onDelete: (id: string) => void;
    onMoveUp?: () => void;
    onMoveDown?: () => void;
    canMoveUp?: boolean;
    canMoveDown?: boolean;
    orderIndex?: number;
    draggable?: boolean;
    onDragStart?: (event: React.DragEvent<HTMLElement>) => void;
    onDragOver?: (event: React.DragEvent<HTMLElement>) => void;
    onDragLeave?: () => void;
    onDrop?: (event: React.DragEvent<HTMLElement>) => void;
    onDragEnd?: () => void;
}

export const CatalogAddOnCard: React.FC<CatalogAddOnCardProps> = ({
    addOn,
    onEdit,
    onDuplicate,
    onDelete,
    onMoveUp,
    onMoveDown,
    canMoveUp,
    canMoveDown,
    orderIndex,
    draggable,
    onDragStart,
    onDragOver,
    onDragLeave,
    onDrop,
    onDragEnd,
}) => {
    const [isDropTarget, setIsDropTarget] = useState(false);

    return (
        <article
            draggable={draggable}
            onDragStart={onDragStart}
            onDragOver={(event) => { setIsDropTarget(true); onDragOver?.(event); }}
            onDragLeave={() => { setIsDropTarget(false); onDragLeave?.(); }}
            onDrop={(event) => { setIsDropTarget(false); onDrop?.(event); }}
            onDragEnd={() => { setIsDropTarget(false); onDragEnd?.(); }}
            className={`h-full min-h-[88px] bg-white rounded-xl sm:rounded-2xl shadow-[0_4px_16px_rgba(0,0,0,0.03)] hover:shadow-[0_8px_24px_rgba(0,0,0,0.07)] p-2 sm:p-2.5 flex flex-col justify-between gap-1.5 transition-all cursor-grab active:cursor-grabbing ${
                isDropTarget ? 'border border-brand-accent ring-2 ring-brand-accent/30' : 'border border-[#EAEFF4] hover:border-brand-accent/30'
            }`}
        >
            <div>
                <div className="flex flex-wrap items-start justify-between gap-x-2 gap-y-1 mb-1.5">
                    <div className="flex items-center gap-1.5">
                        <span className="w-6 h-6 rounded-md solid-cyan text-white flex items-center justify-center flex-shrink-0">
                            <PackagePlus className="w-3 h-3" />
                        </span>
                        {(onMoveUp || onMoveDown) && (
                            <div className="inline-flex items-center gap-0.5 bg-[#F4F6F9] px-1 py-0.5 rounded-lg border border-[#EAEFF4]">
                                {orderIndex !== undefined && (
                                    <>
                                        <span className="text-[9px] font-bold text-[#5A6A85] px-1">#{orderIndex + 1}</span>
                                        <span title="Geser kartu untuk mengubah urutan">
                                            <GripVertical className="h-3.5 w-3.5 text-[#5A6A85]" aria-hidden="true" />
                                        </span>
                                    </>
                                )}
                                <button
                                    type="button"
                                    onClick={(e) => { e.stopPropagation(); onMoveUp?.(); }}
                                    disabled={!canMoveUp}
                                    className="w-5 h-5 rounded-md bg-white hover:bg-cyan-600 text-[#5A6A85] hover:text-white flex items-center justify-center disabled:opacity-25 disabled:cursor-not-allowed transition-colors shadow-2xs"
                                    title="Pindah ke Atas"
                                    aria-label="Pindah ke Atas"
                                >
                                    <ChevronUp className="w-3 h-3" />
                                </button>
                                <button
                                    type="button"
                                    onClick={(e) => { e.stopPropagation(); onMoveDown?.(); }}
                                    disabled={!canMoveDown}
                                    className="w-5 h-5 rounded-md bg-white hover:bg-cyan-600 text-[#5A6A85] hover:text-white flex items-center justify-center disabled:opacity-25 disabled:cursor-not-allowed transition-colors shadow-2xs"
                                    title="Pindah ke Bawah"
                                    aria-label="Pindah ke Bawah"
                                >
                                    <ChevronDown className="w-3 h-3" />
                                </button>
                            </div>
                        )}
                    </div>
                    <span className="text-[9px] font-medium text-[#5A6A85] bg-[#F4F6F9] px-1.5 py-0.5 rounded-md">
                        {addOn.region || 'Semua Wilayah'}
                    </span>
                </div>
                <p className="mb-0.5 text-[9px] font-bold uppercase tracking-wider text-cyan-600">Add-On</p>
                <h3 className="font-extrabold text-[13px] sm:text-sm text-[#2A3547] leading-snug">{addOn.name}</h3>
            </div>
            <div className="pt-1.5 border-t border-[#EAEFF4] flex items-center justify-between gap-2">
                <p className="font-black text-[13px] sm:text-sm text-brand-accent truncate">{formatCurrency(addOn.price)}</p>
                <div className="flex items-center gap-1 flex-shrink-0">
                    <button type="button" onClick={() => onEdit(addOn)} className="w-8 h-8 rounded-lg text-[#5A6A85] hover:text-brand-accent hover:bg-brand-accent/10 flex items-center justify-center" title="Edit Add-On" aria-label="Edit Add-On">
                        <Pencil className="w-3.5 h-3.5" />
                    </button>
                    <button type="button" onClick={() => onDuplicate(addOn)} className="w-8 h-8 rounded-lg text-[#5A6A85] hover:text-brand-accent hover:bg-brand-accent/10 flex items-center justify-center" title="Duplikat Add-On" aria-label="Duplikat Add-On">
                        <Copy className="w-3.5 h-3.5" />
                    </button>
                    <button type="button" onClick={() => onDelete(addOn.id)} className="w-8 h-8 rounded-lg text-[#5A6A85] hover:text-red-600 hover:bg-red-600/10 flex items-center justify-center" title="Hapus Add-On" aria-label="Hapus Add-On">
                        <Trash2 className="w-3.5 h-3.5" />
                    </button>
                </div>
            </div>
        </article>
    );
};
