import type { ReactNode } from 'react';

interface Props {
  columnas: string[];
  children: ReactNode; // las filas (<tr>)
}

export const TablaConsulta = ({ columnas, children }: Props) => (
  <div className="tabla-consulta__wrapper">
    <table className="tabla-consulta">
      <thead>
        <tr>
          {columnas.map((c) => (
            <th key={c}>{c}</th>
          ))}
        </tr>
      </thead>
      <tbody>{children}</tbody>
    </table>
  </div>
);