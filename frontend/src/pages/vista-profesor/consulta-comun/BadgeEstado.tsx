interface Props {
  estado: string;
}

export const BadgeEstado = ({ estado }: Props) => (
  <span className={estado === 'ACTIVO' ? 'badge-estado badge-estado--activo' : 'badge-estado'}>
    {estado}
  </span>
);