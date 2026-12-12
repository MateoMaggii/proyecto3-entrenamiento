import { Inject, Injectable } from '@nestjs/common';
import { SESION_FINDER, type SesionFinder } from '../../finders/sesion.finder';
import { ConsultarDetalleSesionHistorialQuery } from './consultar-detalle-sesion-historial.query';
import { SesionNoEncontradaException } from '../../../domain/exceptions/sesion-no-encontrada.exception';

@Injectable()
export class ConsultarDetalleSesionHistorialUseCase {
  constructor(@Inject(SESION_FINDER) private readonly finder: SesionFinder) {}
  async execute(query: ConsultarDetalleSesionHistorialQuery): Promise<any> {
    const sesion = await this.finder.buscarPorId(query.sesionId);
    if (!sesion) throw new SesionNoEncontradaException(query.sesionId);
    return sesion;
  }
}