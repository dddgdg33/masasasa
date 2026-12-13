import React, { forwardRef } from 'react';

interface FormFieldProps extends React.InputHTMLAttributes<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement> {
  label?: string;
  error?: string;
  hint?: string;
  icon?: React.ReactNode;
  as?: 'input' | 'textarea' | 'select';
  children?: React.ReactNode;
}

/**
 * FormField - Apple Design compliant input component
 * - 48px minimum touch target
 * - 16px minimum font size (prevents iOS zoom)
 * - Instant feedback on focus
 * - Proper easing and timing
 * - Accessible labels and errors
 */
export const FormField = forwardRef<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement, FormFieldProps>(
  ({ label, error, hint, icon, as = 'input', className, children, ...props }, ref) => {
    const baseClasses = `
      w-full
      px-4 py-3
      rounded-xl
      border-2
      bg-white
      transition-all
      focus:outline-none
      focus-visible:ring-4
      disabled:opacity-50 disabled:cursor-not-allowed
      touch-manipulation
    `.replace(/\s+/g, ' ').trim();

    const normalBorder = error ? 'border-red-500' : 'border-brand-border';
    const focusBorder = error ? 'focus:border-red-600' : 'focus:border-brand-accent';
    const focusRing = error
      ? 'focus-visible:ring-red-500/20'
      : 'focus-visible:ring-brand-accent/20';

    const inputClasses = `
      ${baseClasses}
      ${normalBorder}
      ${focusBorder}
      ${focusRing}
      ${icon ? 'pl-12' : ''}
      ${className || ''}
    `.replace(/\s+/g, ' ').trim();

    const inputStyle: React.CSSProperties = {
      minHeight: '48px',
      fontSize: 'max(16px, 1rem)', // Prevent iOS zoom
      transitionDuration: 'var(--dur-fast, 180ms)',
      transitionTimingFunction: 'var(--ease-out, cubic-bezier(0.23, 1, 0.32, 1))',
      touchAction: 'manipulation',
      WebkitAppearance: 'none',
      MozAppearance: 'none',
      appearance: 'none',
    };

    const renderInput = () => {
      if (as === 'textarea') {
        return (
          <textarea
            ref={ref as React.Ref<HTMLTextAreaElement>}
            className={inputClasses}
            style={{ ...inputStyle, minHeight: '120px', resize: 'vertical' }}
            {...(props as React.TextareaHTMLAttributes<HTMLTextAreaElement>)}
          />
        );
      }

      if (as === 'select') {
        return (
          <select
            ref={ref as React.Ref<HTMLSelectElement>}
            className={`${inputClasses} appearance-none cursor-pointer`}
            style={inputStyle}
            {...(props as React.SelectHTMLAttributes<HTMLSelectElement>)}
          >
            {children}
          </select>
        );
      }

      return (
        <input
          ref={ref as React.Ref<HTMLInputElement>}
          className={inputClasses}
          style={inputStyle}
          {...(props as React.InputHTMLAttributes<HTMLInputElement>)}
        />
      );
    };

    return (
      <div className="form-field-wrapper">
        {label && (
          <label
            htmlFor={props.id}
            className="block text-sm font-semibold text-brand-text-primary mb-2"
          >
            {label}
            {props.required && <span className="text-red-500 ml-1" aria-label="wajib diisi">*</span>}
          </label>
        )}

        <div className="relative">
          {icon && (
            <div
              className="absolute left-4 top-1/2 -translate-y-1/2 text-brand-text-secondary pointer-events-none"
              style={{ width: '20px', height: '20px' }}
            >
              {icon}
            </div>
          )}

          {renderInput()}

          {as === 'select' && (
            <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none">
              <svg
                width="20"
                height="20"
                viewBox="0 0 20 20"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  d="M6 8L10 12L14 8"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </div>
          )}
        </div>

        {hint && !error && (
          <p className="mt-2 text-xs text-brand-text-secondary">{hint}</p>
        )}

        {error && (
          <p className="mt-2 text-xs text-red-600 font-medium" role="alert">
            {error}
          </p>
        )}

        <style jsx>{`
          .form-field-wrapper {
            margin-bottom: 1rem;
          }

          /* Mobile optimization */
          @media (max-width: 768px) {
            .form-field-wrapper {
              margin-bottom: 0.75rem;
            }
          }
        `}</style>
      </div>
    );
  }
);

FormField.displayName = 'FormField';

export default FormField;
