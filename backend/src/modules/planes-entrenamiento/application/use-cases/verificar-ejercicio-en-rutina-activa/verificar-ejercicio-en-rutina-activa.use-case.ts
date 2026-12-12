import { Inject, Injectable } from '@nestjs/common';
import { PLAN_ENTRENAMIENTO_FINDER, type PlanEntrenamientoFinder } from '../../finders/plan-entrenamiento.finder';
import { VerificarEjercicioEnRutinaActivaQuery } from './verificar-ejercicio-en-rutina-activa.query';

@Injectable()
export class VerificarEjercicioEnRutinaActivaUseCase {
  constructor(
    @Inject(PLAN_ENTRENAMIENTO_FINDER)
    private readonly finder: PlanEntrenamientoFinder,
  ) {}

  async execute(query: VerificarEjercicioEnRutinaActivaQuery): Promise<boolean> {
    return this.finder.existeEjercicioEnPlanActivo(query.ejercicioId);
  }
}