import { User, ViewType } from '../../../types';

export type SettingsCategoryKey =
    | 'incomeCategories'
    | 'expenseCategories'
    | 'projectTypes'
    | 'eventTypes'
    | 'packageCategories'
    | 'leadSources';

export type BackgroundImageKey =
    | 'clientDetail'
    | 'eventDetail'
    | 'bookingForm'
    | 'portalPengantin'
    | 'leadForm';

export type TemplateSettingKey =
    | 'termsAndConditions'
    | 'packageShareTemplate'
    | 'bookingFormTemplate'
    | 'invoiceShareTemplate'
    | 'receiptShareTemplate'
    | 'expenseShareTemplate'
    | 'portalShareTemplate';

export interface UserFormState {
    fullName: string;
    email: string;
    password: string;
    confirmPassword: string;
    role: User['role'];
    permissions: ViewType[];
}

export interface CategorySectionConfig {
    key: SettingsCategoryKey;
    title: string;
    categories: string[];
    inputValue: string;
    onInputChange: (value: string) => void;
    onAddOrUpdate: () => void;
    onEdit: (value: string) => void;
    onDelete: (value: string) => void;
    onMove: (value: string, direction: 'up' | 'down') => void;
    editingValue: string | null;
    onCancelEdit: () => void;
    hasChanges: boolean;
    isSaving: boolean;
    onSaveChanges: () => void;
    placeholder: string;
    suggestedDefaults: string[];
    onAddSuggested: () => void;
}

export function getSettingsErrorMessage(error: unknown, fallback: string): string {
    if (error instanceof Error && error.message) return error.message;
    if (typeof error === 'object' && error !== null && 'message' in error) {
        const msg = (error as { message?: unknown }).message;
        if (typeof msg === 'string' && msg) return msg;
    }
    return fallback;
}
