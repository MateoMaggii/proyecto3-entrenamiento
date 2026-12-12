import { useState } from "react";
import type { SesionHistorial } from "../types/historial.types";
import EjercicioHistorialItem from "./EjercicioHistorialItem";
import { CalendarIcon, CheckIcon, ChevronDownIcon } from "../../../../../components/Icons";

interface HistorialSesionCardProps {
  sesion: SesionHistorial;
  inicialmenteAbierto?: boolean;
}

export default function HistorialSesionCard({
  sesion,
  inicialmenteAbierto = false,
}: HistorialSesionCardProps) {
  const [abierto, setAbierto] = useState<boolean>(inicialmenteAbierto);

  const totalEjercicios = sesion.totalEjercicios;
  const totalRealizados = sesion.totalEjerciciosCompletados;

  return (
    <article className="historial__card">
      <header
        className="historial__card-header"
        onClick={() => setAbierto((prev) => !prev)}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            setAbierto((prev) => !prev);
          }
        }}
        aria-expanded={abierto}
      >
        <div className="historial__card-top-info">
          {sesion.planNumero > 0 && (
            <span className="historial__badge-plan">
              PLAN N° {sesion.planNumero}
            </span>
          )}
          <ChevronDownIcon
            size={18}
            aria-hidden="true"
            className={`historial__chevron ${abierto ? "historial__chevron--abierto" : ""}`}
          />
        </div>

        <h3 className="historial__rutina-nombre">
          {sesion.rutinaNombre && sesion.rutinaNombre.trim() !== ""
            ? sesion.rutinaNombre
            : `Rutina ${sesion.rutinaNumero}`}
        </h3>

        <div className="historial__card-meta">
          <div className="historial__meta-item">
            <CalendarIcon size={15} aria-hidden="true" />
            <span>{sesion.fecha}</span>
          </div>
          <span className="historial__meta-completados">
            <CheckIcon size={14} aria-hidden="true" />
            {totalRealizados}/{totalEjercicios} realizados
          </span>
        </div>
      </header>

      {abierto && (
        <div className="historial__card-contenido">
          <h4 className="historial__detalle-titulo">
            Detalle de la sesión ({totalRealizados}/{totalEjercicios} realizados)
          </h4>

          <div className="historial__ejercicios-lista">
            {sesion.ejerciciosCompletados.map((ej) => (
              <EjercicioHistorialItem key={ej.ejercicioId} ejercicio={ej} />
            ))}
          </div>
        </div>
      )}
    </article>
  );
}
