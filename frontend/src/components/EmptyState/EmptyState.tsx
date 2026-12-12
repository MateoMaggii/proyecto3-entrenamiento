import type { ReactNode } from 'react';
import './EmptyState.css';

interface EmptyStateProps {
  icono?: ReactNode; // SVG, nunca emojis. Por defecto una pesa; pasar null para ocultarlo
  titulo: string;
  descripcion?: string;
  accion?: ReactNode; // acá va el <Button> que decida la pantalla
}

function IconoPesa() {
  return (
    <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M6.5 6.5v11M17.5 6.5v11" />
      <path d="M3 9.5v5M21 9.5v5" />
      <path d="M6.5 12h11" />
    </svg>
  );
}

export function EmptyState({ icono = <IconoPesa />, titulo, descripcion, accion }: EmptyStateProps) {
  return (
    <section className="estado-vacio">
      {icono && <div className="estado-vacio__icono" aria-hidden="true">{icono}</div>}
      <h3 className="estado-vacio__titulo">{titulo}</h3>
      {descripcion && <p className="estado-vacio__texto">{descripcion}</p>}
      {accion && <div className="estado-vacio__accion">{accion}</div>}
    </section>
  );
}