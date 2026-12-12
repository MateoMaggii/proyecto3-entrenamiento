import { Injectable } from '@nestjs/common';
import { EjercicioFinder } from '../../finders/ejercicio.finder';
import { ObtenerEjerciciosPorIdsQuery } from './obtener-ejercicios-por-ids.query';
import { Ejercicio } from 'src/modules/ejercicios/domain/entities/ejercicio.entity';

@Injectable()
export class ObtenerEjerciciosPorIdsUseCase {
  constructor(
    private readonly finder: EjercicioFinder,
  ) {}

  async execute(query: ObtenerEjerciciosPorIdsQuery): Promise<Ejercicio[]> {
    return this.finder.buscarPorIds(query.ids);
  }
}