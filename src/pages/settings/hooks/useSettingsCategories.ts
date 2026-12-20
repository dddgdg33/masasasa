import React, { useState } from 'react';
import { Lead, Package, Profile, Project, Transaction } from '../../../types';
import {
    DEFAULT_EVENT_TYPES,
    DEFAULT_EXPENSE_CATEGORIES,
    DEFAULT_INCOME_CATEGORIES,
    DEFAULT_LEAD_SOURCES,
    DEFAULT_PACKAGE_CATEGORIES,
    DEFAULT_PROJECT_TYPES,
} from '../../../constants';
import { upsertProfile } from '../../../services/profile';
import { updatePackage } from '../../../services/packages';
import { CategorySectionConfig, SettingsCategoryKey, getSettingsErrorMessage } from './settingsTypes';
import { appAlert, confirmDialog } from '../../../shared/ui/ConfirmDialog';

type SettingsCategoryDrafts = Partial<Record<SettingsCategoryKey, string[]>>;

interface UseSettingsCategoriesParams {
    profile: Profile;
    setProfile: React.Dispatch<React.SetStateAction<Profile>>;
    transactions: Transaction[];
    projects: Project[];
    packages: Package[];
    setPackages: React.Dispatch<React.SetStateAction<Package[]>>;
    leads: Lead[];
}

