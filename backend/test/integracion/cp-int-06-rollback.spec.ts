import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { armarPlanValido, contarFilas, crearAlumnoDePrueba, levantarApp, limpiarAlumno, planesDelAlumno } from './contexto';

describe('CP-INT-06 - Rollback ante un fallo al guardar', () => {
  let app: INestApplication;
  let alumnoId: number;

  beforeAll(async () => {
    app = await levantarApp();
    alumnoId = await crearAlumnoDePrueba(app);
  });

  afterAll(async () => {
    await limpiarAlumno(app, alumnoId);
    await app.close();
  });

  it('si falla el guardado de un ítem, no quedan el plan ni sus rutinas a medias', async () => {
    const rutinasAntes = await contarFilas(app, 'rutinas');
    const itemsAntes = await contarFilas(app, 'items_rutina');

    const body = await armarPlanValido(app, alumnoId);
    // Peso fuera de rango para decimal(10,2): la BD rechaza el último ítem
    body.rutinas[2].items[6].pesoInicialRecomendado = 99999999999;

    const res = await request(app.getHttpServer()).post('/planes-entrenamiento').send(body);

    expect(res.status).toBeGreaterThanOrEqual(400);
    expect(await planesDelAlumno(app, alumnoId)).toHaveLength(0);
    expect(await contarFilas(app, 'rutinas')).toBe(rutinasAntes);
    expect(await contarFilas(app, 'items_rutina')).toBe(itemsAntes);
  });

  it('después del fallo, el alumno puede crear un plan válido con número 1', async () => {
    const res = await request(app.getHttpServer())
      .post('/planes-entrenamiento')
      .send(await armarPlanValido(app, alumnoId));

    expect(res.status).toBe(201);
    expect(res.body.numeroPlan).toBe(1);
  });
});