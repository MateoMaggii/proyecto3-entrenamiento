import { Select } from '../../../components/Select/Select';

const OPCIONES = [
  { valor: '', etiqueta: 'Todos los estados' },
  { valor: 'ACTIVO', etiqueta: 'Solo Activos' },
  { valor: 'INACTIVO', etiqueta: 'Solo Inactivos' },
];

interface Props {
  valor: string;
  onChange: (valor: string) => void;
}

export const SelectorEstado = ({ valor, onChange }: Props) => (
  <Select
    label="Estado"
    value={valor}
    opciones={OPCIONES}
    onChange={(e) => onChange(e.target.value)}
  />
);