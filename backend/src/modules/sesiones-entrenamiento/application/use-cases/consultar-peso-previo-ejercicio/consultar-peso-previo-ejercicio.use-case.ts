import { Inject, Injectable } from '@nestjs/common';
import { SESION_FINDER, type SesionFinder } from '../../finders/sesion.finder';
import { ConsultarPesoPrevioEjercicioQuery } from './consultar-peso-previo-ejercicio.query';

@Injectable()
export class ConsultarPesoPrevioEjercicioUseCase {
  constructor(@Inject(SESION_FINDER) private readonly finder: SesionFinder) {}
  async execute(query: ConsultarPesoPrevioEjercicioQuery): Promise<number | null> {
    return this.finder.buscarUltimoPeso(query.alumnoId, query.ejercicioId);
  }
}