import BarraProgreso from "./BarraProgreso";

interface Props {
  numeroRutina: number;
  porcentaje: number;
}

export default function FilaRutinaSesiones({ numeroRutina, porcentaje }: Props) {
  return (
    <div className="estadisticas__rutina-item">
      <div className="estadisticas__rutina-info">
        <span className="estadisticas__rutina-nombre">RUTINA N° {numeroRutina}</span>
        <span className="estadisticas__rutina-valores">
          <strong>{Math.round(porcentaje)}%</strong> de las sesiones
        </span>
      </div>
      <BarraProgreso porcentaje={porcentaje} />
    </div>
  );
}