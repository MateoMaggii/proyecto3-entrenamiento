import type { ReactNode } from 'react';
import { LoadingSpinner } from '../../../components/LoadingSpinner/LoadingSpinner';
import { ErrorMessage } from '../../../components/ErrorMessage/ErrorMessage';
import { EmptyState } from '../../../components/EmptyState/EmptyState';

interface Props {
  cargando: boolean;
  error: string | null;
  vacio: boolean;
  tituloVacio: string;
  onReintentar: () => void;
  children: ReactNode;
}

export const ResultadoConsulta = ({
  cargando, error, vacio, tituloVacio, onReintentar, children,
}: Props) => {
  if (cargando) return <LoadingSpinner mensaje="Cargando..." />;
  if (error) return <ErrorMessage mensaje={error} onReintentar={onReintentar} />;
  if (vacio) return <EmptyState titulo={tituloVacio} />;
  return <>{children}</>;
};