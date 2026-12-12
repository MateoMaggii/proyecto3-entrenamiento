import type { ReactNode } from 'react';
import '../components/detalle-alumno.css';

interface Props {
  etiqueta: string;
  children: ReactNode;
}

export const DatoDetalle = ({ etiqueta, children }: Props) => (
  <div>
    <p className="dato-detalle__etiqueta">{etiqueta}</p>
    <div className="dato-detalle__valor">{children}</div>
  </div>
);