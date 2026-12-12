import { Inject, Injectable } from '@nestjs/common';
import { SESION_ENTRENAMIENTO_REPOSITORY, type SesionEntrenamientoRepository } from '../../domain/repositories/sesion-entrenamiento.repository';
import { PLAN_CONSULTA_PORT, type PlanConsultaPort } from '../ports/plan-consulta.port';
import { AlumnoYaTieneSesionEnCursoException } from '../../domain/exceptions/alumno-ya-tiene-sesion-en-curso.exception';
import { PlanNoActivoParaSesionException } from '../../domain/exceptions/plan-no-activo-para-sesion.exception';
import { RutinaNoPerteneceAlPlanException } from '../../domain/exceptions/rutina-no-pertenece-al-plan.exception';

@Injectable()
export class ValidarPuedeIniciarSesionValidator {
  constructor(
    @Inject(SESION_ENTRENAMIENTO_REPOSITORY)
    private readonly sesionRepository: SesionEntrenamientoRepository,
    @Inject(PLAN_CONSULTA_PORT)
    private readonly planConsulta: PlanConsultaPort,
  ) {}

  async validar(alumnoId: number, rutinaId: number): Promise<void> {
    // 1. Validar que el alumno no tenga ya una sesión en curso
    const sesionActiva = await this.sesionRepository.buscarEnCursoPorAlumno(alumnoId);
    if (sesionActiva) {
      throw new AlumnoYaTieneSesionEnCursoException(alumnoId);
    }

    // 2. Validar que el alumno tenga un plan activo
    const plan = await this.planConsulta.obtenerPlanActivo(alumnoId);
    if (!plan) {
      throw new PlanNoActivoParaSesionException(alumnoId);
    }

    // 3. Validar que la rutina seleccionada pertenezca al plan activo
    const rutinaExiste = plan.rutinas.some(r => r.id === rutinaId);
    if (!rutinaExiste) {
      throw new RutinaNoPerteneceAlPlanException(rutinaId);
    }
  }
}