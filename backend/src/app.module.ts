import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { TypeOrmModule } from '@nestjs/typeorm';
import { EjercicioModule } from './modules/ejercicios/infrastructure/ejercicio.module';
import { AlumnosModule } from './modules/alumnos/infrastructure/alumnos.module';
import { SesionesEntrenamientoModule } from './modules/sesiones-entrenamiento/infrastructure/sesiones-entrenamiento.module';

import { PlanesEntrenamientoModule } from './modules/planes-entrenamiento/infrastructure/planes-entrenamiento.module';
import { ConfigModule } from '@nestjs/config';
import { ScheduleModule } from '@nestjs/schedule';
import { EjercicioOrmEntity } from './modules/ejercicios/infrastructure/adapters/out/persistence/orm-entities/ejercicio.orm-entity';
import { AlumnoOrmEntity } from './modules/alumnos/infrastructure/adapters/out/persistence/orm-entities/alumno.orm-entity';

import { AutenticacionModule } from './modules/autenticacion/infraestructure/autenticacion.module';
import { EvolucionModule } from './modules/evolucion/infraestructure/evolucion.module';
import { typeOrmConfig } from './shared/infrastructure/database/typeorm.config';
import { SeedService } from './shared/infrastructure/database/seed.service';

@Module({
  imports: [
    ScheduleModule.forRoot(),
    ConfigModule.forRoot({isGlobal:true}),
    TypeOrmModule.forRoot(typeOrmConfig()),
    EjercicioModule,
    AlumnosModule,
    SesionesEntrenamientoModule,
    PlanesEntrenamientoModule,
    AutenticacionModule,
    EvolucionModule,
    TypeOrmModule.forFeature([AlumnoOrmEntity, EjercicioOrmEntity]), 
  ],
  controllers: [AppController],
  providers: [AppService, SeedService],
})
export class AppModule {}