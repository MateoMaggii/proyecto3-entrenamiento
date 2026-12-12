import type { ReactNode } from "react";
import type { TipoEjercicio } from "../../../../../types/exercise";


interface Props {
  tipoActivo: TipoEjercicio | null;
  onCambiar: (tipo: TipoEjercicio | null) => void;
}

const icono = (path: string): ReactNode => (
  <svg width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24" aria-hidden="true">
    <path strokeLinecap="round" strokeLinejoin="round" d={path} />
  </svg>
);

const OPCIONES: { tipo: TipoEjercicio | null; titulo: string; icono: ReactNode }[] = [
  { tipo: null, titulo: "Todos", icono: icono("M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z") },
  { tipo: "CORE", titulo: "Core", icono: <svg width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9" /></svg> },
  { tipo: "FUERZA", titulo: "Fuerza", icono: icono("M6 18L18 6M6 6l12 12") },
  { tipo: "CARDIO", titulo: "Cardio", icono: icono("M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z") },
];

export default function FiltroTipoEjercicio({ tipoActivo, onCambiar }: Props) {
  return (
    <div className="tipos-iconos-bar">
      {OPCIONES.map((o) => (
        <button
          key={o.titulo}
          type="button"
          title={o.titulo}
          aria-pressed={tipoActivo === o.tipo}
          className={tipoActivo === o.tipo ? "tipo-btn tipo-btn--activo" : "tipo-btn"}
          onClick={() => onCambiar(o.tipo)}
        >
          {o.icono}
        </button>
      ))}
    </div>
  );
}