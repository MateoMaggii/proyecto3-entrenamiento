import { Inject, Injectable } from '@nestjs/common';
import { EliminarEjercicioCommand } from './eliminar-ejercicio.command';
import { EjercicioFinder } from '../../finders/ejercicio.finder';
import { ValidarEjercicioNoEnRutinaActivaValidator } from '../../validators/validar-ejercicio-no-en-rutina-activa.validator';
import { EJERCICIO_REPOSITORY} from 'src/modules/ejercicios/domain/repositories/ejercicio.repository';
import type{ IEjercicioRepository } from 'src/modules/ejercicios/domain/repositories/ejercicio.repository';
import { RELOJ_PORT, type RelojPort } from 'src/shared/application/ports/reloj.port';

@Injectable()
export class EliminarEjercicioUseCase {
  constructor(
    @Inject(EJERCICIO_REPOSITORY)
    private readonly repository: IEjercicioRepository,
    private readonly finder: EjercicioFinder,
    private readonly validator: ValidarEjercicioNoEnRutinaActivaValidator,
    @Inject(RELOJ_PORT)
        private readonly reloj: RelojPort,
  ) {}

  async execute(command: EliminarEjercicioCommand): Promise<void> {
    const ejercicio = await this.finder.obtenerPorIdOrThrow(command.id);
     if (!ejercicio) throw new Error('Ejercicio no encontrado');

    //Validar que no pertenezca a una rutina activa
    await this.validator.validar(command.id);
    ejercicio.darDeBaja(this.reloj.ahora());
    const guardado = await this.repository.guardar(ejercicio);
    guardado.registrarBaja(this.reloj.ahora());
  }
}