import { Inject, Injectable } from '@nestjs/common';
import { PLAN_ENTRENAMIENTO_FINDER, type PlanEntrenamientoFinder } from '../../finders/plan-entrenamiento.finder';
import { PlanResponse } from '../../responses/plan-entrenamiento.response';
import { ListarTodosPlanesQuery } from './listar-todos-planes.query';

@Injectable()
export class ListarTodosPlanesUseCase {
  constructor(
    @Inject(PLAN_ENTRENAMIENTO_FINDER)
    private readonly finder: PlanEntrenamientoFinder,
  ) {}

  async execute(query: ListarTodosPlanesQuery): Promise<PlanResponse[]> {
    // Le pedimos al Finder todos los planes
    return this.finder.listarTodos();
  }
}