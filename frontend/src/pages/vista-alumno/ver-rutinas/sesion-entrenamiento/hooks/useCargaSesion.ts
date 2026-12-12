// Trae todo lo necesario para arrancar la sesión: la rutina, la sesión del backend (en curso o nueva),
// los pesos de la última vez y lo que el alumno ya había guardado.
import { useEffect, useRef, useState } from "react";
import type { RutinaDetalle } from "../../types/rutinas.types";
import type { RegistroEjercicio, RegistroSerie } from "../types/sesion.types";
import { rutinaDesdePlan } from "../utils/rutinaDesdePlan";
import {
  iniciarSesion,
  obtenerSesionEnCurso,
  obtenerPesoPrevio,
  obtenerPlanActivo,
  type SesionBackendResponse,
} from "../services/sesionApi";
import { esSerieCompleta } from "../utils/validacionSerie";

export type UltimaSesionMap = Record<number, { peso: string; repeticiones: string }>;

// Todo lo que la sesión necesita para arrancar, ya cargado
export interface DatosSesion {
  rutina: RutinaDetalle;
  sesionId: number;
  semana: number;
  calentamientoCompletado: boolean;
  tieneCardio: boolean;
  cardioCompletado: boolean;
  tieneEstiramiento: boolean;
  estiramientoCompletado: boolean;
  ultimaSesionMap: UltimaSesionMap;
  registrosIniciales: Record<number, RegistroEjercicio>;
}

type RespuestaCarga =
  | { tipo: "listo"; datos: DatosSesion }
  | { tipo: "error"; mensaje: string | null; rutinaEnCurso: string | null };

async function cargarDatosSesion(
  idRutina: string,
  alumnoId: number,
  obtenerSesion: () => Promise<SesionBackendResponse>
): Promise<RespuestaCarga> {
  // 1. Recuperar la sesión en curso o iniciar una nueva (HU 1A)
  const sesionBackend = await obtenerSesion();
  if (String(sesionBackend.rutinaId) !== idRutina) {
    return {
      tipo: "error",
      rutinaEnCurso: String(sesionBackend.rutinaId),
      mensaje: `Ya tenés una sesión en curso de la Rutina N° ${sesionBackend.rutinaNumero}. Terminala antes de iniciar otra.`,
    };
  }

  // 2. Traer el plan y quedarse con la rutina que se está entrenando
  const plan = await obtenerPlanActivo(alumnoId);
  const rutinaPlan = plan.rutinas.find((r) => r.id === sesionBackend.rutinaId);
  if (!rutinaPlan) return { tipo: "error", mensaje: null, rutinaEnCurso: null };
  const rutina = rutinaDesdePlan(plan, rutinaPlan);

  const ejerciciosRegistrables = [...rutina.core, ...rutina.fuerza];

  // 3. Consultar pesos previos: si no hay registro no se muestra nada (CP-1A-04)
  const ultimaSesionMap: UltimaSesionMap = {};
  await Promise.all(
    ejerciciosRegistrables.map(async (ej) => {
      const previo = await obtenerPesoPrevio(alumnoId, ej.id);
      if (previo && previo.peso !== null) {
        ultimaSesionMap[ej.id] = {
          peso: `${previo.peso} kg`,
          repeticiones: previo.repeticiones !== null ? String(previo.repeticiones) : "-",
        };
      }
    })
  );

  // 4. Restaurar lo guardado, con una fila por cada serie planificada (CP-1A-01, CP-1A-05)
  const registrosIniciales: Record<number, RegistroEjercicio> = {};
  ejerciciosRegistrables.forEach((ej) => {
    const ejGuardado = sesionBackend.ejercicios.find(
      (item) => String(item.ejercicioId) === String(ej.id)
    );
    const cantidadSeries = ejGuardado?.seriesPlanificadas ?? 1;
    const series: RegistroSerie[] = Array.from({ length: cantidadSeries }, (_, indice) => {
      const numeroSerie = indice + 1;
      const guardada = ejGuardado?.series.find((serie) => serie.numeroSerie === numeroSerie);
      return {
        numeroSerie,
        peso: guardada ? String(Number(guardada.peso)) : "",
        repeticiones: guardada ? String(guardada.repeticiones) : "",
      };
    });
    registrosIniciales[ej.id] = {
      ejercicioId: ej.id,
      series,
      completado: series.every(esSerieCompleta),
    };
  });

  return {
    tipo: "listo",
    datos: {
      rutina,
      sesionId: sesionBackend.id,
      semana: sesionBackend.semana,
      calentamientoCompletado: sesionBackend.bloqueCalentamientoCompletado,
      tieneCardio: sesionBackend.bloqueCardioCompletado !== null,
      cardioCompletado: sesionBackend.bloqueCardioCompletado === true,
      tieneEstiramiento: sesionBackend.bloqueEstiramientoCompletado !== null,
      estiramientoCompletado: sesionBackend.bloqueEstiramientoCompletado === true,
      ultimaSesionMap,
      registrosIniciales,
    },
  };
}

export const useCargaSesion = (idRutina: string | undefined, alumnoId: number) => {
  const [intento, setIntento] = useState(0);
  const [resultado, setResultado] = useState<(RespuestaCarga & { clave: string }) | null>(null);
  const cargaSesion = useRef<Promise<SesionBackendResponse> | null>(null);
  const clave = `${idRutina}-${intento}`;

  useEffect(() => {
    if (!idRutina) return;
    let vigente = true;

    // La petición se comparte para no crear dos sesiones si el efecto corre dos veces
    const obtenerSesion = () => {
      if (!cargaSesion.current) {
        cargaSesion.current = obtenerSesionEnCurso(alumnoId)
          .then((enCurso) => enCurso ?? iniciarSesion(alumnoId, Number(idRutina)))
          .finally(() => {
            cargaSesion.current = null;
          });
      }
      return cargaSesion.current;
    };

    cargarDatosSesion(idRutina, alumnoId, obtenerSesion)
      .then((respuesta) => {
        if (vigente) setResultado({ clave, ...respuesta });
      })
      .catch((err: unknown) => {
        if (vigente) {
          setResultado({
            clave,
            tipo: "error",
            mensaje: err instanceof Error ? err.message : null,
            rutinaEnCurso: null,
          });
        }
      });

    // Si se sale de la pantalla o se reintenta, la respuesta vieja se ignora
    return () => {
      vigente = false;
    };
  }, [idRutina, alumnoId, clave]);

  // Si el resultado no es de la carga actual, todavía se está cargando
  const cargando = Boolean(idRutina) && resultado?.clave !== clave;
  const listo = !cargando && resultado?.tipo === "listo" ? resultado : null;
  const fallo = !cargando && resultado?.tipo === "error" ? resultado : null;

  return {
    cargando,
    datos: listo ? listo.datos : null,
    error: fallo !== null,
    mensajeError: fallo ? fallo.mensaje : null,
    rutinaEnCurso: fallo ? fallo.rutinaEnCurso : null,
    reintentar: () => setIntento((n) => n + 1),
  };
};