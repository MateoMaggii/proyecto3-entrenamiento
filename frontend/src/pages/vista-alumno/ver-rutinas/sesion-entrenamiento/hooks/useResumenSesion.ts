// Arma los ejercicios de la sesión con lo que cargó el alumno y calcula qué falta para poder finalizar.
// No guarda estado propio: todo se calcula a partir de lo que recibe.
import { useMemo } from "react";
import type { Ejercicio, RutinaDetalle } from "../../types/rutinas.types";
import type { EjercicioSesion, RegistroEjercicio } from "../types/sesion.types";

type UltimaSesionMap = Record<number, { peso: string; repeticiones: string }>;

// Junta cada ejercicio de la rutina con lo que el alumno registró y con su última sesión
function combinarConRegistros(
  ejercicios: Ejercicio[],
  registros: Record<number, RegistroEjercicio>,
  ultimaSesionMap: UltimaSesionMap
): EjercicioSesion[] {
  return ejercicios.map((ej) => ({
    ...ej,
    ultimaSesion: ultimaSesionMap[ej.id]
      ? { ejercicioId: ej.id, ...ultimaSesionMap[ej.id] }
      : undefined,
    registro: registros[ej.id] ?? { ejercicioId: ej.id, series: [], completado: false },
  }));
}

export const useResumenSesion = (
  rutina: RutinaDetalle | null,
  registros: Record<number, RegistroEjercicio>,
  ultimaSesionMap: UltimaSesionMap,
  calentamientoCompletado: boolean
) => {
  const ejerciciosCore = useMemo(
    () => combinarConRegistros(rutina?.core ?? [], registros, ultimaSesionMap),
    [rutina, registros, ultimaSesionMap]
  );

  const ejerciciosFuerza = useMemo(
    () => combinarConRegistros(rutina?.fuerza ?? [], registros, ultimaSesionMap),
    [rutina, registros, ultimaSesionMap]
  );

  // Calentamiento (obligatorio, un solo tilde para todo el bloque)
  const itemsCalentamiento = useMemo(() => {
    if (!rutina?.calentamiento) return [];
    return rutina.calentamiento
      .split("\n")
      .map((linea, idx) => ({ id: `cal-${idx + 1}`, nombre: linea.trim() }))
      .filter((item) => item.nombre.length > 0);
  }, [rutina]);

  const coreCompletados = ejerciciosCore.filter((ej) => ej.registro.completado).length;
  const fuerzaCompletados = ejerciciosFuerza.filter((ej) => ej.registro.completado).length;

  // Obligatorios: calentamiento y todas las series de core y fuerza
  const pendientes = [
    ...(calentamientoCompletado ? [] : ["Calentamiento"]),
    ...[...ejerciciosCore, ...ejerciciosFuerza]
      .filter((ej) => !ej.registro.completado)
      .map((ej) => ej.nombre),
  ];

  return {
    ejerciciosCore,
    ejerciciosFuerza,
    itemsCalentamiento,
    coreCompletados,
    fuerzaCompletados,
    pendientes,
    todosCompletados: pendientes.length === 0,
    totalObligatorios: 1 + ejerciciosCore.length + ejerciciosFuerza.length,
    completadosObligatorios:
      (calentamientoCompletado ? 1 : 0) + coreCompletados + fuerzaCompletados,
  };
}