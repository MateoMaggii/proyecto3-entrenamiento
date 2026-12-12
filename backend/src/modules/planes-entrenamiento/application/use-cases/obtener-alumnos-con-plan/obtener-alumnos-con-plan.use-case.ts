import { Inject, Injectable } from '@nestjs/common';
import { PLAN_ENTRENAMIENTO_REPOSITORY, type PlanEntrenamientoRepository } from '../../../domain/repositories/plan-entrenamiento.repository';
import { ALUMNO_CONSULTA_PORT, type AlumnoConsultaPort } from '../../ports/alumno-consulta.ports';
import { ObtenerAlumnosConPlanQuery } from './obtener-alumnos-con-plan.query';
import { AlumnoConPlanResponse } from '../../responses/alumno-con-plan.response';

@Injectable()
export class ObtenerAlumnosConPlanUseCase {
  constructor(
    @Inject(PLAN_ENTRENAMIENTO_REPOSITORY)
    private readonly planRepo: PlanEntrenamientoRepository,
    @Inject(ALUMNO_CONSULTA_PORT)
    private readonly alumnoConsulta: AlumnoConsultaPort,
  ) {}

  async execute(query: ObtenerAlumnosConPlanQuery): Promise<AlumnoConPlanResponse[]> {
    const alumnos = await this.alumnoConsulta.obtenerTodos();
    const planesActivos = await this.planRepo.buscarTodosActivos();
    
    const planPorAlumno = new Map<number, any>();
    planesActivos.forEach(p => planPorAlumno.set(p.getAlumnoId(), p));

    return alumnos.map(alumno => {
      const plan = planPorAlumno.get(alumno.id);
      return new AlumnoConPlanResponse(
        alumno.id,
        `${alumno.nombre} ${alumno.apellido}`,
        alumno.dni,
        alumno.objetivo,
        !!plan,
        plan ? plan.getNumeroPlan() : null,
        plan ? plan.getPeriodo().getFin().toISOString() : null,
      );
    });
  }
}