import React from 'react';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'danger';
  children: React.ReactNode;
  fullWidth?: boolean;
}

/**
 * Button - Standard button component with Apple Design principles
 * - Instant active feedback (scale 0.97)
 * - 44x44px minimum touch target
 * - Hover states gated by @media (hover: hover) and (pointer: fine)
 * - Uses motion tokens: --dur-press (140ms), --ease-out
 */
export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ variant = 'primary', children, className, fullWidth, ...props }, ref) => {
    const baseClasses = `
      inline-flex items-center justify-center gap-2
      px-4 py-2.5
      text-sm font-semibold
      rounded-xl
      shadow-md
      transition-all
      focus:outline-none focus:ring-2 focus:ring-offset-2
      disabled:opacity-50 disabled:cursor-not-allowed
      touch-manipulation
      select-none
      min-h-[44px] min-w-[44px]
    `.replace(/\s+/g, ' ').trim();

    const variantClasses = {
      primary: 'text-white bg-gradient-to-r focus:ring-blue-500',
      secondary: 'bg-slate-100 text-slate-700 border border-slate-300 focus:ring-slate-400',
      danger: 'text-white bg-gradient-to-r from-red-600 to-red-500 focus:ring-red-500',
    };

    const buttonClasses = `
      ${baseClasses}
      ${variantClasses[variant]}
      ${fullWidth ? 'w-full' : ''}
      ${className || ''}
    `.replace(/\s+/g, ' ').trim();

    const buttonStyle: React.CSSProperties = {
      transitionDuration: 'var(--dur-base, 220ms)',
      transitionTimingFunction: 'var(--ease-out, cubic-bezier(0.23, 1, 0.32, 1))',
      userSelect: 'none',
      WebkitUserSelect: 'none',
      WebkitTouchCallout: 'none',
      touchAction: 'manipulation',
      letterSpacing: '0.02em',
      whiteSpace: 'nowrap',
      ...(variant === 'primary' && {
        backgroundImage: 'linear-gradient(135deg, var(--color-accent), var(--color-accent-dark))',
        borderColor: 'var(--color-accent)',
      }),
    };

    return (
      <>
        <button
          ref={ref}
          className={buttonClasses}
          style={buttonStyle}
          {...props}
        >
          {children}
        </button>
        <style>{`
          button:active {
            transform: scale(0.97);
            transition: transform var(--dur-press, 140ms) var(--ease-out, cubic-bezier(0.23, 1, 0.32, 1));
          }

          @media (hover: hover) and (pointer: fine) {
            button:hover:not(:disabled) {
              transform: scale(1.02);
            }

            button:hover:not(:disabled).variant-primary {
              box-shadow: 0 8px 16px rgba(0, 0, 0, 0.15);
            }

            button:hover:not(:disabled).variant-secondary {
              background-color: rgb(226 232 240);
              box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
            }

            button:hover:not(:disabled).variant-danger {
              box-shadow: 0 8px 16px rgba(220, 38, 38, 0.3);
            }
          }
        `}</style>
      </>
    );
  }
);

Button.displayName = 'Button';

export default Button;
