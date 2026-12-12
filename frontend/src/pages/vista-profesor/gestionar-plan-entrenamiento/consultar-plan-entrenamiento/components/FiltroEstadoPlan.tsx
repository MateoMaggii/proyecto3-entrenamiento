import { SelectorEstado } from '../../../consulta-comun/SelectorEstado';

interface Props {
  estado: string;
  onCambiar: (valor: string) => void;
}

export const FiltroEstadoPlan = ({ estado, onCambiar }: Props) => (
  <div className="consulta-filtros">
    <div className="consulta-filtros__campo">
      <SelectorEstado valor={estado} onChange={onCambiar} />
    </div>
  </div>
);