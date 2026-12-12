import { Inject, Injectable } from '@nestjs/common';
import { SESION_ENTRENAMIENTO_REPOSITORY, type SesionEntrenamientoRepository } from '../../../domain/repositories/sesion-entrenamiento.repository';
import { FinalizarSesionCommand } from './finalizar-sesion.command';
import { SesionNoEncontradaException } from '../../../domain/exceptions/sesion-no-encontrada.exception';
import { RELOJ_PORT, type RelojPort } from '../../../../../shared/application/ports/reloj.port';

@Injectable()
export class FinalizarSesionUseCase {
  constructor(
    @Inject(SESION_ENTRENAMIENTO_REPOSITORY)
    private readonly repository: SesionEntrenamientoRepository,
    @Inject(RELOJ_PORT)
    private readonly reloj: RelojPort,
  ) {}

  async execute(command: FinalizarSesionCommand): Promise<void> {
    const sesion = await this.repository.buscarPorId(command.sesionId);
    if (!sesion) throw new SesionNoEncontradaException(command.sesionId);

    // El método finalizar() de la entidad ya hace todas las validaciones
    sesion.finalizar(this.reloj.ahora());

    await this.repository.guardar(sesion);
  }
}