import { forwardRef, Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { SesionesController } from './adapters/in/http/sesiones-entrenamiento.controller';
import { SesionOrmEntity } from './adapters/out/persistence/orm-entities/sesion-entrenamiento.orm-entity';
import { EjercicioSesionOrmEntity } from './adapters/out/persistence/orm-entities/ejercicio-sesion.orm-entity';
import { SerieEjercicioOrmEntity } from './adapters/out/persistence/orm-entities/serie-ejercicio.orm-entity';
import { SesionTypeOrmRepository } from './adapters/out/persistence/sesion-entrenamiento.typeorm.repository';
import { SesionTypeOrmFinder } from './adapters/out/persistence/sesion.typeorm.finder';
import { PlanConsultaAdapter } from './adapters/out/modules/plan-consulta.adapter';

import { SESION_ENTRENAMIENTO_REPOSITORY } from '../domain/repositories/sesion-entrenamiento.repository';
import { SESION_FINDER } from '../application/finders/sesion.finder';
import { PLAN_CONSULTA_PORT } from '../application/ports/plan-consulta.port';
import { RELOJ_PORT } from '../../../shared/application/ports/reloj.port';

import { RelojSystemAdapter } from '../../../shared/infrastructure/adapters/reloj.system';
import { PlanesEntrenamientoModule } from '../../planes-entrenamiento/infrastructure/planes-entrenamiento.module';

import { ValidarPuedeIniciarSesionValidator } from '../application/validators/validar-puede-iniciar-sesion.validator';
import { IniciarSesionUseCase } from '../application/use-cases/iniciar-sesion/iniciar-sesion.use-case';
import { RegistrarAvanceSesionUseCase } from '../application/use-cases/registrar-avance-sesion/registrar-avance-sesion.use-case';
import { FinalizarSesionUseCase } from '../application/use-cases/finalizar-sesion/finalizar-sesion.use-case';
import { ConsultarSesionEnCursoUseCase } from '../application/use-cases/consultar-sesion-en-curso/consultar-sesion-en-curso.use-case';
import { ObtenerRecordsPesoUseCase } from '../application/use-cases/obtener-records-peso/obtener-records-peso.use-case';
import { ConsultarDetalleSesionHistorialUseCase } from '../application/use-cases/consultar-detalle-sesion-historial/consultar-detalle-sesion-historial.use-case';
import { ConsultarHistorialSesionesPlanUseCase } from '../application/use-cases/consultar-historial-sesiones-plan/consultar-historial-sesiones-plan.use-case';
import { ConsultarPesoPrevioEjercicioUseCase } from '../application/use-cases/consultar-peso-previo-ejercicio/consultar-peso-previo-ejercicio.use-case';
import { ObtenerHistorialPesosUseCase } from '../application/use-cases/obtener-historial-pesos/obtener-historial-pesos.use-case';
import { ContarSesionesPorRutinaUseCase } from '../application/use-cases/contar-sesiones-por-rutina/contar-sesiones-por-rutina.use-case';

import { ConsultarHistorialAlumnoUseCase } from '../application/use-cases/consultar-historial-alumno/consultar-historial-alumno.use-case';
import { ObtenerUltimoRegistroEjercicioUseCase } from '../application/use-cases/obtener-ultimo-registro-ejercicio/obtener-ultimo-registro-ejercicio.use-case';

@Module({
  imports: [
    TypeOrmModule.forFeature([SesionOrmEntity, EjercicioSesionOrmEntity, SerieEjercicioOrmEntity]),
    forwardRef(() => PlanesEntrenamientoModule), // Para consumir el PLAN_CONSULTA_PORT
  ],
  controllers: [SesionesController],
  providers: [
    { provide: SESION_ENTRENAMIENTO_REPOSITORY, useClass: SesionTypeOrmRepository },
    { provide: SESION_FINDER, useClass: SesionTypeOrmFinder },
    { provide: PLAN_CONSULTA_PORT, useClass: PlanConsultaAdapter },
    { provide: RELOJ_PORT, useClass: RelojSystemAdapter },

    // Validators
    ValidarPuedeIniciarSesionValidator,

    // Escrituras
    IniciarSesionUseCase,
    RegistrarAvanceSesionUseCase,
    FinalizarSesionUseCase,
    
    // Consultas
    ConsultarSesionEnCursoUseCase,
    ConsultarDetalleSesionHistorialUseCase,
    ConsultarHistorialSesionesPlanUseCase,
    ConsultarPesoPrevioEjercicioUseCase,
    ContarSesionesPorRutinaUseCase, 
    ConsultarHistorialAlumnoUseCase,
    ObtenerUltimoRegistroEjercicioUseCase,  
    
    // Consulta para Seguimiento 
    ObtenerRecordsPesoUseCase,
    ObtenerHistorialPesosUseCase, 
  ],
  exports: [
    ObtenerHistorialPesosUseCase,
    ObtenerRecordsPesoUseCase, // Se exporta para que seguimiento lo use
    ConsultarPesoPrevioEjercicioUseCase,
    ContarSesionesPorRutinaUseCase, 
  ],
})
export class SesionesEntrenamientoModule {}