import type { ReactNode } from 'react';
import './Badge.css';

// Solo colores de la paleta. Si hace falta otro (ej. advertencia), AVISAR antes de agregarlo.
type VarianteBadge = 'neutral' | 'exito' | 'error';

interface BadgeProps {
  children: ReactNode;
  variante?: VarianteBadge;
  tamano?: 'chico' | 'normal';
  className?: string;
}

export function Badge({ children, variante = 'neutral', tamano = 'normal', className }: BadgeProps) {
  return (
    <span className={`badge badge--${variante} badge--${tamano} ${className || ''}`}>
      {children}
    </span>
  );
}