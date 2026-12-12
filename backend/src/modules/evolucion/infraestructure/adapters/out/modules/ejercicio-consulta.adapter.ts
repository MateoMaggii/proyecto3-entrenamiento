import { Injectable } from '@nestjs/common';
import { EjercicioConsultaPort, EjercicioGrupos } from '../../../../application/ports/ejercicio-consulta.port';
import { ObtenerEjerciciosPorIdsUseCase } from '../../../../../ejercicios/application/use-cases/obtener-ejercicios-por-ids/obtener-ejercicios-por-ids.use-case';
import { ObtenerEjerciciosPorIdsQuery } from '../../../../../ejercicios/application/use-cases/obtener-ejercicios-por-ids/obtener-ejercicios-por-ids.query';

@Injectable()
export class EjercicioConsultaAdapter implements EjercicioConsultaPort {
  constructor(
    private readonly obtenerEjerciciosUseCase: ObtenerEjerciciosPorIdsUseCase,
  ) {}

  async obtenerPorIds(ids: number[]): Promise<EjercicioGrupos[]> {
    if (ids.length === 0) return [];
    
    // Llamamos al Use Case de Ejercicios
    const responses = await this.obtenerEjerciciosUseCase.execute(new ObtenerEjerciciosPorIdsQuery(ids));
    
    // Mapeamos al vocabulario de Evolución
    return responses.map(e => ({
        id: e.id!,
        nombre: e.nombre,
        gruposMusculares: e.gruposMusculares,
    }));
  }
}