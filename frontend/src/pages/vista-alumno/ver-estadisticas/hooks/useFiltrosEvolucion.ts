import { useMemo, useState } from 'react';
import type { EvolucionEjercicio } from '../../../../types/evolucion';
import type { Rutina } from '../../../../types/plan';


export type TipoFiltro = 'FUERZA' | 'CORE';

export function useFiltrosEvolucion(rutinas: Rutina[], pesos: EvolucionEjercicio[]) {
  const [numeroRutina, setNumeroRutina] = useState<number | null>(null);
  const [tipo, setTipo] = useState<TipoFiltro>('FUERZA');
  const [ejercicioIdManual, setEjercicioIdManual] = useState<number | null>(null);

  const rutinasDisponibles = useMemo(
    () => rutinas.map((r) => r.numero).sort((a, b) => a - b),
    [rutinas],
  );

  const rutinaActiva = rutinas.find((r) => r.numero === numeroRutina) ?? rutinas[0] ?? null;

  const ejerciciosFiltrados = useMemo(
    () => (rutinaActiva ? rutinaActiva.items.filter((i:any) => i.tipo === tipo) : []),
    [rutinaActiva, tipo],
  );

  // Si el elegido ya no está en la lista, toma el primero
  const ejercicioActivo =
    ejerciciosFiltrados.find((i:any) => i.ejercicioId === ejercicioIdManual) ?? ejerciciosFiltrados[0] ?? null;

  // null = el alumno todavía no registró cargas de ese ejercicio
  const evolucionActiva = ejercicioActivo
    ? pesos.find((p) => p.ejercicioId === ejercicioActivo.ejercicioId) ?? null
    : null;

  const cambiarRutina = (n: number) => {
    setNumeroRutina(n);
    setEjercicioIdManual(null);
  };

  const cambiarTipo = (t: TipoFiltro) => {
    setTipo(t);
    setEjercicioIdManual(null);
  };

  return {
    rutinasDisponibles,
    rutinaSeleccionada: rutinaActiva?.numero ?? 0,
    tipo,
    ejerciciosFiltrados,
    ejercicioActivo,
    evolucionActiva,
    cambiarRutina,
    cambiarTipo,
    cambiarEjercicio: setEjercicioIdManual,
  };
}