import { Inject, Injectable } from '@nestjs/common';
import { SESION_FINDER, type SesionFinder } from '../../finders/sesion.finder';
import { ObtenerRecordsPesoQuery } from './obtener-records-peso.query';

@Injectable()
export class ObtenerRecordsPesoUseCase {
  constructor(@Inject(SESION_FINDER) private readonly finder: SesionFinder) {}
  
  async execute(query: ObtenerRecordsPesoQuery): Promise<any[]> {
    return this.finder.buscarRecordsPeso(query.alumnoId);
  }
}