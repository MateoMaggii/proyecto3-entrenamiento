export interface HistorialPesoItem {
  ejercicioId: number;
  peso: number;
  fecha: Date;
  planId: number;
  rutinaId: number;
  nombreEjercicio: string; // Para mostrarlo en el front
  gruposMusculares: string[]; // Para el cálculo de % de grupos
}

export interface SesionConsultaPort {
  obtenerHistorialPesos(alumnoId: number, planId?: number): Promise<HistorialPesoItem[]>;
  contarSesionesFinalizadasPorRutina(alumnoId: number, planId: number): Promise<Record<number, number>>;
}

export const SESION_CONSULTA_PORT = Symbol('SESION_CONSULTA_PORT');