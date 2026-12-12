import { Inject, Injectable } from '@nestjs/common';
import { SESION_ENTRENAMIENTO_REPOSITORY, type SesionEntrenamientoRepository } from '../../../domain/repositories/sesion-entrenamiento.repository';
import { PLAN_CONSULTA_PORT, type PlanConsultaPort } from '../../ports/plan-consulta.port';
import { ValidarPuedeIniciarSesionValidator } from '../../validators/validar-puede-iniciar-sesion.validator';
import { SesionEntrenamiento } from '../../../domain/entities/sesion-entrenamiento.entity';
import { EjercicioSesion } from '../../../domain/entities/ejercicio-sesion.entity';
import { IniciarSesionCommand } from './iniciar-sesion.command';
import { RELOJ_PORT, type RelojPort } from '../../../../../shared/application/ports/reloj.port';
import { TipoEjercicio } from '../../../../../shared/domain/enums/tipo-ejercicio.enum';

@Injectable()
export class IniciarSesionUseCase {
  constructor(
    @Inject(SESION_ENTRENAMIENTO_REPOSITORY)
    private readonly repository: SesionEntrenamientoRepository,
    @Inject(PLAN_CONSULTA_PORT)
    private readonly planConsulta: PlanConsultaPort,
    private readonly validator: ValidarPuedeIniciarSesionValidator,
    @Inject(RELOJ_PORT)
    private readonly reloj: RelojPort,
  ) {}

  async execute(command: IniciarSesionCommand): Promise<SesionEntrenamiento> {
    // 1. Validar reglas (sesión en curso, plan activo, rutina válida)
    await this.validator.validar(command.alumnoId, command.rutinaId);

    // 2. Traer el plan y la rutina
    const plan = await this.planConsulta.obtenerPlanActivo(command.alumnoId);
    const rutina = plan!.rutinas.find(r => r.id === command.rutinaId)!;

    // 3. Obtener la progresión de la semana actual
    const progresionSemana = plan!.progresion.find(p => p.semana === plan!.semanaActual);
    const seriesPlanificadas = progresionSemana?.series ?? 3;
    const repeticionesPlanificadas = progresionSemana?.repeticiones ?? 10;

    // 4. Mapear ejercicios (Core y Fuerza)
    const ejerciciosSesion = rutina.items
      .filter(i => i.tipo === TipoEjercicio.CORE || i.tipo === TipoEjercicio.FUERZA)
      .map((i, index) => EjercicioSesion.crear({
        ejercicioId: i.ejercicioId,
        nombre: i.nombreEjercicio,
        tipo: i.tipo as TipoEjercicio,
        orden: index + 1,
        seriesPlanificadas: seriesPlanificadas,
        repeticionesPlanificadas: repeticionesPlanificadas,
        pesoAnterior: i.pesoAnterior,
      }));

    // 5. Iniciar sesión
    const sesion = SesionEntrenamiento.iniciar({
      alumnoId: command.alumnoId,
      planId: plan!.id,
      rutinaId: rutina.id,
      rutinaNumero: rutina.numero,
      semana: plan!.semanaActual,
      fechaInicio: this.reloj.ahora(),
      tieneCardio: !!plan!.cardio,
      tieneEstiramiento: !!plan!.estiramiento,
      ejercicios: ejerciciosSesion,
    });

    // 6. Guardar y emitir evento
    const guardada = await this.repository.guardar(sesion);
    guardada.registrarInicio();

    return guardada;
  }
}