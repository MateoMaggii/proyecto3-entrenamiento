import type { FormEvent } from 'react';
import { Input } from '../../../../../components/Input/Input';
import { Button } from '../../../../../components/Button/Button';
import { SelectorEstado } from '../../../consulta-comun/SelectorEstado';

interface Props {
  termino: string;
  estado: string;
  onCambiarTermino: (valor: string) => void;
  onCambiarEstado: (valor: string) => void;
  onBuscar: () => void;
}

export const FiltrosAlumnos = ({
  termino, estado, onCambiarTermino, onCambiarEstado, onBuscar,
}: Props) => {
  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    onBuscar();
  };

  return (
    <form className="consulta-filtros" onSubmit={handleSubmit}>
      <div className="consulta-filtros__campo consulta-filtros__campo--ancho">
        <Input
          label="Buscar"
          placeholder="Buscar por nombre, apellido o DNI..."
          value={termino}
          onChange={(e) => onCambiarTermino(e.target.value)}
        />
      </div>

      <div className="consulta-filtros__campo">
        <SelectorEstado valor={estado} onChange={onCambiarEstado} />
      </div>

      <Button type="submit" variante="primario">
        Buscar
      </Button>
    </form>
  );
};