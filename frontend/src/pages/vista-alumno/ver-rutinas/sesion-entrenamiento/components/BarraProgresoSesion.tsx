// Barra con el avance de las partes obligatorias de la sesión (calentamiento, core y fuerza)

interface BarraProgresoSesionProps {
  completados: number;
  total: number;
}

export default function BarraProgresoSesion({
  completados,
  total,
}: BarraProgresoSesionProps) {
  const porcentaje = total > 0 ? Math.round((completados / total) * 100) : 0;

  return (
    <div className="sesion__progreso-general">
      <div className="sesion__progreso-header">
        <span className="sesion__progreso-label">Progreso general obligatorio</span>
        <span className="sesion__progreso-porcentaje">
          {porcentaje}% ({completados}/{total})
        </span>
      </div>
      <div
        className="sesion__progreso-barra-bg"
        role="progressbar"
        aria-valuenow={porcentaje}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label="Progreso general obligatorio"
      >
        <div
          className="sesion__progreso-barra-fill"
          style={{ width: `${porcentaje}%` }}
        />
      </div>
    </div>
  );
}