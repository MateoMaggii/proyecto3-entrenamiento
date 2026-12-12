import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { armarPlanValido, crearAlumnoDePrueba, levantarApp, limpiarAlumno, planesDelAlumno } from './contexto';

const MS_POR_DIA = 24 * 60 * 60 * 1000;

describe('CP-INT-04 - Rechazo por período distinto de cuatro semanas', () => {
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

  it('rechaza un plan con fecha de fin que no cubre cuatro semanas y no lo persiste', async () => {
    const body = { ...(await armarPlanValido(app, alumnoId, '2026-12-14')), fechaFin: '2026-12-28' };

    const res = await request(app.getHttpServer()).post('/planes-entrenamiento').send(body);

    expect(res.status).toBe(400);
    expect(await planesDelAlumno(app, alumnoId)).toHaveLength(0);
  });

  it('rechaza una fecha de inicio inválida y no persiste el plan', async () => {
    const body = await armarPlanValido(app, alumnoId, '2026-13-45');

    const res = await request(app.getHttpServer()).post('/planes-entrenamiento').send(body);

    expect(res.status).toBe(400);
    expect(await planesDelAlumno(app, alumnoId)).toHaveLength(0);
  });

  it('un plan válido se guarda con un período de exactamente cuatro semanas', async () => {
    const res = await request(app.getHttpServer())
      .post('/planes-entrenamiento')
      .send(await armarPlanValido(app, alumnoId, '2026-12-14'));

    expect(res.status).toBe(201);

    const [plan] = await planesDelAlumno(app, alumnoId);
    const dias = Math.round((new Date(plan.fecha_fin).getTime() - new Date(plan.fecha_inicio).getTime()) / MS_POR_DIA);
    expect(dias).toBe(28);
  });
});