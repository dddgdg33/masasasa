import React from 'react';
import { Bell, Smartphone } from 'lucide-react';
import { Lead, Package, Profile, Project, Transaction, User } from '../../types';
import {
    FolderKanbanIcon,
    KeyIcon,
    ListIcon,
    MessageSquareIcon,
    UsersIcon,
} from '../../constants';
import ChatTemplateSettings from './components/ChatTemplateSettings';
import MobileDisplayPanel from './components/MobileDisplayPanel';
import ProjectStatusManager from './components/ProjectStatusManager';
import WebPushNotificationPanel from './components/WebPushNotificationPanel';
import ProfileSettingsTab from './components/ProfileSettingsTab';
import CategoriesSettingsTab from './components/CategoriesSettingsTab';
import UserManagementTab from './components/UserManagementTab';
import UserModals from './components/UserModals';
import { useSettingsManager } from './hooks/useSettingsManager';

interface SettingsProps {
    profile: Profile;
    setProfile: React.Dispatch<React.SetStateAction<Profile>>;
    transactions: Transaction[];
    projects: Project[];
    packages: Package[];
    setPackages: React.Dispatch<React.SetStateAction<Package[]>>;
    leads: Lead[];
    users: User[];
    setUsers: React.Dispatch<React.SetStateAction<User[]>>;
    currentUser: User | null;
}

const SETTINGS_TABS = [
    { id: 'profile', label: 'Profil Saya', icon: UsersIcon, adminOnly: false },
    { id: 'chatTemplates', label: 'Template Chat', icon: MessageSquareIcon, adminOnly: false },
    { id: 'webPush', label: 'Notifikasi Web Push', icon: Bell, adminOnly: false },
    { id: 'users', label: 'Pengguna', icon: KeyIcon, adminOnly: true },
    { id: 'categories', label: 'Kustomisasi Kategori', icon: ListIcon, adminOnly: false },
    { id: 'mobileDisplay', label: 'Tampilan Mobile', icon: Smartphone, adminOnly: false },
    { id: 'projectStatus', label: 'Progres Acara Pernikahan Pengantin', icon: FolderKanbanIcon, adminOnly: true },
] as const;

