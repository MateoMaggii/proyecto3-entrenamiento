// Bloque de la sesión: pestañas arriba y carrusel de secciones abajo.
// Se encarga de mover el carrusel, ajustar su altura a la sección activa y del swipe en el celular.
import { useEffect, useRef, useState } from "react";
import type { ReactNode, TouchEvent } from "react";
import SlideCarrusel from "./SlideCarrusel";
import type { SeccionSesionTab } from "./PestanasSesion";

export interface SlideSesion {
  id: SeccionSesionTab;
  contenido: ReactNode;
  textoSiguiente?: string;
}

interface CarruselSesionProps {
  tabActiva: SeccionSesionTab;
  onCambiarTab: (tab: SeccionSesionTab) => void;
  pestanas: ReactNode;
  slides: SlideSesion[];
}

export default function CarruselSesion({
  tabActiva,
  onCambiarTab,
  pestanas,
  slides,
}: CarruselSesionProps) {
  const TABS_ORDER = slides.map((slide) => slide.id);
  const tabIndex = Math.max(TABS_ORDER.indexOf(tabActiva), 0);
  const slideRefs = useRef<(HTMLDivElement | null)[]>([]);
  const [viewportHeight, setViewportHeight] = useState<number | undefined>(undefined);
  const touchStartX = useRef<number | null>(null);
  const touchStartY = useRef<number | null>(null);

  // Altura dinámica: el carrusel toma la altura de la sección activa
  useEffect(() => {
    const slideActual = slideRefs.current[tabIndex];
    if (!slideActual) return;

    const actualizarAltura = () => {
      const rect = slideActual.getBoundingClientRect();
      const altura = Math.max(rect.height, slideActual.scrollHeight, slideActual.offsetHeight);
      if (altura > 0) {
        setViewportHeight(Math.ceil(altura) + 16);
      }
    };

    actualizarAltura();

    // Si el contenido de la sección cambia de tamaño (series nuevas, tildes, fuentes), se vuelve a medir
    const ro = new ResizeObserver(actualizarAltura);
    ro.observe(slideActual);
    const timer = setTimeout(actualizarAltura, 420);

    return () => {
      ro.disconnect();
      clearTimeout(timer);
    };
  }, [tabIndex]);

  const irA = (indice: number) => {
    if (indice >= 0 && indice < TABS_ORDER.length) {
      onCambiarTab(TABS_ORDER[indice]);
    }
  };

  // Swipe horizontal en el celular
  const handleTouchStart = (e: TouchEvent) => {
    touchStartX.current = e.touches[0].clientX;
    touchStartY.current = e.touches[0].clientY;
  };

  const handleTouchEnd = (e: TouchEvent) => {
    if (touchStartX.current === null || touchStartY.current === null) return;
    const deltaX = e.changedTouches[0].clientX - touchStartX.current;
    const deltaY = e.changedTouches[0].clientY - touchStartY.current;

    if (Math.abs(deltaX) > 45 && Math.abs(deltaX) > Math.abs(deltaY) * 1.5) {
      irA(deltaX < 0 ? tabIndex + 1 : tabIndex - 1);
    }
    touchStartX.current = null;
    touchStartY.current = null;
  };

  return (
    <section className="sesion__bloque-unificado" aria-label="Secciones de la rutina">
      <div className="sesion__bloque-tabs-header">{pestanas}</div>

      <div
        className="sesion__carrusel-viewport"
        style={{ height: viewportHeight ? `${viewportHeight}px` : "auto" }}
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
      >
        <div
          className="sesion__carrusel-track"
          style={{ transform: `translateX(-${tabIndex * 100}%)` }}
        >
          {slides.map((slide, indice) => (
            <SlideCarrusel
              key={TABS_ORDER[indice]}
              activa={indice === tabIndex}
              refSlide={(el) => {
                slideRefs.current[indice] = el;
              }}
              textoSiguiente={slide.textoSiguiente}
              onSiguiente={() => irA(indice + 1)}
            >
              {slide.contenido}
            </SlideCarrusel>
          ))}
        </div>
      </div>
    </section>
  );
}