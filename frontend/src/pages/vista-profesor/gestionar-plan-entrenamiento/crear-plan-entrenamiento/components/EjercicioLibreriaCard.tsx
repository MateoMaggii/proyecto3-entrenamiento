import type { DragEvent } from "react";
import type { EjercicioPlan } from "../../../../../types/planForm";

interface Props {
  ejercicio: EjercicioPlan;
}

export default function EjercicioLibreriaCard({ ejercicio }: Props) {
  const handleDragStart = (e: DragEvent) =>
    e.dataTransfer.setData("text/plain", JSON.stringify(ejercicio));

  return (
    <div draggable onDragStart={handleDragStart} className="ejercicio-card-drag ejercicio-libreria">
      <img src={ejercicio.imagen} alt={ejercicio.nombre} className="ejercicio-libreria__img" />
      <div className="ejercicio-libreria__info">
        <p className="ejercicio-libreria__nombre">{ejercicio.nombre}</p>
        <span className="ejercicio-libreria__tipo">{ejercicio.tipo}</span>
      </div>
      <svg width="14" height="14" fill="none" stroke="#6E887E" strokeWidth="2" viewBox="0 0 24 24" aria-hidden="true">
        <path strokeLinecap="round" strokeLinejoin="round" d="M4 8h16M4 16h16" />
      </svg>
    </div>
  );
}