export function useSettingsCategories({
    profile,
    setProfile,
    transactions,
    projects,
    packages,
    setPackages,
    leads,
}: UseSettingsCategoriesParams): CategorySectionConfig[] {
    const [incomeCategoryInput, setIncomeCategoryInput] = useState('');
    const [editingIncomeCategory, setEditingIncomeCategory] = useState<string | null>(null);
    const [expenseCategoryInput, setExpenseCategoryInput] = useState('');
    const [editingExpenseCategory, setEditingExpenseCategory] = useState<string | null>(null);
    const [projectTypeInput, setProjectTypeInput] = useState('');
    const [editingProjectType, setEditingProjectType] = useState<string | null>(null);
    const [eventTypeInput, setEventTypeInput] = useState('');
    const [editingEventType, setEditingEventType] = useState<string | null>(null);
    const [packageCategoryInput, setPackageCategoryInput] = useState('');
    const [editingPackageCategory, setEditingPackageCategory] = useState<string | null>(null);
    const [leadSourceInput, setLeadSourceInput] = useState('');
    const [editingLeadSource, setEditingLeadSource] = useState<string | null>(null);
    const [categoryDrafts, setCategoryDrafts] = useState<SettingsCategoryDrafts>({});
    const [categorySavingKey, setCategorySavingKey] = useState<SettingsCategoryKey | null>(null);
    const [packageCategoryRenames, setPackageCategoryRenames] = useState<Record<string, string>>({});

    const getPersistedCategoryValues = (key: SettingsCategoryKey) => {
        const profileValues = profile[key] ?? [];
        if (key !== 'packageCategories') return profileValues;
        return Array.from(new Set([...profileValues, ...packages.map(pkg => pkg.category).filter(Boolean)]));
    };

    const getCategoryValues = (key: SettingsCategoryKey) => categoryDrafts[key] ?? getPersistedCategoryValues(key);

    const stageCategoryValues = (key: SettingsCategoryKey, values: string[]) => {
        const persistedValues = getPersistedCategoryValues(key);
        const isUnchanged = values.length === persistedValues.length && values.every((value, index) => value === persistedValues[index]);
        setCategoryDrafts(previous => {
            const next = { ...previous };
            if (isUnchanged) delete next[key];
            else next[key] = values;
            return next;
        });
    };

    const categoryHasChanges = (key: SettingsCategoryKey) => categoryDrafts[key] !== undefined;

    const saveCategoryChanges = async (key: SettingsCategoryKey) => {
        if (!profile.id || !categoryHasChanges(key)) return;
        const values = getCategoryValues(key);
        setCategorySavingKey(key);
        try {
            if (key === 'packageCategories') {
                const affectedPackages = packages.filter(pkg => packageCategoryRenames[pkg.category]);
                const results = await Promise.allSettled(affectedPackages.map(pkg =>
                    updatePackage(pkg.id, { category: packageCategoryRenames[pkg.category] }),
                ));
                const updatedPackages = results.flatMap(result => result.status === 'fulfilled' ? [result.value] : []);
                if (updatedPackages.length > 0) {
                    const updatedById = new Map(updatedPackages.map(pkg => [pkg.id, pkg]));
                    setPackages(current => current.map(pkg => updatedById.get(pkg.id) ?? pkg));
                }
                const failures = results.filter(result => result.status === 'rejected');
                if (failures.length > 0) {
                    throw new Error(`${failures.length} paket gagal diperbarui. Draft kategori tetap disimpan agar dapat dicoba lagi.`);
                }
            }
            const updated = await upsertProfile({ id: profile.id, [key]: values } as Partial<Profile> & { id: string });
            setProfile(current => ({ ...current, [key]: (updated[key] as string[] | undefined) ?? values }));
            setCategoryDrafts(previous => {
                const next = { ...previous };
                delete next[key];
                return next;
            });
            if (key === 'packageCategories') setPackageCategoryRenames({});
        } catch (error: unknown) {
            console.error(`[Settings] Save ${key} failed:`, error);
            appAlert('Gagal menyimpan kategori: ' + getSettingsErrorMessage(error, 'Coba lagi.'));
        } finally {
            setCategorySavingKey(null);
        }
    };

    const stageCategoryInput = (
        key: SettingsCategoryKey,
        input: string,
        editingValue: string | null,
        setInput: React.Dispatch<React.SetStateAction<string>>,
        setEditingValue: React.Dispatch<React.SetStateAction<string | null>>,
        duplicateMessage: string,
    ): boolean => {
        const value = input.trim();
        if (!value) return false;
        const current = getCategoryValues(key);
        if (editingValue !== null) {
            if (value !== editingValue && current.includes(value)) {
                appAlert(duplicateMessage);
                return false;
            }
            stageCategoryValues(key, current.map(item => item === editingValue ? value : item));
            setEditingValue(null);
        } else {
            if (current.includes(value)) {
                appAlert(duplicateMessage);
                return false;
            }
            stageCategoryValues(key, [...current, value]);
        }
        setInput('');
        return true;
    };

    const stageCategoryDelete = async (
        key: SettingsCategoryKey,
        value: string,
        isInUse: boolean,
        inUseMessage: string,
        confirmMessage: string,
    ) => {
        if (isInUse) {
            appAlert(inUseMessage);
            return;
        }
        if (await confirmDialog(confirmMessage)) {
            stageCategoryValues(key, getCategoryValues(key).filter(item => item !== value));
        }
    };

    const stageCategoryMove = (key: SettingsCategoryKey, value: string, direction: 'up' | 'down') => {
        const current = [...getCategoryValues(key)];
        const currentIndex = current.indexOf(value);
        if (currentIndex === -1) return;
        const targetIndex = direction === 'up' ? currentIndex - 1 : currentIndex + 1;
        if (targetIndex < 0 || targetIndex >= current.length) return;
        [current[currentIndex], current[targetIndex]] = [current[targetIndex], current[currentIndex]];
        stageCategoryValues(key, current);
    };

    const stageSuggestedCategories = (key: SettingsCategoryKey, suggested: string[]) => {
        const current = getCategoryValues(key);
        const missing = suggested.filter(value => !current.includes(value));
        if (missing.length > 0) stageCategoryValues(key, [...current, ...missing]);
    };

    const handleAddOrUpdatePackageCategory = () => {
        const previousName = editingPackageCategory;
        const nextName = packageCategoryInput.trim();
        const didStage = stageCategoryInput(
            'packageCategories',
            packageCategoryInput,
            previousName,
            setPackageCategoryInput,
            setEditingPackageCategory,
            'Kategori ini sudah ada.',
        );
        if (!didStage || !previousName || previousName === nextName) return;
        setPackageCategoryRenames(current => {
            const sourceName = Object.entries(current).find(([, stagedName]) => stagedName === previousName)?.[0] ?? previousName;
            const next = { ...current };
            if (sourceName === nextName) delete next[sourceName];
            else next[sourceName] = nextName;
            return next;
        });
    };

    return [
        {
            key: 'incomeCategories',
            title: 'Kategori Pemasukan',
            categories: getCategoryValues('incomeCategories'),
            inputValue: incomeCategoryInput,
            onInputChange: setIncomeCategoryInput,
            onAddOrUpdate: () => {
                stageCategoryInput('incomeCategories', incomeCategoryInput, editingIncomeCategory, setIncomeCategoryInput, setEditingIncomeCategory, 'Kategori ini sudah ada.');
            },
            onEdit: (category: string) => { setEditingIncomeCategory(category); setIncomeCategoryInput(category); },
            onDelete: (category: string) => stageCategoryDelete(
                'incomeCategories',
                category,
                transactions.some(transaction => transaction.category === category && transaction.type === 'Pemasukan'),
                `Kategori "${category}" tidak dapat dihapus karena sedang digunakan dalam transaksi.`,
                `Yakin ingin menghapus kategori "${category}"?`,
            ),
            onMove: (value, direction) => stageCategoryMove('incomeCategories', value, direction),
            editingValue: editingIncomeCategory,
            onCancelEdit: () => { setEditingIncomeCategory(null); setIncomeCategoryInput(''); },
            hasChanges: categoryHasChanges('incomeCategories'),
            isSaving: categorySavingKey === 'incomeCategories',
            onSaveChanges: () => { void saveCategoryChanges('incomeCategories'); },
            placeholder: 'e.g., DP Acara Pernikahan',
            suggestedDefaults: DEFAULT_INCOME_CATEGORIES,
            onAddSuggested: () => stageSuggestedCategories('incomeCategories', DEFAULT_INCOME_CATEGORIES),
        },
        {
            key: 'expenseCategories',
            title: 'Kategori Pengeluaran',
            categories: getCategoryValues('expenseCategories'),
            inputValue: expenseCategoryInput,
            onInputChange: setExpenseCategoryInput,
            onAddOrUpdate: () => {
                stageCategoryInput('expenseCategories', expenseCategoryInput, editingExpenseCategory, setExpenseCategoryInput, setEditingExpenseCategory, 'Kategori ini sudah ada.');
            },
            onEdit: (category: string) => { setEditingExpenseCategory(category); setExpenseCategoryInput(category); },
            onDelete: (category: string) => stageCategoryDelete(
                'expenseCategories',
                category,
                transactions.some(transaction => transaction.category === category && transaction.type === 'Pengeluaran'),
                `Kategori "${category}" tidak dapat dihapus karena sedang digunakan dalam transaksi.`,
                `Yakin ingin menghapus kategori "${category}"?`,
            ),
            onMove: (value, direction) => stageCategoryMove('expenseCategories', value, direction),
            editingValue: editingExpenseCategory,
            onCancelEdit: () => { setEditingExpenseCategory(null); setExpenseCategoryInput(''); },
            hasChanges: categoryHasChanges('expenseCategories'),
            isSaving: categorySavingKey === 'expenseCategories',
            onSaveChanges: () => { void saveCategoryChanges('expenseCategories'); },
            placeholder: 'e.g., Gaji Tim / Vendor',
            suggestedDefaults: DEFAULT_EXPENSE_CATEGORIES,
            onAddSuggested: () => stageSuggestedCategories('expenseCategories', DEFAULT_EXPENSE_CATEGORIES),
        },
        {
            key: 'projectTypes',
            title: 'Jenis Acara Pernikahan',
            categories: getCategoryValues('projectTypes'),
            inputValue: projectTypeInput,
            onInputChange: setProjectTypeInput,
            onAddOrUpdate: () => {
                stageCategoryInput('projectTypes', projectTypeInput, editingProjectType, setProjectTypeInput, setEditingProjectType, 'Jenis Acara Pernikahan ini sudah ada.');
            },
            onEdit: (type: string) => { setEditingProjectType(type); setProjectTypeInput(type); },
            onDelete: (type: string) => stageCategoryDelete(
                'projectTypes',
                type,
                projects.some(project => project.projectType === type),
                `Jenis Acara Pernikahan "${type}" tidak dapat dihapus karena sedang digunakan.`,
                `Yakin ingin menghapus jenis Acara Pernikahan "${type}"?`,
            ),
            onMove: (value, direction) => stageCategoryMove('projectTypes', value, direction),
            editingValue: editingProjectType,
            onCancelEdit: () => { setEditingProjectType(null); setProjectTypeInput(''); },
            hasChanges: categoryHasChanges('projectTypes'),
            isSaving: categorySavingKey === 'projectTypes',
            onSaveChanges: () => { void saveCategoryChanges('projectTypes'); },
            placeholder: 'e.g., Pernikahan',
            suggestedDefaults: DEFAULT_PROJECT_TYPES,
            onAddSuggested: () => stageSuggestedCategories('projectTypes', DEFAULT_PROJECT_TYPES),
        },
        {
            key: 'eventTypes',
            title: 'Jenis Acara Pernikahan Internal',
            categories: getCategoryValues('eventTypes'),
            inputValue: eventTypeInput,
            onInputChange: setEventTypeInput,
            onAddOrUpdate: () => {
                stageCategoryInput('eventTypes', eventTypeInput, editingEventType, setEventTypeInput, setEditingEventType, 'Jenis Acara Pernikahan ini sudah ada.');
            },
            onEdit: (type: string) => { setEditingEventType(type); setEventTypeInput(type); },
            onDelete: (type: string) => stageCategoryDelete(
                'eventTypes',
                type,
                projects.some(project => project.clientName === 'Acara Pernikahan Internal' && project.projectType === type),
                `Jenis Acara Pernikahan "${type}" tidak dapat dihapus karena sedang digunakan di kalender.`,
                `Yakin ingin menghapus jenis Acara Pernikahan "${type}"?`,
            ),
            onMove: (value, direction) => stageCategoryMove('eventTypes', value, direction),
            editingValue: editingEventType,
            onCancelEdit: () => { setEditingEventType(null); setEventTypeInput(''); },
            hasChanges: categoryHasChanges('eventTypes'),
            isSaving: categorySavingKey === 'eventTypes',
            onSaveChanges: () => { void saveCategoryChanges('eventTypes'); },
            placeholder: 'e.g., Meeting Pengantin',
            suggestedDefaults: DEFAULT_EVENT_TYPES,
            onAddSuggested: () => stageSuggestedCategories('eventTypes', DEFAULT_EVENT_TYPES),
        },
        {
            key: 'packageCategories',
            title: 'Kategori Package',
            categories: getCategoryValues('packageCategories'),
            inputValue: packageCategoryInput,
            onInputChange: setPackageCategoryInput,
            onAddOrUpdate: handleAddOrUpdatePackageCategory,
            onEdit: (cat: string) => { setEditingPackageCategory(cat); setPackageCategoryInput(cat); },
            onDelete: (category: string) => stageCategoryDelete(
                'packageCategories',
                category,
                packages.some(pkg => pkg.category === category),
                `Kategori "${category}" tidak dapat dihapus karena sedang digunakan oleh Package.`,
                `Yakin ingin menghapus kategori Package "${category}"?`,
            ),
            onMove: (value, direction) => stageCategoryMove('packageCategories', value, direction),
            editingValue: editingPackageCategory,
            onCancelEdit: () => { setEditingPackageCategory(null); setPackageCategoryInput(''); },
            hasChanges: categoryHasChanges('packageCategories'),
            isSaving: categorySavingKey === 'packageCategories',
            onSaveChanges: () => { void saveCategoryChanges('packageCategories'); },
            placeholder: 'e.g., Pernikahan',
            suggestedDefaults: DEFAULT_PACKAGE_CATEGORIES,
            onAddSuggested: () => stageSuggestedCategories('packageCategories', DEFAULT_PACKAGE_CATEGORIES),
        },
        {
            key: 'leadSources',
            title: 'Sumber Calon Pengantin',
            categories: getCategoryValues('leadSources'),
            inputValue: leadSourceInput,
            onInputChange: setLeadSourceInput,
            onAddOrUpdate: () => {
                stageCategoryInput('leadSources', leadSourceInput, editingLeadSource, setLeadSourceInput, setEditingLeadSource, 'Sumber Calon Pengantin ini sudah ada.');
            },
            onEdit: (source: string) => { setEditingLeadSource(source); setLeadSourceInput(source); },
            onDelete: (source: string) => stageCategoryDelete(
                'leadSources',
                source,
                leads.some(lead => lead.contactChannel === source),
                `Sumber Calon Pengantin "${source}" tidak dapat dihapus karena sedang digunakan oleh Calon Pengantin.`,
                `Yakin ingin menghapus Sumber Calon Pengantin "${source}"?`,
            ),
            onMove: (value, direction) => stageCategoryMove('leadSources', value, direction),
            editingValue: editingLeadSource,
            onCancelEdit: () => { setEditingLeadSource(null); setLeadSourceInput(''); },
            hasChanges: categoryHasChanges('leadSources'),
            isSaving: categorySavingKey === 'leadSources',
            onSaveChanges: () => { void saveCategoryChanges('leadSources'); },
            placeholder: 'e.g., Instagram',
            suggestedDefaults: DEFAULT_LEAD_SOURCES,
            onAddSuggested: () => stageSuggestedCategories('leadSources', DEFAULT_LEAD_SOURCES),
        },
    ];
}
