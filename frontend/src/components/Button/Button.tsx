import type { ButtonHTMLAttributes, ReactNode } from 'react';
import './Button.css';

type VarianteButton = 'primario' | 'secundario' | 'cancelar' | 'eliminar' | 'confirmar';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variante?: VarianteButton;
  cargando?: boolean;
  icono?: ReactNode; // SVG, nunca emojis
}

export function Button({
  variante = 'primario',
  cargando = false,
  icono,
  children,
  disabled,
  className = '',
  type = 'button',
  ...resto
}: ButtonProps) {
  return (
    <button
      type={type}
      className={`boton boton--${variante} ${className}`}
      disabled={disabled || cargando}
      {...resto}
    >
      {icono}
      {children}
    </button>
  );
}