import React from 'react';
import { CheckIcon } from './Icons';

interface NotificacionToastProps {
  mensaje: string | null;
}

export const NotificacionToast: React.FC<NotificacionToastProps> = ({
  mensaje,
}) => {
  if (!mensaje) return null;

  return (
    <div className="toast-alumno" role="status" aria-live="polite">
      <div className="toast-alumno__icono" aria-hidden="true">
        <CheckIcon size={16} />
      </div>
      <span className="toast-alumno__texto">{mensaje}</span>
    </div>
  );
};
