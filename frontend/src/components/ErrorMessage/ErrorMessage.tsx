import { Button } from '../Button/Button';
import './ErrorMessage.css';

interface ErrorMessageProps {
  titulo?: string;
  mensaje?: string; // qué pasó y cómo solucionarlo
  onReintentar?: () => void;
  textoReintentar?: string;
}

export function ErrorMessage({
  titulo = 'Ocurrió un error',
  mensaje,
  onReintentar,
  textoReintentar = 'Reintentar',
}: ErrorMessageProps) {
  return (
    <div className="mensaje-error" role="alert">
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <circle cx="12" cy="12" r="10" />
        <path d="M12 8v4M12 16h.01" />
      </svg>
      <div className="mensaje-error__cuerpo">
        <strong className="mensaje-error__titulo">{titulo}</strong>
        {mensaje && <p className="mensaje-error__texto">{mensaje}</p>}
      </div>
      {onReintentar && (
        <Button variante="secundario" onClick={onReintentar}>
          {textoReintentar}
        </Button>
      )}
    </div>
  );
}