// components/Textarea/Textarea.tsx
import { forwardRef, useId } from 'react';
import type { TextareaHTMLAttributes } from 'react';
import '../Input/Input.css';

interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label: string;
  error?: string;
}

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ label, error, rows = 4, className = '', ...resto }, ref) => {
    const id = useId();
    return (
      <div className="campo">
        <label htmlFor={id} className="campo__label">{label}</label>
        <textarea
          id={id}
          ref={ref}
          rows={rows}
          aria-invalid={!!error}
          aria-describedby={error ? `${id}-error` : undefined}
          className={`campo__input ${error ? 'campo__input--error' : ''} ${className}`}
          {...resto}
        />
        {error && <span id={`${id}-error`} className="campo__error">{error}</span>}
      </div>
    );
  },
);
