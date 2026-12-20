import React from 'react';
import CategoryManager from './CategoryManager';
import { CategorySectionConfig } from '../hooks/useSettingsManager';

interface CategoriesSettingsTabProps {
    configs: CategorySectionConfig[];
}

const CategoriesSettingsTab: React.FC<CategoriesSettingsTabProps> = ({ configs }) => (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 sm:gap-4 md:gap-6 lg:gap-8">
        {configs.map(config => (
            <CategoryManager
                key={config.key}
                title={config.title}
                categories={config.categories}
                inputValue={config.inputValue}
                onInputChange={config.onInputChange}
                onAddOrUpdate={config.onAddOrUpdate}
                onEdit={config.onEdit}
                onDelete={config.onDelete}
                onMove={config.onMove}
                editingValue={config.editingValue}
                onCancelEdit={config.onCancelEdit}
                hasChanges={config.hasChanges}
                isSaving={config.isSaving}
                onSaveChanges={config.onSaveChanges}
                placeholder={config.placeholder}
                suggestedDefaults={config.suggestedDefaults}
                onAddSuggested={config.onAddSuggested}
            />
        ))}
    </div>
);

export default CategoriesSettingsTab;
