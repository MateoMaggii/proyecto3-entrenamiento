import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import {
  levantarApp,
  crearAlumnoDePrueba,
  limpiarAlumno,
} from './contexto';

describe('CP-INT-07: Consulta de un alumno sin plan activo', () => {
  let app: INestApplication;
  let alumnoId: number;

  beforeAll(async () => {
    app = await levantarApp();
    alumnoId = await crearAlumnoDePrueba(app); // recién creado: no tiene planes
  });

  afterAll(async () => {
    await limpiarAlumno(app, alumnoId);
    await app.close();
  });

  it('responde 404 con el mensaje de «sin plan vigente»', async () => {
    const response = await request(app.getHttpServer())
      .get(`/planes-entrenamiento/alumno/${alumnoId}/activo`)
      .expect(404);

    expect(response.body.error).toBe('PlanActivoNoEncontradoException');
    expect(response.body.message).toBe('El alumno no tiene un plan vigente.');
  });
});