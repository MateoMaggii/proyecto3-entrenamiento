// components/Input/Input.tsx
import { forwardRef, useId } from 'react';
import type { InputHTMLAttributes } from 'react';
import './Input.css';

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
  error?: string;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ label, error, className = '', ...resto }, ref) => {
    const id = useId();
    return (
      <div className="campo">
        <label htmlFor={id} className="campo__label">{label}</label>
        <input
          id={id}
          ref={ref}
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
Input.displayName = 'Input';