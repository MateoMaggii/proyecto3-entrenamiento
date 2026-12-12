// Traduce la rutina del plan (forma del backend) a la forma que usa la pantalla de sesión
import type { Ejercicio, RutinaDetalle } from "../../types/rutinas.types";
import type { PlanActivoBackendResponse } from "../services/sesionApi";

type RutinaPlan = PlanActivoBackendResponse["rutinas"][number];
type ItemPlan = RutinaPlan["items"][number];

// { minutos: 1, segundos: 30 } → "1' 30''"
const formatearPausa = (pausa: { minutos: number; segundos: number }) =>
  pausa.segundos > 0 ? `${pausa.minutos}' ${pausa.segundos}''` : `${pausa.minutos}'`;

const aEjercicio = (item: ItemPlan): Ejercicio => ({
  id: item.ejercicioId,
  tipo: item.tipo === "CORE" ? "core" : "fuerza",
  nombre: item.nombreEjercicio,
  observaciones: item.observacion ?? undefined,
});

export const rutinaDesdePlan = (
  plan: PlanActivoBackendResponse,
  rutina: RutinaPlan
): RutinaDetalle => {
  const core = rutina.items.filter((item) => item.tipo === "CORE").map(aEjercicio);
  const fuerza = rutina.items.filter((item) => item.tipo === "FUERZA").map(aEjercicio);

  return {
    id: rutina.id,
    numero: rutina.numero,
    nombre: `Rutina ${rutina.numero}`,
    cantidadEjercicios: rutina.items.length,
    calentamiento: plan.calentamiento,
    core,
    fuerza,
    cardio: plan.cardio ?? "",
    estiramiento: { descripcion: plan.estiramiento ?? "" },
    progresionSemanal: plan.progresionSemanal,
    pausas: {
      microPausa: formatearPausa(plan.microPausa),
      macroPausa: formatearPausa(plan.macroPausa),
    },
  };
};