import { Inject, Injectable } from '@nestjs/common';
import { SESION_FINDER, type SesionFinder } from '../../finders/sesion.finder';
import { ObtenerHistorialPesosQuery } from './obtener-historial-pesos.query';

@Injectable()
export class ObtenerHistorialPesosUseCase {
  constructor(
    @Inject(SESION_FINDER)
    private readonly finder: SesionFinder,
  ) {}

  async execute(query: ObtenerHistorialPesosQuery) {
    return this.finder.obtenerHistorialPesos(query.alumnoId, query.planId);
  }
}