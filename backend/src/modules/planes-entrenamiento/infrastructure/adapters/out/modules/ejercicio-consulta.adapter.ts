import { Injectable } from '@nestjs/common';
import { EjercicioConsultaPort, EjercicioParaPlan } from '../../../../application/ports/ejercicio-consulta.port';
import { ObtenerEjerciciosPorIdsQuery } from '../../../../../ejercicios/application/use-cases/obtener-ejercicios-por-ids/obtener-ejercicios-por-ids.query';
import { ObtenerEjerciciosPorIdsUseCase } from '../../../../../ejercicios/application/use-cases/obtener-ejercicios-por-ids/obtener-ejercicios-por-ids.use-case';
import { VerificarEjercicioActivoUseCase } from '../../../../../ejercicios/application/use-cases/verificar-ejercicio-activo/verificar-ejercicio-activo.use-case';


@Injectable()
export class EjercicioConsultaAdapter implements EjercicioConsultaPort {
  constructor(
    private readonly obtenerEjerciciosUseCase: ObtenerEjerciciosPorIdsUseCase,
    private readonly verificarActivoUseCase: VerificarEjercicioActivoUseCase,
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

  async estaActivo(ejercicioId: number): Promise<boolean> {
    return this.verificarActivoUseCase.execute(ejercicioId);
  }
}