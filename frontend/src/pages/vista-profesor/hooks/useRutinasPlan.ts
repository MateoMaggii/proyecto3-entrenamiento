import { useState } from "react";
import type { EjercicioPlan, NumeroRutina, RutinasPlan } from "../../../types/planForm";


export function useRutinasPlan() {
  const [rutinas, setRutinas] = useState<RutinasPlan>({ 1: [], 2: [], 3: [] });

  // No permite repetir el mismo ejercicio dentro de una rutina
  const agregar = (numero: NumeroRutina, ejercicio: EjercicioPlan) =>
    setRutinas((prev) =>
      prev[numero].some((e) => e.id === ejercicio.id)
        ? prev
        : { ...prev, [numero]: [...prev[numero], ejercicio] },
    );

  const quitar = (numero: NumeroRutina, ejercicioId: number) =>
    setRutinas((prev) => ({
      ...prev,
      [numero]: prev[numero].filter((e) => e.id !== ejercicioId),
    }));

  const cambiarPeso = (numero: NumeroRutina, ejercicioId: number, peso: number | null) =>
  setRutinas((prev) => ({
    ...prev,
    [numero]: prev[numero].map((e) =>
      e.id === ejercicioId ? { ...e, pesoInicial: peso } : e,
    ),
  }));

  return { rutinas, agregar, quitar, cambiarPeso };
}