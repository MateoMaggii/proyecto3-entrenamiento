interface Props {
  porcentaje: number;
  variante?: "musculo";
}

export default function BarraProgreso({ porcentaje, variante }: Props) {
  // El backend manda decimales largos (33.3333...)
  const valor = Math.min(100, Math.max(0, Math.round(porcentaje)));
  const clases = variante
    ? `estadisticas__barra-relleno estadisticas__barra-relleno--${variante}`
    : "estadisticas__barra-relleno";

  return (
    <div className="estadisticas__barra-fondo" role="progressbar"
      aria-valuenow={valor} aria-valuemin={0} aria-valuemax={100}>
      <div className={clases} style={{ width: `${valor}%` }} />
    </div>
  );
}