import ChipGrupo from "./ChipGrupo";

interface Props {
  titulo: string;
  grupos: string[];
  textoVacio: string;
  activo?: boolean;
}

export default function ListaGrupos({ titulo, grupos, textoVacio, activo = false }: Props) {
  return (
    <div className="estadisticas__chips-bloque">
      <h3 className="estadisticas__chips-titulo">{titulo}</h3>
      {grupos.length === 0 ? (
        <p className="estadisticas__sin-registros">{textoVacio}</p>
      ) : (
        <div className="estadisticas__chips">
          {grupos.map((g) => (
            <ChipGrupo key={g} nombre={g} activo={activo} />
          ))}
        </div>
      )}
    </div>
  );
}