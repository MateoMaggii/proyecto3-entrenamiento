import type { EjercicioPlan } from "../../../../../types/planForm";

interface Props {
  ejercicio: EjercicioPlan;
  onQuitar: () => void;
  onCambiarPeso: (peso: number | null) => void;
}

export default function EjercicioRutinaItem({ ejercicio, onQuitar, onCambiarPeso }: Props) {
  return (
    <div className="ejercicio-rutina">
      <img src={ejercicio.imagen} alt={ejercicio.nombre} className="ejercicio-rutina__img" />
      <div className="ejercicio-rutina__info">
        <p className="ejercicio-rutina__nombre">{ejercicio.nombre}</p>
        <span className="ejercicio-rutina__tipo">{ejercicio.tipo}</span>

        <label className="ejercicio-peso">
          <span className="ejercicio-peso__label">Peso inicial recomendado (kg)</span>
          <input
            type="number"
            min={0}
            step={0.5}
            placeholder="Opcional"
            value={ejercicio.pesoInicial ?? ""}
            onChange={(e) =>
              onCambiarPeso(e.target.value === "" ? null : Number(e.target.value))
            }
          />
        </label>
      </div>
      <button
        type="button"
        className="ejercicio-rutina__quitar"
        onClick={onQuitar}
        aria-label={`Quitar ${ejercicio.nombre} de la rutina`}
        title="Quitar"
      >
        ✕
      </button>
    </div>
  );
}