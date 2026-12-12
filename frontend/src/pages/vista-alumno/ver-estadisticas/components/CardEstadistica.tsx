import type { ReactNode } from "react";

interface Props {
  icono: ReactNode;
  titulo: string;
  subtitulo: string;
  modificador?: string;
  children: ReactNode;
}

export default function CardEstadistica({ icono, titulo, subtitulo, modificador, children }: Props) {
  const clases = modificador
    ? `estadisticas__card estadisticas__card--${modificador}`
    : "estadisticas__card";

  return (
    <article className={clases}>
      <div className="estadisticas__card-header">
        <div className="estadisticas__card-icono">{icono}</div>
        <div>
          <h2 className="estadisticas__card-titulo">{titulo}</h2>
          <p className="estadisticas__card-subtitulo">{subtitulo}</p>
        </div>
      </div>
      {children}
    </article>
  );
}