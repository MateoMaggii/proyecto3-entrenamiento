import { Module } from '@nestjs/common';

// Controller
import { EvolucionController } from './adapters/in/http/evolucion.controller';

// Use Cases
import { ObtenerEvolucionPesosUseCase } from '../application/use-cases/obtener-evolucion-pesos/obtener-evolucion-pesos.use-case';
import { ObtenerResumenPlanUseCase } from '../application/use-cases/obtener-resumen-plan/obtener-resumen-plan.use-case';
import { ObtenerGruposTrabajadosUseCase } from '../application/use-cases/obtener-grupos-trabajados/obtener-grupos-trabajados.use-case';

// Puertos
import { PLAN_CONSULTA_PORT } from '../application/ports/plan-consulta.port';
import { SESION_CONSULTA_PORT } from '../application/ports/sesion-consulta.port';
import { EJERCICIO_CONSULTA_PORT } from '../application/ports/ejercicio-consulta.port';

// Adaptadores
import { PlanConsultaAdapter } from './adapters/out/modules/plan-consulta.adapter';
import { SesionConsultaAdapter } from './adapters/out/modules/sesion-consulta.adapter';
import { EjercicioConsultaAdapter } from './adapters/out/modules/ejercicio-consulta.adapter';

// Módulos que consumimos
import { PlanesEntrenamientoModule } from '../../planes-entrenamiento/infrastructure/planes-entrenamiento.module';
import { SesionesEntrenamientoModule } from '../../sesiones-entrenamiento/infrastructure/sesiones-entrenamiento.module';
import { EjercicioModule } from '../../ejercicios/infrastructure/ejercicio.module';

@Module({
  imports: [
    PlanesEntrenamientoModule,
    SesionesEntrenamientoModule,
    EjercicioModule,
  ],
  controllers: [EvolucionController],
  providers: [
    // Adaptadores
    { provide: PLAN_CONSULTA_PORT, useClass: PlanConsultaAdapter },
    { provide: SESION_CONSULTA_PORT, useClass: SesionConsultaAdapter },
    { provide: EJERCICIO_CONSULTA_PORT, useClass: EjercicioConsultaAdapter },

    // Use Cases
    ObtenerEvolucionPesosUseCase,
    ObtenerResumenPlanUseCase,
    ObtenerGruposTrabajadosUseCase,
  ],
})
export class EvolucionModule {}