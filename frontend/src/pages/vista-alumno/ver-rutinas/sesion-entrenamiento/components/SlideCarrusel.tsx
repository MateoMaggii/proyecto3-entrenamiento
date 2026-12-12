// Slide del Carrusel de la sesión: muestra su sección y, si hay siguiente, el botón para avanzar
import type { ReactNode } from "react";
import { ChevronRightIcon } from "../../../../../components/Icons";

interface SlideCarruselProps {
  activa: boolean;
  refSlide: (el: HTMLDivElement | null) => void;
  textoSiguiente?: string;
  onSiguiente?: () => void;
  children: ReactNode;
}

export default function SlideCarrusel({
  activa,
  refSlide,
  textoSiguiente,
  onSiguiente,
  children,
}: SlideCarruselProps) {
  return (
    <div
      ref={refSlide}
      className={`sesion__carrusel-slide ${activa ? "sesion__carrusel-slide--activa" : ""}`}
      aria-hidden={!activa}
    >
      <div className="sesion__tab-bloque">
        {children}
        {textoSiguiente && onSiguiente && (
          <button
            type="button"
            className="sesion__boton-tab-siguiente"
            onClick={onSiguiente}
          >
            <span>{textoSiguiente}</span>
            <ChevronRightIcon size={16} aria-hidden="true" />
          </button>
        )}
      </div>
    </div>
  );
}