interface Props {
  nombre: string;
  activo?: boolean;
}

export default function ChipGrupo({ nombre, activo = false }: Props) {
  return (
    <span className={activo ? "estadisticas__chip estadisticas__chip--activo" : "estadisticas__chip"}>
      {nombre}
    </span>
  );
}