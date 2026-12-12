import { Inject, Injectable } from "@nestjs/common";
import { PLAN_ENTRENAMIENTO_REPOSITORY, type PlanEntrenamientoRepository } from "src/modules/planes-entrenamiento/domain/repositories/plan-entrenamiento.repository";
import { RELOJ_PORT,type RelojPort } from "src/shared/application/ports/reloj.port";
import { PlanResponse } from "../../responses/plan-entrenamiento.response";

@Injectable()
export class obtenerPlanesActivosUseCase{
    constructor(
        @Inject(PLAN_ENTRENAMIENTO_REPOSITORY)
        private readonly repository: PlanEntrenamientoRepository,
        @Inject(RELOJ_PORT)
        private readonly reloj: RelojPort,
    ){}

    async execute(): Promise<PlanResponse[]>{
        const planes = await this.repository.buscarTodosActivos();
        const fechaActual = this.reloj.ahora();

        return planes.map((plan) =>
        PlanResponse.desdeDominio(plan, fechaActual, new Map(), new Map()),
        );
    }
}