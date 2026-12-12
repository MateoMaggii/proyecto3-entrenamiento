import { useMemo, useState } from "react";
import { useExercises } from "../../../context/ExerciseContext";
import type { EjercicioPlan, TipoEjercicio } from "../../../types/planForm";

export function useLibreriaEjercicios() {
  const { exercises } = useExercises();
  const [busqueda, setBusqueda] = useState("");
  const [tipoActivo, setTipoActivo] = useState<TipoEjercicio | null>(null);

  const ejercicios = useMemo<EjercicioPlan[]>(() => {
    const t = busqueda.trim().toLowerCase();
    return exercises
      .map((e) => ({ id: Number(e.id), nombre: e.nombre, tipo: e.tipoEjercicio as TipoEjercicio, imagen: e.imagenUrl }))
      .filter((e) => (!tipoActivo || e.tipo === tipoActivo) && e.nombre.toLowerCase().includes(t));
  }, [exercises, busqueda, tipoActivo]);

  return { ejercicios, busqueda, setBusqueda, tipoActivo, setTipoActivo };
}