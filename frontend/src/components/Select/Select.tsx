// components/Select/Select.tsx
import { forwardRef, useId } from 'react';
import type { SelectHTMLAttributes } from 'react';
import '../Input/Input.css';

export interface OpcionSelect {
  valor: string | number;
  etiqueta: string;
}

interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  label: string;
  opciones: OpcionSelect[];
  placeholder?: string;
  error?: string;
}

export const Select = forwardRef<HTMLSelectElement, SelectProps>(
  ({ label, opciones, placeholder = 'Seleccioná una opción', error, className = '', ...resto }, ref) => {
    const id = useId();
    return (
      <div className="campo">
        <label htmlFor={id} className="campo__label">{label}</label>
        <select
          id={id}
          ref={ref}
          aria-invalid={!!error}
          aria-describedby={error ? `${id}-error` : undefined}
          className={`campo__input ${error ? 'campo__input--error' : ''} ${className}`}
          {...resto}
        >
          <option value="">{placeholder}</option>
          {opciones.map((o) => (
            <option key={o.valor} value={o.valor}>{o.etiqueta}</option>
          ))}
        </select>
        {error && <span id={`${id}-error`} className="campo__error">{error}</span>}
      </div>
    );
  },
);
Select.displayName = 'Select';