import React, { useCallback, useEffect, useState } from 'react';
import { Monitor } from 'lucide-react';
import { ChatTemplate, Profile } from '../../../types';
import {
    CHAT_TEMPLATES,
    DEFAULT_BILLING_TEMPLATES,
    MessageSquareIcon,
} from '../../../constants';
import { upsertProfile } from '../../../services/profile';
import { validateTemplate } from '../../../services/chatTemplatesOffline';
import {
    BILLING_VARIABLE_CHIPS,
    insertTextAtCursor,
    SHARE_TEMPLATE_CONFIGS,
    VARIABLE_CHIPS,
} from './chat-templates/chatTemplateConstants';
import {
    ShareTemplateItem,
    TemplateCrudSection,
} from './chat-templates/ChatTemplateSections';
import { appAlert, confirmDialog } from '../../../shared/ui/ConfirmDialog';

interface ChatTemplateSettingsProps {
    profile: Profile;
    setProfile: React.Dispatch<React.SetStateAction<Profile>>;
    showSuccess: (msg: string) => void;
}

const ChatTemplateSettings: React.FC<ChatTemplateSettingsProps> = ({ profile, setProfile, showSuccess }) => {
    const [innerTab, setInnerTab] = useState<'chat' | 'billing' | 'share'>('chat');

    // Chat Templates state
    const [templates, setTemplates] = useState<ChatTemplate[]>([]);
    const [editingId, setEditingId] = useState<string | null>(null);
    const [isAddingNew, setIsAddingNew] = useState(false);
    const [formData, setFormData] = useState({ title: '', template: '' });
    const [formError, setFormError] = useState('');
    const [previewId, setPreviewId] = useState<string | null>(null);
    const [isSaving, setIsSaving] = useState(false);

    // Billing Templates state
    const [billingTemplates, setBillingTemplates] = useState<ChatTemplate[]>([]);
    const [billingEditingId, setBillingEditingId] = useState<string | null>(null);
    const [isBillingAddingNew, setIsBillingAddingNew] = useState(false);
    const [billingFormData, setBillingFormData] = useState({ title: '', template: '' });
    const [billingFormError, setBillingFormError] = useState('');
    const [billingPreviewId, setBillingPreviewId] = useState<string | null>(null);
    const [isBillingSaving, setIsBillingSaving] = useState(false);

    useEffect(() => {
        setTemplates(profile.chatTemplates && profile.chatTemplates.length > 0 ? profile.chatTemplates : CHAT_TEMPLATES);
    }, [profile.chatTemplates]);

    useEffect(() => {
        setBillingTemplates(profile.billingTemplates && profile.billingTemplates.length > 0 ? profile.billingTemplates : DEFAULT_BILLING_TEMPLATES);
    }, [profile.billingTemplates]);

    const persistTemplates = useCallback(async (updated: ChatTemplate[]) => {
        setIsSaving(true);
        try {
            const updatedProfile = await upsertProfile({ id: profile.id, chatTemplates: updated } as any);
            setProfile(updatedProfile);
            setTemplates(updated);
            showSuccess('Template berhasil disimpan!');
        } catch (err: any) {
            appAlert('Gagal menyimpan: ' + (err?.message || 'Coba lagi.'));
        } finally {
            setIsSaving(false);
        }
    }, [profile, setProfile, showSuccess]);

    const persistBillingTemplates = useCallback(async (updated: ChatTemplate[]) => {
        setIsBillingSaving(true);
        try {
            const updatedProfile = await upsertProfile({ id: profile.id, billingTemplates: updated } as any);
            setProfile(updatedProfile);
            setBillingTemplates(updated);
            showSuccess('Template pembayaran berhasil disimpan!');
        } catch (err: any) {
            appAlert('Gagal menyimpan: ' + (err?.message || 'Coba lagi.'));
        } finally {
            setIsBillingSaving(false);
        }
    }, [profile, setProfile, showSuccess]);

    const handleSaveShareTemplates = useCallback(async () => {
        setIsSaving(true);
        try {
            const updates: any = { id: profile.id };
            SHARE_TEMPLATE_CONFIGS.forEach(config => {
                updates[config.key] = profile[config.key];
            });
            const updated = await upsertProfile(updates);
            setProfile(updated);
            showSuccess('Semua template share berhasil disimpan!');
        } catch (err: any) {
            appAlert('Gagal menyimpan: ' + (err?.message || 'Coba lagi.'));
        } finally {
            setIsSaving(false);
        }
    }, [profile, setProfile, showSuccess]);

    const handleAddNew = () => {
        setEditingId(null);
        setFormData({ title: '', template: '' });
        setFormError('');
        setIsAddingNew(true);
    };

    const handleEdit = (t: ChatTemplate) => {
        setIsAddingNew(false);
        setFormData({ title: t.title, template: t.template });
        setFormError('');
        setEditingId(t.id);
    };

    const handleCancel = () => {
        setEditingId(null);
        setIsAddingNew(false);
        setFormData({ title: '', template: '' });
        setFormError('');
    };

    const handleSave = async () => {
        const validation = validateTemplate({ id: editingId || 'temp', title: formData.title, template: formData.template });
        if (!validation.valid) {
            setFormError(validation.errors.join(' • '));
            return;
        }
        const titleExists = templates.some(t => t.title.toLowerCase() === formData.title.toLowerCase() && t.id !== editingId);
        if (titleExists) {
            setFormError('Template dengan judul ini sudah ada. Gunakan judul lain.');
            return;
        }
        const updated = editingId
            ? templates.map(t => (t.id === editingId ? { ...t, ...formData } : t))
            : [...templates, { id: `custom_${Date.now()}`, ...formData }];
        await persistTemplates(updated);
        handleCancel();
    };

    const handleDelete = async (id: string) => {
        if (!(await confirmDialog('Hapus template ini?'))) return;
        await persistTemplates(templates.filter(t => t.id !== id));
    };

    const handleReset = async () => {
        if (!(await confirmDialog('Reset ke template default? Semua template custom akan dihapus.'))) return;
        await persistTemplates(CHAT_TEMPLATES);
    };

    const handleBillingAddNew = () => {
        setBillingEditingId(null);
        setBillingFormData({ title: '', template: '' });
        setBillingFormError('');
        setIsBillingAddingNew(true);
    };

    const handleBillingEdit = (t: ChatTemplate) => {
        setIsBillingAddingNew(false);
        setBillingFormData({ title: t.title, template: t.template });
        setBillingFormError('');
        setBillingEditingId(t.id);
    };

    const handleBillingCancel = () => {
        setBillingEditingId(null);
        setIsBillingAddingNew(false);
        setBillingFormData({ title: '', template: '' });
        setBillingFormError('');
    };

    const handleBillingSave = async () => {
        const validation = validateTemplate({ id: billingEditingId || 'temp', title: billingFormData.title, template: billingFormData.template });
        if (!validation.valid) {
            setBillingFormError(validation.errors.join(' • '));
            return;
        }
        const titleExists = billingTemplates.some(t => t.title.toLowerCase() === billingFormData.title.toLowerCase() && t.id !== billingEditingId);
        if (titleExists) {
            setBillingFormError('Template dengan judul ini sudah ada. Gunakan judul lain.');
            return;
        }
        const updated = billingEditingId
            ? billingTemplates.map(t => (t.id === billingEditingId ? { ...t, ...billingFormData } : t))
            : [...billingTemplates, { id: `billing_custom_${Date.now()}`, ...billingFormData }];
        await persistBillingTemplates(updated);
        handleBillingCancel();
    };

    const handleBillingDelete = async (id: string) => {
        if (!(await confirmDialog('Hapus template ini?'))) return;
        await persistBillingTemplates(billingTemplates.filter(t => t.id !== id));
    };

    const handleBillingReset = async () => {
        if (!(await confirmDialog('Reset ke template default?'))) return;
        await persistBillingTemplates(DEFAULT_BILLING_TEMPLATES);
    };

    const tabClass = (tab: 'chat' | 'billing' | 'share') =>
        `px-3 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap flex items-center gap-1.5 ${
            innerTab === tab
                ? 'bg-brand-accent text-white shadow-lg shadow-brand-accent/20'
                : 'text-brand-text-secondary hover:bg-brand-bg hover:text-brand-text-primary'
        }`;

    return (
        <div className="space-y-6">
            <div className="flex gap-1.5 border-b border-brand-border pb-3 overflow-x-auto">
                <button onClick={() => setInnerTab('chat')} className={tabClass('chat')}>Komunikasi</button>
                <button onClick={() => setInnerTab('billing')} className={tabClass('billing')}>Billing</button>
                <button onClick={() => setInnerTab('share')} className={tabClass('share')}>Share</button>
            </div>

            {innerTab === 'chat' && (
                <TemplateCrudSection
                    title="Chat Templates WhatsApp"
                    subtitle="Template ini langsung tersedia saat Anda membuka chat dengan pengantin di halaman Acara Pernikahan."
                    icon={<MessageSquareIcon className="w-5 h-5" />}
                    accentClass="bg-brand-accent/20 text-brand-accent"
                    chipClass="bg-brand-accent/10 text-brand-accent border-brand-accent/20"
                    templates={templates}
                    variableChips={VARIABLE_CHIPS}
                    editingId={editingId}
                    isAddingNew={isAddingNew}
                    formData={formData}
                    formError={formError}
                    isSaving={isSaving}
                    previewId={previewId}
                    onAddNew={handleAddNew}
                    onEdit={handleEdit}
                    onDelete={handleDelete}
                    onSave={handleSave}
                    onCancel={handleCancel}
                    onReset={handleReset}
                    onPreviewToggle={(id) => setPreviewId(previewId === id ? null : id)}
                    onFormChange={(field, val) => setFormData(p => ({ ...p, [field]: val }))}
                    onInsertVar={(v) => insertTextAtCursor('ct-message', formData.template, v, (nextValue) => setFormData(prev => ({ ...prev, template: nextValue })))}
                    textareaId="ct-message"
                />
            )}

            {innerTab === 'billing' && (
                <TemplateCrudSection
                    title="Template Pembayaran & Invoice WA"
                    subtitle="Digunakan di tombol 'Kirim Pengingat Pembayaran via WA' pada halaman Manajemen Pengantin."
                    icon={<Monitor className="w-5 h-5" />}
                    accentClass="bg-orange-400/20 text-orange-800"
                    chipClass="bg-orange-400/10 text-orange-800 border-orange-600/20"
                    templates={billingTemplates}
                    variableChips={BILLING_VARIABLE_CHIPS}
                    editingId={billingEditingId}
                    isAddingNew={isBillingAddingNew}
                    formData={billingFormData}
                    formError={billingFormError}
                    isSaving={isBillingSaving}
                    previewId={billingPreviewId}
                    onAddNew={handleBillingAddNew}
                    onEdit={handleBillingEdit}
                    onDelete={handleBillingDelete}
                    onSave={handleBillingSave}
                    onCancel={handleBillingCancel}
                    onReset={handleBillingReset}
                    onPreviewToggle={(id) => setBillingPreviewId(billingPreviewId === id ? null : id)}
                    onFormChange={(field, val) => setBillingFormData(p => ({ ...p, [field]: val }))}
                    onInsertVar={(v) => insertTextAtCursor('bt-message', billingFormData.template, v, (nextValue) => setBillingFormData(prev => ({ ...prev, template: nextValue })))}
                    textareaId="bt-message"
                />
            )}

            {innerTab === 'share' && (
                <div className="space-y-6">
                    <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-brand-bg/50 p-4 rounded-2xl border border-brand-border">
                        <div>
                            <h3 className="text-base font-bold text-brand-text-light">Template Share Link & Dokumen</h3>
                            <p className="text-xs text-brand-text-secondary mt-1 max-w-md">
                                Pesan khusus untuk membagikan link portal, katalog, dan dokumen PDF melalui WhatsApp.
                            </p>
                        </div>
                        <button
                            onClick={handleSaveShareTemplates}
                            disabled={isSaving}
                            className="button-primary py-3 px-6 rounded-xl font-bold shadow-lg shadow-brand-accent/20 w-full sm:w-auto"
                        >
                            {isSaving ? 'Menyimpan...' : 'Simpan Semua Perubahan'}
                        </button>
                    </div>

                    <div className="grid grid-cols-1 gap-6">
                        {SHARE_TEMPLATE_CONFIGS.map((config) => (
                            <ShareTemplateItem
                                key={config.key}
                                config={config}
                                stringValue={typeof profile[config.key] === 'string' ? profile[config.key] as string : ''}
                                onProfileUpdate={(key, val) => setProfile(p => ({ ...p, [key]: val }))}
                                onReset={() => setProfile(p => ({ ...p, [config.key]: config.defaultValue }))}
                            />
                        ))}
                    </div>

                    <div className="flex justify-end pt-8 border-t border-brand-border">
                        <button
                            onClick={handleSaveShareTemplates}
                            disabled={isSaving}
                            className="button-primary py-4 px-10 rounded-2xl font-bold text-lg shadow-xl shadow-brand-accent/30 hover:scale-[1.02] active:scale-95 transition-all"
                        >
                            {isSaving ? 'Menyimpan...' : 'Simpan Semua Template Share'}
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
};

export default ChatTemplateSettings;
