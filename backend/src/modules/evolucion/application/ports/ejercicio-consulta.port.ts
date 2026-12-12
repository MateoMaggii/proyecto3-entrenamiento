export interface EjercicioGrupos {
  id: number;
  nombre: string;
  gruposMusculares: string[];
}

export interface EjercicioConsultaPort {
  obtenerPorIds(ids: number[]): Promise<EjercicioGrupos[]>;
}

export const EJERCICIO_CONSULTA_PORT = Symbol('EJERCICIO_CONSULTA_PORT');