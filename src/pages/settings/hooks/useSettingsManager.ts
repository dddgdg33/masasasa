import React, { useCallback, useEffect, useState } from 'react';
import { Lead, Package, Profile, Project, Transaction, User } from '../../../types';
import { useSettingsCategories } from './useSettingsCategories';
import { useSettingsProfileMedia } from './useSettingsProfileMedia';
import { useSettingsUsers } from './useSettingsUsers';

export type {
    BackgroundImageKey,
    CategorySectionConfig,
    
    TemplateSettingKey,
    UserFormState,
} from './settingsTypes';

interface UseSettingsManagerParams {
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

export function useSettingsManager({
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
}: UseSettingsManagerParams) {
    const [activeTab, setActiveTab] = useState('profile');
    const [showSuccess, setShowSuccess] = useState(false);
    const [isSaving, setIsSaving] = useState(false);

    const triggerSuccess = useCallback(() => {
        setShowSuccess(true);
        window.setTimeout(() => setShowSuccess(false), 3000);
    }, []);

    useEffect(() => {
        try {
            const tab = window.localStorage.getItem('weddfin-settings-tab');
            if (tab) {
                setActiveTab(tab);
                window.localStorage.removeItem('weddfin-settings-tab');
            }
        } catch {
            // Ignore storage access failures in restricted environments.
        }
    }, []);

    const categoryConfigs = useSettingsCategories({
        profile,
        setProfile,
        transactions,
        projects,
        packages,
        setPackages,
        leads,
    });

    const profileMedia = useSettingsProfileMedia({
        profile,
        setProfile,
        isSaving,
        setIsSaving,
        triggerSuccess,
    });

    const userManagement = useSettingsUsers({
        activeTab,
        users,
        setUsers,
        currentUser,
        isSaving,
        setIsSaving,
    });

    return {
        activeTab,
        setActiveTab,
        showSuccess,
        triggerSuccess,
        isSaving,
        categoryConfigs,
        ...profileMedia,
        ...userManagement,
    };
}
