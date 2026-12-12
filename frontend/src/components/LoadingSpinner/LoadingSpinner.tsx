// components/LoadingSpinner/LoadingSpinner.tsx
import './LoadingSpinner.css';

interface LoadingSpinnerProps {
  tamano?: number;
  mensaje?: string;
}

export function LoadingSpinner({ tamano = 32, mensaje }: LoadingSpinnerProps) {
  return (
    <div className="spinner__contenedor" role="status" aria-live="polite">
      <svg
        className="spinner"
        width={tamano}
        height={tamano}
        viewBox="0 0 50 50"
        aria-hidden="true"
      >
        <circle cx="25" cy="25" r="20" fill="none" stroke="var(--color-gris-oscuro)" strokeWidth="5" />
        <circle cx="25" cy="25" r="20" fill="none" stroke="var(--color-verde-neon)" strokeWidth="5" strokeLinecap="round" strokeDasharray="31 125" />
      </svg>
      {mensaje && <span>{mensaje}</span>}
    </div>
  );
}