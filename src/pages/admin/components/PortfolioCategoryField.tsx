import React from 'react';

export const DEFAULT_PORTFOLIO_CATEGORIES = ['Wedding', 'Prewedding', 'Engagement'];
const CUSTOM_CATEGORY_VALUE = '__custom_category__';

interface PortfolioCategoryFieldProps {
  categories: string[];
  value: string;
  customValue: string;
  isCustom: boolean;
  label: string;
  onValueChange: (value: string) => void;
  onCustomValueChange: (value: string) => void;
  onCustomModeChange: (isCustom: boolean) => void;
}

const PortfolioCategoryField: React.FC<PortfolioCategoryFieldProps> = ({
  categories,
  value,
  customValue,
  isCustom,
  label,
  onValueChange,
  onCustomValueChange,
  onCustomModeChange,
}) => (
  <div>
    <label className="block text-sm font-medium text-brand-text-secondary mb-1">{label}</label>
    <select
      required
      value={isCustom ? CUSTOM_CATEGORY_VALUE : value}
      onChange={event => {
        if (event.target.value === CUSTOM_CATEGORY_VALUE) {
          onCustomModeChange(true);
          onCustomValueChange('');
        } else {
          onCustomModeChange(false);
          onValueChange(event.target.value);
        }
      }}
      className="w-full px-4 py-2 rounded-xl bg-brand-input border border-brand-border focus:ring-2 focus:ring-brand-accent outline-none"
    >
      <option value="" disabled>Pilih kategori...</option>
      {categories.map(category => (
        <option key={category} value={category}>
          {category}
        </option>
      ))}
      <option value={CUSTOM_CATEGORY_VALUE}>Kategori baru...</option>
    </select>
    {isCustom && (
      <input
        type="text"
        required
        value={customValue}
        onChange={event => onCustomValueChange(event.target.value)}
        className="mt-2 w-full px-4 py-2 rounded-xl bg-brand-input border border-brand-border focus:ring-2 focus:ring-brand-accent outline-none"
        placeholder="Ketik kategori baru..."
      />
    )}
  </div>
);

export default PortfolioCategoryField;
