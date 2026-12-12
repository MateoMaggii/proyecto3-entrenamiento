import { Injectable } from '@nestjs/common';
import { EjercicioConsultaPort, EjercicioParaPlan } from '../../../../application/ports/ejercicio-consulta.port';
import { ObtenerEjerciciosPorIdsQuery } from 'src/modules/ejercicios/application/use-cases/obtener-ejercicios-por-ids/obtener-ejercicios-por-ids.query';
import { ObtenerEjerciciosPorIdsUseCase } from 'src/modules/ejercicios/application/use-cases/obtener-ejercicios-por-ids/obtener-ejercicios-por-ids.use-case';


@Injectable()
export class EjercicioConsultaAdapter implements EjercicioConsultaPort {
  constructor(
    private readonly obtenerEjerciciosUseCase: ObtenerEjerciciosPorIdsUseCase,
  ) {}

  async obtenerPorIds(ids: number[]): Promise<EjercicioParaPlan[]> {
    if (ids.length === 0) return [];
    
    const responses = await this.obtenerEjerciciosUseCase.execute(new ObtenerEjerciciosPorIdsQuery(ids));
    
    return responses.map((e) => ({
      id: Number(e.id),
      tipo: e.tipoEjercicio,
      nombre: e.nombre,
      activo: e.deletedAt === null ? true : false,
    }));
  }
}