import { Inject, Injectable } from '@nestjs/common';
import { SESION_FINDER, type SesionFinder } from '../../finders/sesion.finder';
import { PesoPrevioResponse } from '../../responses/peso-previo.response';
import { ObtenerUltimoRegistroEjercicioQuery } from './obtener-ultimo-registro-ejercicio.query';

@Injectable()
export class ObtenerUltimoRegistroEjercicioUseCase {
  constructor(@Inject(SESION_FINDER) private readonly finder: SesionFinder) {}

  async execute(query: ObtenerUltimoRegistroEjercicioQuery): Promise<PesoPrevioResponse> {
    return this.finder.buscarUltimoRegistroEjercicio(query.alumnoId, query.ejercicioId);
  }
}