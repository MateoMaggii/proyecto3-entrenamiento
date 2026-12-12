import { Inject, Injectable } from '@nestjs/common';
import { ALUMNO_CONSULTA_PORT, type AlumnoConsultaPort } from '../ports/alumno-consulta.ports';
import { PLAN_ENTRENAMIENTO_REPOSITORY, type PlanEntrenamientoRepository } from '../../domain/repositories/plan-entrenamiento.repository';
import { ValidacionDeNegocioException } from '../../../../shared/domain/exceptions/validacion-de-negocio.exception';
import { AlumnoYaTienePlanActivoException } from '../../domain/exceptions/alumno-ya-tiene-plan-activo.exception';

@Injectable()
export class AlumnoSinPlanActivoValidator {
  constructor(
    @Inject(ALUMNO_CONSULTA_PORT)
    private readonly alumnoConsulta: AlumnoConsultaPort,
    @Inject(PLAN_ENTRENAMIENTO_REPOSITORY)
    private readonly planRepository: PlanEntrenamientoRepository,
  ) {}

  async validar(alumnoId: number): Promise<void> {
    const alumno = await this.alumnoConsulta.obtenerAlumno(alumnoId);
    if (!alumno || !alumno.activo) {
      throw new ValidacionDeNegocioException(`El alumno con id ${alumnoId} no existe o está inactivo.`);
    }

    const planActivo = await this.planRepository.buscarActivoPorAlumno(alumnoId);
    if (planActivo) {
      throw new AlumnoYaTienePlanActivoException(alumnoId);
    }
  }
}