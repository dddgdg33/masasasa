import React, { useEffect, useState } from 'react';
import { PackagePlus, X } from 'lucide-react';
import { AddOn } from '../../../types';
import RupiahInput from '../../../shared/form/RupiahInput';
import { appAlert } from '../../../shared/ui/ConfirmDialog';

interface AddOnEditorModalProps {
    isOpen: boolean;
    addOn: AddOn | null;
    regionFilter: string;
    unionRegions: { value: string; label: string }[];
    onClose: () => void;
    onSave: (data: { id?: string; name: string; price: number; region?: string }) => Promise<void>;
}

export const AddOnEditorModal: React.FC<AddOnEditorModalProps> = ({
    isOpen,
    addOn,
    regionFilter,
    unionRegions,
    onClose,
    onSave,
}) => {
    const [formData, setFormData] = useState({ name: '', price: '', region: '' });
    const [isSaving, setIsSaving] = useState(false);

    useEffect(() => {
        if (!isOpen) return;
        setFormData(addOn
            ? { name: addOn.name, price: addOn.price.toString(), region: addOn.region || '' }
            : { name: '', price: '', region: regionFilter || '' });
    }, [isOpen, addOn, regionFilter]);

    if (!isOpen) return null;

    const handleSubmit = async (event: React.FormEvent) => {
        event.preventDefault();
        if (!formData.name.trim() || !formData.price) {
            appAlert('Nama Add-On dan Harga wajib diisi.');
            return;
        }

        setIsSaving(true);
        try {
            await onSave({
                id: addOn?.id,
                name: formData.name.trim(),
                price: Number(formData.price),
                region: formData.region.trim() ? formData.region.trim().toLowerCase() : undefined,
            });
            onClose();
        } catch (error) {
            console.error('Error saving add-on:', error);
            appAlert('Gagal menyimpan Add-On. Silakan coba lagi.');
        } finally {
            setIsSaving(false);
        }
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/50 backdrop-blur-sm animate-fade-in overflow-y-auto">
            <div className="bg-white rounded-2xl border border-[#EAEFF4] shadow-2xl max-w-md w-full p-5 sm:p-6 space-y-4 sm:space-y-5 animate-scale-up my-auto max-h-[90vh] flex flex-col">
                <div className="flex items-center justify-between pb-3 border-b border-[#EAEFF4]">
                    <div className="flex items-center gap-2">
                        <div className="w-8 h-8 rounded-xl bg-brand-accent flex items-center justify-center text-white">
                            <PackagePlus className="w-4 h-4" />
                        </div>
                        <h3 className="font-bold text-sm sm:text-base text-[#2A3547]">
                            {addOn ? 'Edit Layanan Add-On' : 'Tambah Add-On Baru'}
                        </h3>
                    </div>
                    <button type="button" onClick={onClose} className="p-1.5 rounded-lg text-[#5A6A85] hover:text-[#2A3547] hover:bg-[#F4F6F9]">
                        <X className="w-5 h-5" />
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="space-y-3.5 sm:space-y-4 overflow-y-auto flex-1 pr-1">
                    <div>
                        <label className="block text-xs font-bold text-[#2A3547] mb-1.5 uppercase tracking-wider">Nama Layanan Add-On</label>
                        <input
                            type="text"
                            required
                            value={formData.name}
                            onChange={event => setFormData(prev => ({ ...prev, name: event.target.value }))}
                            placeholder="Contoh: Drone Pilot, Extra Jam, Live Streaming..."
                            className="w-full px-3.5 py-2.5 rounded-xl border border-[#EAEFF4] bg-[#F4F6F9] focus:bg-white focus:border-brand-accent text-sm text-[#2A3547] outline-none transition-all placeholder:text-[#5A6A85]/50"
                        />
                    </div>
                    <div>
                        <label className="block text-xs font-bold text-[#2A3547] mb-1.5 uppercase tracking-wider">Harga (IDR)</label>
                        <RupiahInput
                            value={formData.price}
                            onChange={raw => setFormData(prev => ({ ...prev, price: raw }))}
                            placeholder="Contoh: 1.500.000"
                            className="w-full px-3.5 py-2.5 rounded-xl border border-[#EAEFF4] bg-[#F4F6F9] focus:bg-white focus:border-brand-accent text-sm text-[#2A3547] outline-none transition-all placeholder:text-[#5A6A85]/50 font-semibold"
                        />
                    </div>
                    <div>
                        <label className="block text-xs font-bold text-[#2A3547] mb-1.5 uppercase tracking-wider">Wilayah (Opsional)</label>
                        <input
                            type="text"
                            list="catalog-addon-regions"
                            value={formData.region}
                            onChange={event => setFormData(prev => ({ ...prev, region: event.target.value }))}
                            placeholder="Kosongkan jika berlaku untuk semua wilayah"
                            className="w-full px-3.5 py-2.5 rounded-xl border border-[#EAEFF4] bg-[#F4F6F9] focus:bg-white focus:border-brand-accent text-sm text-[#2A3547] outline-none transition-all placeholder:text-[#5A6A85]/50"
                        />
                        <datalist id="catalog-addon-regions">
                            {unionRegions.map(region => <option key={region.value} value={region.value}>{region.label}</option>)}
                        </datalist>
                        <div className="mt-2 flex flex-wrap gap-1.5">
                            {unionRegions.map(region => (
                                <button
                                    key={region.value}
                                    type="button"
                                    onClick={() => setFormData(prev => ({ ...prev, region: region.value }))}
                                    className={`px-2 py-0.5 rounded-lg text-[11px] font-medium border transition-colors ${formData.region.toLowerCase() === region.value.toLowerCase() ? 'bg-brand-accent text-white border-brand-accent' : 'bg-white border-[#EAEFF4] text-[#5A6A85] hover:border-brand-accent/50'}`}
                                >
                                    {region.label}
                                </button>
                            ))}
                            {formData.region && (
                                <button type="button" onClick={() => setFormData(prev => ({ ...prev, region: '' }))} className="px-2 py-0.5 rounded-lg text-[11px] font-medium border bg-red-600/10 border-red-600/20 text-red-600">
                                    Hapus Wilayah
                                </button>
                            )}
                        </div>
                    </div>
                    <div className="flex gap-2.5 pt-3">
                        <button type="button" onClick={onClose} className="flex-1 py-2.5 px-4 rounded-xl border border-[#EAEFF4] bg-white hover:bg-[#F4F6F9] text-[#5A6A85] font-semibold text-xs transition-colors">Batal</button>
                        <button type="submit" disabled={isSaving} className="flex-1 py-2.5 px-4 rounded-xl bg-brand-accent hover:bg-brand-accent-hover text-white font-semibold text-xs transition-all shadow-brand-accent/25 disabled:opacity-50">
                            {isSaving ? 'Menyimpan...' : addOn ? 'Simpan Perubahan' : 'Tambahkan'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};
