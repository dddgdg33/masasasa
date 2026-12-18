import React from 'react';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'danger';
  children: React.ReactNode;
  fullWidth?: boolean;
}

/**
 * Button — single reusable action primitive.
 * - Press feedback via active:scale-97 (transform only, interruptible)
 * - Hover is color/shadow only and gated to hover-capable pointers by Tailwind
 * - 44x44px minimum touch target
 * - Motion tokens: --dur-fast / --ease-out (prefers-reduced-motion handled globally)
 */
export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ variant = 'primary', children, className, fullWidth, ...props }, ref) => {
    const baseClasses = `
      inline-flex items-center justify-center gap-2
      px-4 py-2.5 text-sm font-semibold whitespace-nowrap
      rounded-xl min-h-[44px] min-w-[44px]
      select-none touch-manipulation
      transition-[transform,background-color,border-color,color,box-shadow]
      duration-[var(--dur-fast)] ease-[var(--ease-out)]
      active:scale-97
      focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-accent/30 focus-visible:ring-offset-1
      disabled:opacity-50 disabled:cursor-not-allowed
    `;

    const variantClasses = {
      primary: 'bg-brand-accent text-white shadow-xs hover:bg-brand-accent-hover',
      secondary: 'bg-brand-bg text-brand-text-primary border border-brand-border hover:bg-brand-surface hover:border-brand-accent/40',
      danger: 'bg-brand-danger text-white shadow-xs hover:bg-brand-danger/90',
    };

    const buttonClasses = `
      ${baseClasses}
      ${variantClasses[variant]}
      ${fullWidth ? 'w-full' : ''}
      ${className || ''}
    `.replace(/\s+/g, ' ').trim();

    return (
      <button ref={ref} className={buttonClasses} {...props}>
        {children}
      </button>
    );
  }
);

Button.displayName = 'Button';

export default Button;
