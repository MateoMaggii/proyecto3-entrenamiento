import { Injectable } from '@nestjs/common';
import { SesionConsultaPort } from '../../../../application/ports/sesion-consulta.port';
import { ConsultarPesoPrevioEjercicioUseCase } from '../../../../../sesiones-entrenamiento/application/use-cases/consultar-peso-previo-ejercicio/consultar-peso-previo-ejercicio.use-case';
import { ConsultarPesoPrevioEjercicioQuery } from '../../../../../sesiones-entrenamiento/application/use-cases/consultar-peso-previo-ejercicio/consultar-peso-previo-ejercicio.query';

@Injectable()
export class SesionConsultaAdapter implements SesionConsultaPort {
  constructor(
    private readonly consultarPesoUseCase: ConsultarPesoPrevioEjercicioUseCase,
  ) {}

  async obtenerPesoAnterior(alumnoId: number, ejercicioId: number): Promise<number | null> {
    // Llamamos al Use Case de Sesiones
    return this.consultarPesoUseCase.execute(new ConsultarPesoPrevioEjercicioQuery(alumnoId, ejercicioId));
  }
}