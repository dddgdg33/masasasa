import React, { useLayoutEffect, useRef } from 'react';

type AutoResizeTextareaProps = React.TextareaHTMLAttributes<HTMLTextAreaElement>;

/**
 * Textarea yang tingginya mengikuti isi, sehingga teks panjang tidak terpotong
 * dan tidak perlu discroll di dalam field.
 */
export const AutoResizeTextarea: React.FC<AutoResizeTextareaProps> = ({ value, className, ...props }) => {
    const ref = useRef<HTMLTextAreaElement>(null);

    useLayoutEffect(() => {
        const el = ref.current;
        if (!el) return;
        el.style.height = 'auto';
        el.style.height = `${el.scrollHeight}px`;
    }, [value]);

    return (
        <textarea
            ref={ref}
            value={value}
            className={className}
            {...props}
        />
    );
};

export default AutoResizeTextarea;
