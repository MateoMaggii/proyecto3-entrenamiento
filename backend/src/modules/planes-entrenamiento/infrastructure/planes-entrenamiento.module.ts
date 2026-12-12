import { forwardRef, Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

// Módulos externos
import { AlumnosModule } from '../../alumnos/infrastructure/alumnos.module';
import { EjercicioModule } from '../../ejercicios/infrastructure/ejercicio.module';

// Adaptadores externos
import { AlumnoConsultaAdapter } from './adapters/out/modules/alumno-consulta.adapter';
import { EjercicioConsultaAdapter } from './adapters/out/modules/ejercicio-consulta.adapter';

// Puertos
import { ALUMNO_CONSULTA_PORT } from '../application/ports/alumno-consulta.ports';
import { EJERCICIO_CONSULTA_PORT } from '../application/ports/ejercicio-consulta.port';
import { PLAN_ENTRENAMIENTO_REPOSITORY } from '../domain/repositories/plan-entrenamiento.repository';
import { PLAN_ENTRENAMIENTO_FINDER } from '../application/finders/plan-entrenamiento.finder';
import { RELOJ_PORT } from '../../../shared/application/ports/reloj.port';

// ORM
import { PlanEntrenamientoOrmEntity } from './adapters/out/persistence/orm-entities/plan-entrenamiento.orm-entity';
import { RutinaOrmEntity } from './adapters/out/persistence/orm-entities/rutina.orm-entity';
import { ItemRutinaOrmEntity } from './adapters/out/persistence/orm-entities/item-rutina.orm-entity';
import { PlanTypeOrmRepository } from './adapters/out/persistence/plan-entrenamiento.typeorm.repository';
import { PlanTypeOrmFinder } from './adapters/out/persistence/plan.typeorm.finder';

// Shared Adapters
import { RelojSystemAdapter } from '../../../shared/infrastructure/adapters/reloj.system';

// Use Cases, Validators, etc.
import { CrearPlanEntrenamientoUseCase } from '../application/use-cases/crear-plan-entrenamiento/crear-plan-entrenamiento.use-case';
import { InactivarPlanEntrenamientoUseCase } from '../application/use-cases/inactivar-plan-entrenamiento/inactivar-plan-entrenamiento.use-case';
import { ObtenerPlanActivoUseCase } from '../application/use-cases/obtener-plan-activo/obtener-plan-activo.use-case';
import { VerificarEjercicioEnRutinaActivaUseCase } from '../application/use-cases/verificar-ejercicio-en-rutina-activa/verificar-ejercicio-en-rutina-activa.use-case';
import { AlumnoSinPlanActivoValidator } from '../application/validators/alumno-sin-plan-activo.validator';
import { EjerciciosDeRutinaValidosValidator } from '../application/validators/ejercicios-de-rutina-validos.validator';
import { PlanEntrenamientoFactory } from '../domain/factories/plan-entrenamiento.factory';
import { PlanesController } from './adapters/in/http/planes-entrenamiento.controller';
import { SesionConsultaAdapter } from './adapters/out/modules/sesion-consulta.adapter';
import { SESION_CONSULTA_PORT } from '../application/ports/sesion-consulta.port';
import { SesionesEntrenamientoModule } from 'src/modules/sesiones-entrenamiento/infrastructure/sesiones-entrenamiento.module';
import { InactivarPlanesVencidosUseCase } from '../application/use-cases/inactivar-planes-vencidos/inactivar-planes-vencidos.use-case';
import { InactivarPlanesCron } from './cron/inactivar-planes.cron';
import { ObtenerAlumnosConPlanUseCase } from '../application/use-cases/obtener-alumnos-con-plan/obtener-alumnos-con-plan.use-case';
import { ObtenerPlanesInactivosUseCase } from '../application/use-cases/obtener-planes-inactivos/obtener-planes-inactivos.use-case';
import { obtenerPlanesActivosUseCase } from '../application/use-cases/obtener-planes-activos/obtener-planes-activos.use-case';
import { ListarTodosPlanesUseCase } from '../application/use-cases/listar-todos-planes/listar-todos-planes.use-case';
import { ObtenerPlanPorIdUseCase } from '../application/use-cases/obtener-plan-por-id/obtener-plan-por-id.use-case';

@Module({
  imports: [
    TypeOrmModule.forFeature([PlanEntrenamientoOrmEntity, RutinaOrmEntity, ItemRutinaOrmEntity]),
    AlumnosModule, // Para el ALUMNO_CONSULTA_PORT
    forwardRef(() => SesionesEntrenamientoModule),
    forwardRef(() => EjercicioModule), // Para el EJERCICIO_CONSULTA_PORT
  ],
  controllers: [PlanesController],
  providers: [
    // 1. Puertos y Adaptadores Externos
    { provide: ALUMNO_CONSULTA_PORT, useClass: AlumnoConsultaAdapter },
    { provide: EJERCICIO_CONSULTA_PORT, useClass: EjercicioConsultaAdapter },
    { provide: RELOJ_PORT, useClass: RelojSystemAdapter },
     { provide: SESION_CONSULTA_PORT, useClass: SesionConsultaAdapter },

    // 2. Persistencia Propia
    { provide: PLAN_ENTRENAMIENTO_REPOSITORY, useClass: PlanTypeOrmRepository },
    { provide: PLAN_ENTRENAMIENTO_FINDER, useClass: PlanTypeOrmFinder },

    // 3. Dominio / Aplicación
    PlanEntrenamientoFactory,
    AlumnoSinPlanActivoValidator,
    EjerciciosDeRutinaValidosValidator,
    
    // 4. Use Cases
    CrearPlanEntrenamientoUseCase,
    InactivarPlanEntrenamientoUseCase,
    ObtenerPlanActivoUseCase,
    VerificarEjercicioEnRutinaActivaUseCase,
    InactivarPlanesVencidosUseCase,
    InactivarPlanesCron,
    ObtenerAlumnosConPlanUseCase,
    ObtenerPlanesInactivosUseCase,
    obtenerPlanesActivosUseCase,
    ObtenerPlanPorIdUseCase,
    ListarTodosPlanesUseCase
  ],
  exports: [
    ObtenerPlanActivoUseCase, // Para sesiones y seguimiento
    VerificarEjercicioEnRutinaActivaUseCase, // Para ejercicios
    PLAN_ENTRENAMIENTO_FINDER,
  ],
})
export class PlanesEntrenamientoModule {}