import type { ReactNode } from 'react';
import './consulta-comun.css';

interface Props {
  titulo: string;
  subtitulo: string;
  children: ReactNode;
}

export const PaginaConsulta = ({ titulo, subtitulo, children }: Props) => (
  <div className="pagina-consulta">
    <section className="pagina-consulta__tarjeta">
      <header className="pagina-consulta__encabezado">
        <h1 className="pagina-consulta__titulo">{titulo}</h1>
        <p className="pagina-consulta__subtitulo">{subtitulo}</p>
      </header>
      {children}
    </section>
  </div>
);