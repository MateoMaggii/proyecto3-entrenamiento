import BarraProgreso from "./BarraProgreso";

interface Props {
  grupo: string;
  porcentaje: number;
}

export default function FilaGrupoMuscular({ grupo, porcentaje }: Props) {
  return (
    <div className="estadisticas__grupo-item">
      <div className="estadisticas__grupo-info">
        <span className="estadisticas__grupo-nombre">{grupo}</span>
        <span className="estadisticas__grupo-porcentaje">{Math.round(porcentaje)}%</span>
      </div>
      <BarraProgreso porcentaje={porcentaje} variante="musculo" />
    </div>
  );
}