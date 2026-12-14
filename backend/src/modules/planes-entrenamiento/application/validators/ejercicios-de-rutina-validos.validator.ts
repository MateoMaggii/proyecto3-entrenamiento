import { Inject, Injectable } from '@nestjs/common';
import { EJERCICIO_CONSULTA_PORT, type EjercicioConsultaPort } from '../ports/ejercicio-consulta.port';
import { ValidacionDeNegocioException } from '../../../../shared/domain/exceptions/validacion-de-negocio.exception';
import { TipoEjercicio } from '../../../../shared/domain/enums/tipo-ejercicio.enum';
import { EjercicioDadoDeBajaException } from '../../domain/exceptions/ejercicio-dado-de-baja.exception';

@Injectable()
export class EjerciciosDeRutinaValidosValidator {
  constructor(
    @Inject(EJERCICIO_CONSULTA_PORT)
    private readonly ejercicioConsulta: EjercicioConsultaPort,
  ) {}

  async validar(rutinas: { items: { ejercicioId: number; tipo: TipoEjercicio }[] }[]): Promise<void> {
    const ejercicioIds = rutinas.flatMap(r => r.items.map(i => i.ejercicioId));
    if (ejercicioIds.length === 0) return;

    // 1. Validamos que existan
    const ejercicios = await this.ejercicioConsulta.obtenerPorIds(ejercicioIds);
    const encontrados = new Set(ejercicios.map(e => e.id));

    for (const id of ejercicioIds) {
      if (!encontrados.has(id)) {
        throw new ValidacionDeNegocioException(`El ejercicio con id ${id} no existe.`);
      }

      // 2. Validamos que estén activos usando el puerto
      const activo = await this.ejercicioConsulta.estaActivo(id);
      if (!activo) {
        throw new EjercicioDadoDeBajaException(id);
      }
    }
  }
}