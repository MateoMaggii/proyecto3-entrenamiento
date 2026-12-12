import { RecordPesoResponse } from "../responses/record-peso.response";
import { HistorialPesoResponse } from "../responses/sesion-historial-peso.response";
import { HistorialSesionesPlanResponse } from "../responses/historial-sesiones-plan.response";
import { PesoPrevioResponse } from "../responses/peso-previo.response";

export interface SesionFinder {
  buscarPorId(id: number): Promise<any | null>; // Acá iría tu SesionResponse
  buscarEnCursoPorAlumno(alumnoId: number): Promise<any | null>;
  buscarHistorialPorPlan(planId: number): Promise<any[]>;
  buscarHistorialDeAlumnoPorPlan(alumnoId: number, planId: number): Promise<HistorialSesionesPlanResponse>;
  buscarUltimoPeso(alumnoId: number, ejercicioId: number): Promise<number | null>;
  buscarUltimoRegistroEjercicio(alumnoId: number, ejercicioId: number): Promise<PesoPrevioResponse>;
  buscarRecordsPeso(alumnoId: number): Promise<RecordPesoResponse[]>;
  obtenerHistorialPesos(alumnoId: number, planId?: number): Promise<HistorialPesoResponse[]>;
  contarSesionesPorRutina(alumnoId: number, planId: number): Promise<Record<number, number>>;
}

export const SESION_FINDER = Symbol('SESION_FINDER');