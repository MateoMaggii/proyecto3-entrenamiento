import type { ReactNode } from "react";

interface Props {
  activo: boolean;
  onClick: () => void;
  children: ReactNode;
}

export default function BotonFiltro({ activo, onClick, children }: Props) {
  return (
    <button
      type="button"
      className={`estadisticas__btn-filtro ${activo ? "estadisticas__btn-filtro--activo" : ""}`}
      onClick={onClick}
    >
      {children}
    </button>
  );
}