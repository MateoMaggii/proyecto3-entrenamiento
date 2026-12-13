import { TipoEjercicio } from '../../../../shared/domain/enums/tipo-ejercicio.enum';

export interface EjercicioParaPlan {
  id: number;
  tipo: TipoEjercicio;
  nombre: string;
  activo: boolean;
}

export interface EjercicioConsultaPort {
  obtenerPorIds(ids: number[]): Promise<EjercicioParaPlan[]>;
  estaActivo(ejercicioId: number): Promise<boolean>;
}

export const EJERCICIO_CONSULTA_PORT = Symbol('EJERCICIO_CONSULTA_PORT');