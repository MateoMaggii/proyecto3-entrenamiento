interface Props {
  etiqueta: string;
  valor: string;
  tono?: "verde" | "neutro";
}

export default function DatoPeso({ etiqueta, valor, tono }: Props) {
  const clases = tono
    ? `estadisticas__resumen-dato estadisticas__resumen-dato--${tono}`
    : "estadisticas__resumen-dato";

  return (
    <div className="estadisticas__resumen-col">
      <span className="estadisticas__resumen-etiqueta">{etiqueta}</span>
      <strong className={clases}>{valor}</strong>
    </div>
  );
}