const Settings: React.FC<SettingsProps> = ({
    profile,
    setProfile,
    transactions,
    projects,
    packages,
    setPackages,
    leads,
    users,
    setUsers,
    currentUser,
}) => {
    const manager = useSettingsManager({
        profile,
        setProfile,
        transactions,
        projects,
        packages,
        setPackages,
        leads,
        users,
        setUsers,
        currentUser,
    });

    const renderTabContent = () => {
        switch (manager.activeTab) {
            case 'chatTemplates':
                return (
                    <ChatTemplateSettings
                        profile={profile}
                        setProfile={setProfile}
                        showSuccess={manager.triggerSuccess}
                    />
                );
            case 'profile':
                return (
                    <ProfileSettingsTab
                        profile={profile}
                        localProfile={manager.localProfile}
                        isSaving={manager.isSaving}
                        showSuccess={manager.showSuccess}
                        saveError={manager.saveError}
                        settingsSaving={manager.settingsSaving}
                        uploadingAsset={manager.uploadingAsset}
                        uploadingBackground={manager.uploadingBackground}
                        uploadingHeroGallery={manager.uploadingHeroGallery}
                        uploadingPriceListGallery={manager.uploadingPriceListGallery}
                        failedBackgroundPreviews={manager.failedBackgroundPreviews}
                        onMarkBackgroundPreviewFailed={manager.markBackgroundPreviewFailed}
                        onInputChange={manager.handleInputChange}
                        onUseDefaultBriefing={manager.handleUseDefaultBriefing}
                        onLogoChange={manager.handleLogoChange}
                        onRemoveLogo={manager.handleRemoveLogo}
                        onSignatureChange={manager.handleSignatureChange}
                        onRemoveSignature={manager.handleRemoveSignature}
                        onBackgroundUpload={manager.handleBackgroundUpload}
                        onRemoveBackground={manager.handleRemoveBackground}
                        onHeroGalleryUpload={manager.handleHeroGalleryUpload}
                        onRemoveHeroGalleryImage={manager.handleRemoveHeroGalleryImage}
                        onReorderHeroGalleryImages={manager.handleReorderHeroGalleryImages}
                        onPriceListGalleryUpload={manager.handlePriceListGalleryUpload}
                        onRemovePriceListGalleryImage={manager.handleRemovePriceListGalleryImage}
                        onReorderPriceListGalleryImages={manager.handleReorderPriceListGalleryImages}
                        onTemplateSave={manager.handleTemplateSave}
                        onNotificationChange={manager.handleNotificationChange}
                        onTwoFactorChange={manager.handleTwoFactorChange}
                        onSubmit={manager.handleSubmit}
                    />
                );
            case 'users':
                return (
                    <UserManagementTab
                        currentUser={currentUser}
                        users={users}
                        isLoadingUsers={manager.isLoadingUsers}
                        usersLoadError={manager.usersLoadError}
                        onRetryLoad={manager.retryLoadUsers}
                        onOpenUserModal={manager.handleOpenUserModal}
                        onSelectDetailUser={manager.setDetailUser}
                        onDeleteUser={manager.handleDeleteUser}
                    />
                );
            case 'categories':
                return <CategoriesSettingsTab configs={manager.categoryConfigs} />;
            case 'mobileDisplay':
                return <MobileDisplayPanel />;
            case 'projectStatus':
                if (currentUser?.role !== 'Admin') {
                    return <p className="text-sm md:text-base text-brand-text-secondary">Anda tidak memiliki akses ke halaman ini.</p>;
                }
                return (
                    <ProjectStatusManager
                        config={profile.projectStatusConfig}
                        onConfigChange={(newConfig) => setProfile(prev => ({ ...prev, projectStatusConfig: newConfig }))}
                        projects={projects}
                        profile={profile}
                        onAddDefaultStatuses={manager.handleAddDefaultProjectStatuses}
                    />
                );
            case 'webPush':
                return <WebPushNotificationPanel profile={profile} currentUser={currentUser} />;
            default:
                return null;
        }
    };

    return (
        <div className="settings-page space-y-4 md:space-y-6">
            <nav aria-label="Bagian pengaturan" className="w-full rounded-xl border border-brand-border bg-white p-2 shadow-sm md:rounded-2xl md:p-3">
                <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-7">
                    {SETTINGS_TABS
                        .filter(tab => !(tab.adminOnly && currentUser?.role !== 'Admin'))
                        .map(tab => (
                            <button
                                key={tab.id}
                                type="button"
                                aria-current={manager.activeTab === tab.id ? 'page' : undefined}
                                onClick={() => manager.setActiveTab(tab.id)}
                                className={`flex min-h-12 w-full min-w-0 items-center justify-center gap-2 overflow-hidden rounded-lg px-2 py-2 text-center text-xs font-semibold leading-tight transition-all sm:px-3 sm:text-sm ${manager.activeTab === tab.id
                                    ? 'bg-brand-accent text-white shadow-sm'
                                    : 'text-brand-text-secondary hover:bg-brand-bg hover:text-brand-text-primary'
                                    }`}
                            >
                                <tab.icon className="h-4 w-4 shrink-0" />
                                <span className="min-w-0 whitespace-normal break-words">{tab.label}</span>
                            </button>
                        ))}
                </div>
            </nav>
            <main className="min-h-[60vh] w-full rounded-xl border border-brand-border bg-white p-3 shadow-sm md:rounded-2xl md:p-5 lg:p-6">
                {renderTabContent()}
            </main>

            <UserModals
                detailUser={manager.detailUser}
                onCloseDetail={() => manager.setDetailUser(null)}
                onEditFromDetail={(user) => manager.handleOpenUserModal('edit', user)}
                isUserModalOpen={manager.isUserModalOpen}
                userModalMode={manager.userModalMode}
                userForm={manager.userForm}
                userFormError={manager.userFormError}
                isSaving={manager.isSaving}
                showUserPassword={manager.showUserPassword}
                onToggleUserPassword={() => manager.setShowUserPassword(show => !show)}
                showConfirmPassword={manager.showConfirmPassword}
                onToggleConfirmPassword={() => manager.setShowConfirmPassword(show => !show)}
                onCloseUserModal={manager.handleCloseUserModal}
                onUserFormChange={manager.handleUserFormChange}
                onPermissionsChange={manager.handlePermissionsChange}
                onUserFormSubmit={manager.handleUserFormSubmit}
            />
        </div>
    );
};

export default Settings;
