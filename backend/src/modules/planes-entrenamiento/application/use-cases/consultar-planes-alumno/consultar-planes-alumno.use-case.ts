import { Inject, Injectable } from '@nestjs/common';
import {
  PLAN_ENTRENAMIENTO_REPOSITORY,
  type PlanEntrenamientoRepository,
} from '../../../domain/repositories/plan-entrenamiento.repository';
import { PlanResponse } from '../../responses/plan-entrenamiento.response'; // 👈 Usamos PlanResponse
import { ConsultarPlanesAlumnoQuery } from './consultar-planes-alumno.query';

@Injectable()
export class ConsultarPlanesAlumnoUseCase {
  constructor(
    @Inject(PLAN_ENTRENAMIENTO_REPOSITORY)
    private readonly repository: PlanEntrenamientoRepository,
  ) {}

  async execute(query: ConsultarPlanesAlumnoQuery): Promise<PlanResponse[]> {
    // Usamos el método que agregamos al repositorio
    const planes = await this.repository.buscarHistorialPorAlumno(query.alumnoId);
    
    // Para el historial no hace falta cargar nombres ni pesos, 
    // así que le pasamos mapas vacíos.
    const fechaActual = new Date(); 
    
    return planes.map(plan => 
      PlanResponse.desdeDominio(plan, fechaActual, new Map(), new Map())
    );
  }
}