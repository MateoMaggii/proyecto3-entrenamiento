import { TypeOrmModuleOptions } from '@nestjs/typeorm';
import * as fs from 'fs';
import { AlumnoOrmEntity } from '../../../modules/alumnos/infrastructure/adapters/out/persistence/orm-entities/alumno.orm-entity';
import { EjercicioOrmEntity } from '../../../modules/ejercicios/infrastructure/adapters/out/persistence/orm-entities/ejercicio.orm-entity';
import { PlanEntrenamientoOrmEntity } from '../../../modules/planes-entrenamiento/infrastructure/adapters/out/persistence/orm-entities/plan-entrenamiento.orm-entity';
import { RutinaOrmEntity } from '../../../modules/planes-entrenamiento/infrastructure/adapters/out/persistence/orm-entities/rutina.orm-entity';
import { ItemRutinaOrmEntity } from '../../../modules/planes-entrenamiento/infrastructure/adapters/out/persistence/orm-entities/item-rutina.orm-entity';
import { SesionOrmEntity } from '../../../modules/sesiones-entrenamiento/infrastructure/adapters/out/persistence/orm-entities/sesion-entrenamiento.orm-entity';
import { EjercicioSesionOrmEntity } from '../../../modules/sesiones-entrenamiento/infrastructure/adapters/out/persistence/orm-entities/ejercicio-sesion.orm-entity';
import { SerieEjercicioOrmEntity } from '../../../modules/sesiones-entrenamiento/infrastructure/adapters/out/persistence/orm-entities/serie-ejercicio.orm-entity';

export const typeOrmConfig = (): TypeOrmModuleOptions => ({
  type: 'mysql',
  host: process.env.TIDB_HOST || '127.0.0.1',
  port: process.env.TIDB_PORT ? Number(process.env.TIDB_PORT) : 4000,
  username: process.env.TIDB_USER || 'root',
  password: process.env.TIDB_PASSWORD || '',
  database: process.env.TIDB_DATABASE || 'entrenamiento',
  ssl:
    process.env.TIDB_ENABLE_SSL === 'true'
      ? {
          minVersion: 'TLSv1.2',
          ca: process.env.TIDB_CA_PATH
            ? fs.readFileSync(process.env.TIDB_CA_PATH)
            : undefined,
        }
      : null,
  entities: [
    AlumnoOrmEntity,
    EjercicioOrmEntity,
    PlanEntrenamientoOrmEntity,
    RutinaOrmEntity,
    ItemRutinaOrmEntity,
    SesionOrmEntity,
    EjercicioSesionOrmEntity,
    SerieEjercicioOrmEntity,
  ],
  synchronize: process.env.NODE_ENV !== 'production', // ⚠️ solo dev
  logging: process.env.NODE_ENV === 'development',
  extra: {
    //ESTO ES CLAVE PARA MANTENER LA CONEXIÓN VIVA CON TIDB CLOUD
    connectionLimit: 10,
    connectTimeout: 20000,
    // Si la conexión está inactiva, TiDB la corta. 
    // Esto le dice a mysql2 que no use conexiones que ya expiraron.
    enableKeepAlive: true,
    keepAliveInitialDelay: 10000, 
  },
});