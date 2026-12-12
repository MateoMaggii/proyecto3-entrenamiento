import type { ReactNode } from "react";

interface Props {
  etiqueta: string;
  htmlFor?: string;
  children: ReactNode;
}

export default function GrupoFiltro({ etiqueta, htmlFor, children }: Props) {
  return (
    <div className="estadisticas__filtro-grupo">
      <label htmlFor={htmlFor} className="estadisticas__filtro-etiqueta">
        {etiqueta}
      </label>
      {children}
    </div>
  );
}