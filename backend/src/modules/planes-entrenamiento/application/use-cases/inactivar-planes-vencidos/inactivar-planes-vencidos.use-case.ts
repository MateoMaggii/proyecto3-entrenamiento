import { Inject, Injectable } from '@nestjs/common';
import { PLAN_ENTRENAMIENTO_REPOSITORY, type PlanEntrenamientoRepository } from '../../../domain/repositories/plan-entrenamiento.repository';
import { RELOJ_PORT, type RelojPort } from '../../../../../shared/application/ports/reloj.port';

@Injectable()
export class InactivarPlanesVencidosUseCase {
  constructor(
    @Inject(PLAN_ENTRENAMIENTO_REPOSITORY)
    private readonly repository: PlanEntrenamientoRepository,
    @Inject(RELOJ_PORT)
    private readonly reloj: RelojPort,
  ) {}

  async execute(): Promise<number> {
    const fechaActual = this.reloj.ahora();
    
    // buscar todos los planes ACTIVOS que ya vencieron
    const planesVencidos = await this.repository.buscarPlanesActivosVencidos(fechaActual);

    for (const plan of planesVencidos) {
      plan.marcarVencidoSiCorresponde(fechaActual); 
      await this.repository.guardar(plan);
    }

    return planesVencidos.length;
  }
}