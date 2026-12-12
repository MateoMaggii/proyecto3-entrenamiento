import { INestApplication, ValidationPipe } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { DataSource } from 'typeorm';
import { AppModule } from 'src/app.module';
import { DomainExceptionFilter } from 'src/shared/infrastructure/http/domain-exception.filter';
import { AlumnoOrmEntity } from 'src/modules/alumnos/infrastructure/adapters/out/persistence/orm-entities/alumno.orm-entity';
import { EjercicioOrmEntity } from 'src/modules/ejercicios/infrastructure/adapters/out/persistence/orm-entities/ejercicio.orm-entity';

export async function levantarApp(): Promise<INestApplication> {
  const moduleRef = await Test.createTestingModule({ imports: [AppModule] }).compile();
  const app = moduleRef.createNestApplication();

  // Misma configuración que main.ts
  app.useGlobalPipes(new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true, transform: true }));
  app.useGlobalFilters(new DomainExceptionFilter());

  await app.init();
  return app;
}

export async function crearAlumnoDePrueba(app: INestApplication): Promise<number> {
  const repo = app.get(DataSource).getRepository(AlumnoOrmEntity);
  const sufijo = String(Math.floor(Math.random() * 1e7)).padStart(7, '0');

  const alumno = await repo.save(
    repo.create({
      nombre: 'Integracion',
      apellido: 'Prueba',
      dni: `9${sufijo}`,
      telefono: '1100000000',
      correo: `integracion.${sufijo}@test.com`,
      contrasenia: 'pass1234',
      objetivos: ['MANTENIMIENTO_FISICO'],
      activo: true,
      creadoEn: new Date(),
    }),
  );
  return alumno.id;
}

export async function armarPlanValido(app: INestApplication, alumnoId: number, fechaInicio = '2026-12-14') {
  const repo = app.get(DataSource).getRepository(EjercicioOrmEntity);
  const core = await repo.find({ where: { tipoEjercicio: 'CORE' }, select: { id: true }, take: 2 });
  const fuerza = await repo.find({ where: { tipoEjercicio: 'FUERZA' }, select: { id: true }, take: 5 });

  if (core.length < 2 || fuerza.length < 5) {
    throw new Error('La BD de pruebas necesita al menos 2 ejercicios de core y 5 de fuerza.');
  }

  const items = [
    ...core.map((e) => ({ ejercicioId: e.id, tipo: 'CORE', pesoInicialRecomendado: null as number | null, observacion: null })),
    ...fuerza.map((e) => ({ ejercicioId: e.id, tipo: 'FUERZA', pesoInicialRecomendado: 20 as number | null, observacion: null })),
  ];

  return {
    alumnoId,
    nombre: 'Plan de integración',
    fechaInicio,
    microPausa: { minutos: 1, segundos: 30 },
    macroPausa: { minutos: 3, segundos: 0 },
    rutinas: [1, 2, 3].map(() => ({ items: items.map((i) => ({ ...i })) })),
    calentamiento: '10 minutos de bicicleta',
    estiramiento: 'Estirar 5 minutos',
    cardio: '15 minutos de cinta',
  };
}

export async function planesDelAlumno(app: INestApplication, alumnoId: number) {
  return app
    .get(DataSource)
    .query(
      'SELECT id, numero_plan, estado, fecha_inicio, fecha_fin FROM planes_entrenamiento WHERE alumno_id = ? ORDER BY numero_plan',
      [alumnoId],
    );
}

export async function contarFilas(app: INestApplication, tabla: 'rutinas' | 'items_rutina'): Promise<number> {
  const [fila] = await app.get(DataSource).query(`SELECT COUNT(*) AS total FROM ${tabla}`);
  return Number(fila.total);
}

export async function limpiarAlumno(app: INestApplication, alumnoId: number): Promise<void> {
  const ds = app.get(DataSource);
  await ds.query(
    'DELETE FROM items_rutina WHERE rutina_id IN (SELECT r.id FROM rutinas r JOIN planes_entrenamiento p ON p.id = r.plan_id WHERE p.alumno_id = ?)',
    [alumnoId],
  );
  await ds.query('DELETE FROM rutinas WHERE plan_id IN (SELECT id FROM planes_entrenamiento WHERE alumno_id = ?)', [alumnoId]);
  await ds.query('DELETE FROM planes_entrenamiento WHERE alumno_id = ?', [alumnoId]);
  await ds.query('DELETE FROM alumnos WHERE id = ?', [alumnoId]);
}